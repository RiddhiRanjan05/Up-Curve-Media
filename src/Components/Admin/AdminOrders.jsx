import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getAllOrders, updateOrderStatus, markOrderAsViewed } from '../../services/orders';
import { initiateRefund, markRefundCompleted, processManualRefund, processAutomaticRefund } from '../../services/refund';
import { 
  Package, Eye, CheckCircle, Clock, AlertCircle, 
  Home, BookOpen, Briefcase, MessageSquare, LogOut, 
  ChevronRight, Menu, X, Phone, RefreshCw, DollarSign, Ban // Added refund icons
} from 'lucide-react';
import { supabase } from '../../services/supabase';
import { signOut } from '../../services/auth';

const AdminOrders = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalServices: 0,
    totalContacts: 0,
    newContacts: 0,
  });
  
  // Refund states
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundOrder, setRefundOrder] = useState(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundNotes, setRefundNotes] = useState('');
  const [refundProcessing, setRefundProcessing] = useState(false);

  useEffect(() => {
    fetchOrders();
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const { data: posts } = await supabase.from("posts").select("id");
    const { data: services } = await supabase.from("services").select("id");
    const { data: contacts } = await supabase.from("contacts").select("id, status");

    const newContactsCount = contacts?.filter(c => c.status === 'new').length || 0;
    
    setStats({
      totalPosts: posts?.length || 0,
      totalServices: services?.length || 0,
      totalContacts: contacts?.length || 0,
      newContacts: newContactsCount,
    });
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem("admin_session");
      localStorage.removeItem("customer_session");
      await signOut();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      window.scrollTo(0, 0);
      navigate("/user-auth", { replace: true, state: { isAdmin: true } });
    }
  };

  const handleMenuItemClick = (path) => {
    window.scrollTo(0, 0);
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
    navigate(path);
  };

  const menuItems = [
    {
      label: "Dashboard",
      icon: Home,
      path: "/admin",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      label: "Blog Manager",
      icon: BookOpen,
      path: "/admin/blog",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      label: "Services Manager",
      icon: Briefcase,
      path: "/admin/services",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      label: "Contact Manager",
      icon: MessageSquare,
      path: "/admin/contacts",
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      badge: stats.newContacts > 0 ? stats.newContacts : null,
    },
    {
      label: "Contact Info",
      icon: Phone,
      path: "/admin/contact-info",
      color: "text-cyan-600",
      bgColor: "bg-cyan-50",
    },
    {
      label: "Orders Manager",
      icon: Package,
      path: "/admin/orders",
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
    },
  ];

  const isActive = (path) => {
    if (path === "/admin") {
      return location.pathname === "/admin";
    }
    return location.pathname.startsWith(path);
  };

  const fetchOrders = async () => {
    setLoading(true);
    const result = await getAllOrders();
    if (result.success) {
      setOrders(result.data);
      
      // Mark all unviewed orders as viewed
      const unviewedOrders = result.data.filter(o => !o.viewed_by_admin);
      for (const order of unviewedOrders) {
        await markOrderAsViewed(order.id);
      }
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    const result = await updateOrderStatus(orderId, newStatus);
    if (result.success) {
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      alert('Order status updated!');
    } else {
      alert('Failed to update status: ' + result.error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="text-green-500" size={20} />;
      case 'pending':
        return <Clock className="text-yellow-500" size={20} />;
      case 'failed':
        return <AlertCircle className="text-red-500" size={20} />;
      default:
        return <Package className="text-blue-500" size={20} />;
    }
  };

  // Refund handler functions
  const handleOpenRefundModal = (order) => {
    setRefundOrder(order);
    setRefundAmount(order.total_amount.toString());
    setRefundNotes('');
    setShowRefundModal(true);
  };

  const handleCloseRefundModal = () => {
    setShowRefundModal(false);
    setRefundOrder(null);
    setRefundAmount('');
    setRefundNotes('');
  };

  const handleInitiateRefund = async () => {
    if (!refundOrder) return;
    
    const amount = parseFloat(refundAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid refund amount');
      return;
    }

    if (amount > refundOrder.total_amount) {
      alert('Refund amount cannot exceed order total');
      return;
    }

    setRefundProcessing(true);
    const result = await initiateRefund(refundOrder.id, amount, refundNotes);
    
    if (result.success) {
      alert('Refund initiated! Please process via Razorpay Dashboard or mark as completed after manual transfer.');
      // Update local state
      setOrders(orders.map(o => 
        o.id === refundOrder.id 
          ? { ...o, refund_status: 'pending', refund_amount: amount, refund_notes: refundNotes }
          : o
      ));
      handleCloseRefundModal();
      fetchOrders(); // Refresh orders
    } else {
      alert('Failed to initiate refund: ' + result.error);
    }
    
    setRefundProcessing(false);
  };

  const handleAutomaticRefund = async () => {
    if (!refundOrder) return;
    
    if (!refundOrder.payment_id || !refundOrder.payment_id.startsWith('pay_')) {
      alert('Invalid Payment ID. Automatic refund is only available for online payments.');
      return;
    }

    const amount = parseFloat(refundAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid refund amount');
      return;
    }

    if (amount > refundOrder.total_amount) {
      alert('Refund amount cannot exceed order total');
      return;
    }

    if (!confirm(`Are you sure you want to refund ₹${amount} automatically via Razorpay? This cannot be undone.`)) {
      return;
    }

    setRefundProcessing(true);
    // Call the new automatic refund service
    const result = await processAutomaticRefund(
      refundOrder.id, 
      refundOrder.payment_id, 
      amount, 
      refundNotes
    );
    
    if (result.success) {
      alert('✅ Automatic Refund Successful! Money has been sent to customer source account.');
      handleCloseRefundModal();
      fetchOrders(); // Refresh orders
    } else {
      alert('❌ Automatic Refund Failed: ' + result.error + '\n\nPlease try manual refund.');
    }
    
    setRefundProcessing(false);
  };

  const handleMarkRefundCompleted = async (orderId) => {
    if (!confirm('Mark this refund as completed? This action cannot be undone.')) {
      return;
    }

    const result = await markRefundCompleted(orderId);
    
    if (result.success) {
      alert('Refund marked as completed!');
      setOrders(orders.map(o => 
        o.id === orderId 
          ? { ...o, refund_status: 'completed' }
          : o
      ));
      fetchOrders();
    } else {
      alert('Failed to mark refund as completed: ' + result.error);
    }
  };

  const getRefundStatusBadge = (refundStatus) => {
    switch (refundStatus) {
      case 'pending':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-semibold">Refund Pending</span>;
      case 'completed':
        return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-semibold">Refunded</span>;
      case 'failed':
        return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full font-semibold">Refund Failed</span>;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
        <div className="flex">
          {/* Sidebar placeholder during loading */}
          <aside className="hidden lg:block w-72 bg-white shadow-2xl min-h-screen fixed left-0 top-0 bottom-0 z-40"></aside>
          
          <div className="flex-1 min-h-screen lg:ml-72 w-full flex justify-center items-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-slate-600">Loading orders...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      <div className="flex">
        {/* ✅ DESKTOP SIDEBAR */}
        <aside className="hidden lg:flex w-72 bg-white shadow-2xl min-h-screen fixed left-0 top-0 bottom-0 z-40">
          <div className="flex flex-col h-full w-full">
            <div className="p-6 bg-gradient-to-r from-purple-600 to-blue-600">
              <h2 className="text-2xl font-bold text-white">RegalCurve</h2>
              <p className="text-purple-100 text-sm">Admin Panel</p>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              {menuItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => handleMenuItemClick(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive(item.path)
                      ? `${item.bgColor} ${item.color} font-semibold shadow-md`
                      : "hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <div className={`p-2 rounded-lg ${isActive(item.path) ? item.bgColor : "bg-slate-100"}`}>
                    <item.icon size={20} className={item.color} />
                  </div>
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && (
                    <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full font-bold">
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight size={16} />
                </button>
              ))}
            </nav>

            <div className="p-4 border-t bg-slate-50">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all font-semibold"
              >
                <div className="p-2 rounded-lg bg-red-50">
                  <LogOut size={20} />
                </div>
                <span>Logout</span>
              </button>
            </div>
          </div>
        </aside>

        {/* ✅ MOBILE SIDEBAR */}
        <aside
          className={`lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-2xl transform transition-transform duration-300 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex flex-col h-full">
            <div className="p-6 bg-gradient-to-r from-purple-600 to-blue-600">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">RegalCurve</h2>
                  <p className="text-purple-100 text-sm">Admin Panel</p>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="text-white">
                  <X size={24} />
                </button>
              </div>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              {menuItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => handleMenuItemClick(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive(item.path)
                      ? `${item.bgColor} ${item.color} font-semibold shadow-md`
                      : "hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <div className={`p-2 rounded-lg ${isActive(item.path) ? item.bgColor : "bg-slate-100"}`}>
                    <item.icon size={20} className={item.color} />
                  </div>
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && (
                    <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full font-bold">
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight size={16} />
                </button>
              ))}
            </nav>

            <div className="p-4 border-t bg-slate-50">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all font-semibold"
              >
                <div className="p-2 rounded-lg bg-red-50">
                  <LogOut size={20} />
                </div>
                <span>Logout</span>
              </button>
            </div>
          </div>
        </aside>

        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          />
        )}

        {/* ✅ MAIN CONTENT */}
        <div className="flex-1 min-h-screen lg:ml-72 w-full">
          {/* HEADER */}
          <header className="bg-white shadow-sm border-b sticky top-0 z-30">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                >
                  <Menu size={24} />
                </button>
                <div>
                  <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-slate-900">
                    Orders Manager
                  </h1>
                  <p className="text-xs md:text-sm text-slate-600">
                    Total Orders: {orders.length}
                  </p>
                </div>
              </div>
            </div>
          </header>

          {/* PAGE CONTENT */}
          <main className="p-4 sm:p-6 lg:p-8">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <Package size={64} className="text-slate-300 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-slate-900 mb-2">No Orders Yet</h2>
                <p className="text-slate-600">Orders will appear here when customers make purchases</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                      <tr>
                        <th className="px-6 py-4 text-left">Order ID</th>
                        <th className="px-6 py-4 text-left">Customer</th>
                        <th className="px-6 py-4 text-left">Email</th>
                        <th className="px-6 py-4 text-left">Amount</th>
                        <th className="px-6 py-4 text-left">Items</th>
                        <th className="px-6 py-4 text-left">Status</th>
                        <th className="px-6 py-4 text-left">Date</th>
                        <th className="px-6 py-4 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50 transition">
                          <td className="px-6 py-4 font-medium text-slate-900 text-sm">
                            {order.order_id?.substring(0, 15)}...
                          </td>
                          <td className="px-6 py-4 text-slate-900">
                            <div>
                              <p className="font-medium">{order.customer_name}</p>
                              <p className="text-sm text-slate-600">{order.customer_phone}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-600 text-sm">{order.customer_email}</td>
                          <td className="px-6 py-4 font-bold text-purple-600">₹{order.total_amount}</td>
                          <td className="px-6 py-4 text-sm">
                            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                              {order.items?.length || 1} item(s)
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col gap-2">
                              <div className="flex items-center gap-2">
                                {getStatusIcon(order.status)}
                                <span className="capitalize text-sm font-medium">{order.status}</span>
                              </div>
                              {order.refund_status && order.refund_status !== 'none' && (
                                <div className="mt-1">
                                  {getRefundStatusBadge(order.refund_status)}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {new Date(order.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 space-x-2 flex flex-wrap gap-2">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="text-blue-600 hover:text-blue-700 font-semibold text-sm flex items-center gap-1"
                            >
                              <Eye size={16} /> View
                            </button>
                            
                            {/* Refund Button - Show if no refund yet or failed */}
                            {(!order.refund_status || order.refund_status === 'none' || order.refund_status === 'failed') && (
                              <button
                                onClick={() => handleOpenRefundModal(order)}
                                className="text-red-500 hover:text-red-600 font-semibold text-sm flex items-center gap-1"
                              >
                                <RefreshCw size={16} /> Refund
                              </button>
                            )}
                            
                            {/* Mark Completed Button - Show if refund is pending */}
                            {order.refund_status === 'pending' && (
                              <button
                                onClick={() => handleMarkRefundCompleted(order.id)}
                                className="text-green-600 hover:text-green-700 font-semibold text-sm flex items-center gap-1"
                                title="Click after you have processed the refund in Razorpay or via UPI"
                              >
                                <CheckCircle size={16} /> Confirm
                              </button>
                            )}
                            
                            {/* Show Completed Status */}
                            {order.refund_status === 'completed' && (
                              <span className="text-green-600 font-semibold text-sm flex items-center gap-1">
                                <CheckCircle size={16} /> Refunded
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Order Details Modal */}
            {selectedOrder && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto">
                <div className="bg-white rounded-xl sm:rounded-2xl max-w-2xl w-full max-h-[95vh] overflow-y-auto p-4 sm:p-6 md:p-8 my-4">
                  <div className="flex justify-between items-start mb-4 sm:mb-6">
                    <div className="flex-1 min-w-0 pr-2">
                      <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900">Order Details</h2>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 truncate">Order ID: {selectedOrder.order_id}</p>
                    </div>
                    <button
                      onClick={() => setSelectedOrder(null)}
                      className="text-slate-500 hover:text-slate-700 text-xl sm:text-2xl flex-shrink-0 p-1"
                    >
                      ×
                    </button>
                  </div>

                  {/* Customer Info */}
                  <div className="bg-slate-50 rounded-lg p-3 sm:p-4 md:p-6 mb-4 sm:mb-6">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-3">Customer Information</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <p className="text-xs sm:text-sm text-slate-600">Name</p>
                        <p className="font-medium text-sm sm:text-base text-slate-900 break-words">{selectedOrder.customer_name}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-slate-600">Email</p>
                        <p className="font-medium text-sm sm:text-base text-slate-900 break-all">{selectedOrder.customer_email}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-slate-600">Phone</p>
                        <p className="font-medium text-sm sm:text-base text-slate-900">{selectedOrder.customer_phone}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-slate-600">Date</p>
                        <p className="font-medium text-sm sm:text-base text-slate-900">
                          {new Date(selectedOrder.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div className="bg-blue-50 rounded-lg p-3 sm:p-4 md:p-6 mb-4 sm:mb-6">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-3">Shipping Address</h3>
                    <p className="text-sm sm:text-base text-slate-700 break-words">
                      {selectedOrder.address}, {selectedOrder.city}, {selectedOrder.state} - {selectedOrder.pincode}
                    </p>
                  </div>

                  {/* Order Items */}
                  <div className="bg-purple-50 rounded-lg p-3 sm:p-4 md:p-6 mb-4 sm:mb-6">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-3">Items</h3>
                    {selectedOrder.items && selectedOrder.items.length > 0 ? (
                      <div className="space-y-2">
                        {selectedOrder.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between gap-2 p-2 border-b last:border-b-0">
                            <span className="text-sm sm:text-base break-words flex-1">{item.title || item.name}</span>
                            <span className="text-sm sm:text-base font-medium flex-shrink-0">₹{item.price}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm sm:text-base text-slate-600">No items in order</p>
                    )}
                  </div>

                  {/* Payment Info */}
                  <div className="bg-green-50 rounded-lg p-3 sm:p-4 md:p-6 mb-4 sm:mb-6">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-3">Payment Information</h3>
                    <div className="space-y-2 text-xs sm:text-sm">
                      {selectedOrder.customer_upi && (
                        <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-2">
                          <span className="text-slate-600">UPI ID:</span>
                          <span className="font-mono text-slate-900 break-all">{selectedOrder.customer_upi}</span>
                        </div>
                      )}
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-2">
                        <span className="text-slate-600">Payment ID:</span>
                        <span className="font-mono text-slate-900 break-all">{selectedOrder.payment_id}</span>
                      </div>
                      <div className="flex justify-between text-base sm:text-lg font-bold mt-3 sm:mt-4 pt-3 sm:pt-4 border-t">
                        <span>Total Amount:</span>
                        <span className="text-purple-600">₹{selectedOrder.total_amount}</span>
                      </div>
                    </div>
                  </div>

                  {/* Status Update */}
                  <div className="mb-4 sm:mb-6">
                    <label className="block text-xs sm:text-sm font-medium text-slate-900 mb-2">Update Status</label>
                    <select
                      value={selectedOrder.status}
                      onChange={(e) => handleStatusUpdate(selectedOrder.id, e.target.value)}
                      className="w-full px-3 sm:px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm sm:text-base"
                    >
                      <option value="completed">Completed</option>
                      <option value="pending">Pending</option>
                      <option value="failed">Failed</option>
                    </select>
                  </div>

                  {/* Close Button */}
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="w-full px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition text-sm sm:text-base"
                  >
                    Close
                  </button>
                </div>
              </div>


            )}
            
            {/* Refund Modal */}
            {showRefundModal && refundOrder && (
              <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto">
                <div className="bg-gradient-to-br from-white to-slate-50 rounded-xl sm:rounded-2xl md:rounded-3xl max-w-2xl w-full p-3 sm:p-5 md:p-8 shadow-2xl transform transition-all scale-100 my-4 max-h-[95vh] overflow-y-auto border border-slate-200">
                  
                  {/* Header with Gradient */}
                  <div className="relative mb-4 sm:mb-6 md:mb-8">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl sm:rounded-2xl opacity-10"></div>
                    <div className="relative flex justify-between items-start p-3 sm:p-4 md:p-6">
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                          <div className="p-1.5 sm:p-2 md:p-3 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg sm:rounded-xl shadow-lg">
                            <RefreshCw className="text-white w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
                          </div>
                          <div>
                            <h2 className="text-base sm:text-xl md:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                              Refund Details
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 sm:mt-1">Process customer refund</p>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={handleCloseRefundModal}
                        className="text-slate-400 hover:text-slate-700 transition-all hover:rotate-90 duration-300 flex-shrink-0 p-1 sm:p-2 hover:bg-slate-100 rounded-full"
                      >
                        <X className="w-5 h-5 sm:w-6 sm:h-6" />
                      </button>
                    </div>
                  </div>

                  {/* Order Info Card */}
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-6 mb-3 sm:mb-4 md:mb-5 border border-indigo-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-2 sm:mb-3">
                      <Package className="text-indigo-600 w-4 h-4 sm:w-5 sm:h-5" />
                      <h3 className="text-xs sm:text-sm md:text-base font-bold text-indigo-900">Order Information</h3>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-xs sm:text-sm text-slate-600">Order ID</span>
                        <span className="text-xs sm:text-sm font-mono font-semibold text-slate-900 truncate">{refundOrder.order_id?.substring(0, 15)}...</span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-indigo-200">
                        <span className="text-xs sm:text-sm md:text-base font-semibold text-slate-700">Refund Amount</span>
                        <span className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                          ₹{refundOrder.total_amount}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Customer Details Card */}
                  <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-6 mb-3 sm:mb-4 md:mb-5 border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-2 mb-3 sm:mb-4">
                      <div className="p-1.5 sm:p-2 bg-blue-100 rounded-lg">
                        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <h3 className="text-xs sm:text-sm md:text-base font-bold text-slate-900">Customer Details</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-slate-500 font-medium">Name</p>
                        <p className="text-xs sm:text-sm md:text-base font-semibold text-slate-900 break-words">{refundOrder.customer_name}</p>
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-xs text-slate-500 font-medium">Phone Number</p>
                        <div className="flex items-center gap-2">
                          <p className="text-xs sm:text-sm md:text-base font-semibold text-slate-900">{refundOrder.customer_phone}</p>
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(refundOrder.customer_phone);
                              alert('Phone number copied!');
                            }}
                            className="p-1 sm:p-1.5 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Copy Phone"
                          >
                            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      
                      <div className="sm:col-span-2 space-y-1">
                        <p className="text-xs text-slate-500 font-medium">Email Address</p>
                        <p className="text-xs sm:text-sm md:text-base font-semibold text-slate-900 break-all">{refundOrder.customer_email}</p>
                      </div>
                      
                      {refundOrder.customer_upi && (
                        <div className="sm:col-span-2 bg-gradient-to-br from-blue-50 to-indigo-50 p-2.5 sm:p-3 md:p-4 rounded-lg sm:rounded-xl border border-blue-100">
                          <div className="flex justify-between items-start gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-blue-700 font-bold mb-1">UPI ID</p>
                              <p className="font-mono text-xs sm:text-sm md:text-base text-blue-900 font-semibold break-all">
                                {refundOrder.customer_upi}
                              </p>
                            </div>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(refundOrder.customer_upi);
                                alert('UPI ID copied!');
                              }}
                              className="px-2 sm:px-3 py-1 sm:py-1.5 bg-white text-blue-600 text-xs font-semibold rounded-md sm:rounded-lg border border-blue-200 hover:bg-blue-50 transition-colors flex-shrink-0"
                            >
                              Copy
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Razorpay Dashboard Card */}
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-6 mb-4 sm:mb-6 border border-green-200 shadow-sm">
                    <div className="flex items-center gap-2 mb-2 sm:mb-3">
                      <div className="p-1.5 sm:p-2 bg-green-100 rounded-lg">
                        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                      </div>
                      <h3 className="text-xs sm:text-sm md:text-base font-bold text-green-900">Payment Information</h3>
                    </div>
                    
                    <div className="space-y-2 sm:space-y-3">
                      <div>
                        <p className="text-xs text-green-700 font-medium mb-1">Razorpay Payment ID</p>
                        <p className="font-mono text-xs sm:text-sm font-bold text-green-900 break-all bg-white/50 p-2 rounded-lg">
                          {refundOrder.payment_id}
                        </p>
                      </div>
                      
                      <button 
                        onClick={() => window.open(`https://dashboard.razorpay.com/app/payments/${refundOrder.payment_id}`, '_blank')}
                        className="w-full py-2.5 sm:py-3 md:py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg sm:rounded-xl font-bold hover:shadow-xl transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 text-xs sm:text-sm md:text-base"
                      >
                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        <span className="hidden sm:inline">Open Razorpay Dashboard</span>
                        <span className="sm:hidden">Razorpay Dashboard</span>
                      </button>
                      
                      <p className="text-xs text-center text-green-700 bg-green-100/50 p-2 rounded-lg">
                        💡 Process refund from Razorpay
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2 sm:space-y-3">
                    {/* Mark as Complete Button */}
                    <button
                      onClick={handleInitiateRefund}
                      className="w-full py-2.5 sm:py-3 md:py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg sm:rounded-xl font-bold hover:shadow-xl transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 text-xs sm:text-sm md:text-base"
                    >
                      <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>Mark as Complete</span>
                    </button>

                    {/* Close Button */}
                    <button
                      onClick={handleCloseRefundModal}
                      className="w-full py-2.5 sm:py-3 md:py-4 bg-gradient-to-r from-slate-600 to-slate-700 text-white rounded-lg sm:rounded-xl font-semibold hover:shadow-lg transition-all transform hover:scale-[1.01] text-xs sm:text-sm md:text-base"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;