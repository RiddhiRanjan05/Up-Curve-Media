import React, { useEffect, useState } from 'react';
import { getUserOrders } from '../../services/orders';
import { Package, Download, Eye, BookOpen, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MyPurchases = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [userEmail, setUserEmail] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    checkUserAndFetchOrders();
  }, []);

  const checkUserAndFetchOrders = async () => {
    try {
      // Get user email from localStorage or Auth context
      const sessionData = localStorage.getItem('customer_session');
      if (!sessionData) {
        setError('Please login to view your purchases');
        setLoading(false);
        return;
      }

      const customer = JSON.parse(sessionData);
      setUserEmail(customer.email);

      // Fetch user's orders
      const result = await getUserOrders(customer.email);
      if (result.success) {
        setOrders(result.data);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to load your purchases');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading your purchases...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-purple-600 hover:text-purple-700 font-semibold mb-6 transition"
          >
            <ArrowLeft size={20} />
            Back to Home
          </button>
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-8 text-white mb-8">
            <div className="flex items-center gap-4 mb-2">
              <BookOpen size={32} />
              <h1 className="text-3xl font-bold">My Purchases & Courses</h1>
            </div>
            <p className="text-purple-100">View all your purchased courses and services</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Package size={64} className="text-slate-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">No Purchases Yet</h2>
            <p className="text-slate-600 mb-6">You haven't purchased any courses or services yet</p>
            <button
              onClick={() => navigate('/services')}
              className="inline-block px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition"
            >
              Explore Services
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start mb-4">
                  <div>
                    <p className="text-sm text-slate-600">Order ID</p>
                    <p className="font-bold text-slate-900">{order.order_id?.substring(0, 12)}...</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Purchase Date</p>
                    <p className="font-bold text-slate-900">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Amount Paid</p>
                    <p className="font-bold text-purple-600 text-lg">₹{order.total_amount}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Items</p>
                    <p className="font-bold text-slate-900">{order.items?.length || 1} Course(s)</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg font-semibold transition"
                    >
                      <Eye size={18} /> View
                    </button>
                    <button
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg font-semibold transition"
                    >
                      <Download size={18} /> Invoice
                    </button>
                  </div>
                </div>

                {/* Courses List */}
                {order.items && order.items.length > 0 && (
                  <div className="border-t pt-4">
                    <p className="text-sm font-semibold text-slate-700 mb-3">Purchased Courses:</p>
                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                          <BookOpen size={20} className="text-purple-600 flex-shrink-0 mt-1" />
                          <div className="flex-1">
                            <p className="font-medium text-slate-900">{item.title || item.name}</p>
                            <p className="text-sm text-slate-600">{item.category}</p>
                          </div>
                          <span className="font-bold text-slate-900">₹{item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Order Details Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Order Details</h2>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-slate-500 hover:text-slate-700 text-2xl"
                >
                  ×
                </button>
              </div>

              {/* Order Info */}
              <div className="bg-purple-50 rounded-lg p-6 mb-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-600">Order ID</p>
                    <p className="font-medium text-slate-900">{selectedOrder.order_id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Date</p>
                    <p className="font-medium text-slate-900">
                      {new Date(selectedOrder.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Payment ID</p>
                    <p className="font-mono text-sm text-slate-900">{selectedOrder.payment_id?.substring(0, 20)}...</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Status</p>
                    <p className="font-medium text-green-600 capitalize">{selectedOrder.status}</p>
                  </div>
                </div>
              </div>

              {/* Courses Purchased */}
              <div className="bg-blue-50 rounded-lg p-6 mb-6">
                <h3 className="font-bold text-slate-900 mb-4">Courses Purchased</h3>
                <div className="space-y-3">
                  {selectedOrder.items && selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-start p-4 bg-white rounded-lg">
                      <div className="flex-1">
                        <p className="font-bold text-slate-900">{item.title || item.name}</p>
                        <p className="text-sm text-slate-600">{item.category}</p>
                      </div>
                      <span className="font-bold text-purple-600">₹{item.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Address */}
              <div className="bg-green-50 rounded-lg p-6 mb-6">
                <h3 className="font-bold text-slate-900 mb-2">Delivery Address</h3>
                <p className="text-slate-700">
                  {selectedOrder.address}<br />
                  {selectedOrder.city}, {selectedOrder.state} - {selectedOrder.pincode}
                </p>
              </div>

              {/* Total */}
              <div className="border-t pt-6">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-lg font-bold text-slate-900">Total Amount Paid:</span>
                  <span className="text-2xl font-bold text-purple-600">₹{selectedOrder.total_amount}</span>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="flex-1 px-6 py-3 bg-slate-100 text-slate-900 rounded-lg font-semibold hover:bg-slate-200 transition"
                  >
                    Close
                  </button>
                  <button
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
                  >
                    <Download size={18} /> Download Invoice
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyPurchases;
