import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { Package, ShoppingBag, Clock, CheckCircle, AlertCircle, ChevronRight, Download, ExternalLink } from 'lucide-react';
import { getSession } from '../../services/auth';

const MyPurchases = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    checkUserAndFetchOrders();
  }, []);

  const checkUserAndFetchOrders = async () => {
    try {
      // 1. Check LocalStorage first (Fastest & most reliable for this app structure)
      const localSession = localStorage.getItem('customer_session');
      let currentUser = null;

      if (localSession) {
        currentUser = JSON.parse(localSession);
        console.log('✅ Found local user:', currentUser);
      }

      // 2. Fallback to Supabase Session
      if (!currentUser) {
        const { data } = await supabase.auth.getSession();
        if (data?.session?.user) {
          currentUser = data.session.user;
          console.log('✅ Found supabase user:', currentUser);
        }
      }

      if (!currentUser || !currentUser.email) {
        console.warn('⚠️ No user found, redirecting to auth...');
        // Pass current location state so we can redirect back here after login
        navigate('/user-auth', { state: { from: '/my-purchases' } });
        return;
      }

      setUser(currentUser);
      fetchMyOrders(currentUser.email);

    } catch (error) {
      console.error('❌ Auth Check Error:', error);
      navigate('/user-auth');
    }
  };

  const fetchMyOrders = async (email) => {
    try {
      setLoading(true);
      
      // Fetch orders where customer_email matches
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('customer_email', email)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setOrders(data || []);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'failed': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle size={16} />;
      case 'pending': return <Clock size={16} />;
      case 'failed': return <AlertCircle size={16} />;
      default: return <Package size={16} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex justify-center items-center bg-slate-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading your purchases...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">My Purchases</h1>
          <p className="text-slate-600">View and manage your order history</p>
        </div>

        {/* Content */}
        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center border border-purple-100">
            <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag size={40} className="text-purple-300" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">No Purchases Yet</h2>
            <p className="text-slate-600 mb-8 max-w-md mx-auto">
              You haven't purchased any services or courses yet. Browse our catalog to get started.
            </p>
            <button 
              onClick={() => navigate('/services')}
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full font-semibold hover:shadow-lg transition-all transform hover:-translate-y-1"
            >
              Browse Services
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div 
                key={order.id} 
                className="bg-white rounded-2xl shadow-md border border-purple-100 overflow-hidden hover:shadow-lg transition-shadow duration-300"
              >
                {/* Order Header */}
                <div className="bg-slate-50 px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                    <div>
                      <p className="text-xs text-slate-500 uppercase font-semibold">Order Placed</p>
                      <p className="text-sm font-medium text-slate-900">
                        {new Date(order.created_at).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase font-semibold">Total Amount</p>
                      <p className="text-sm font-bold text-purple-600">₹{order.total_amount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase font-semibold">Order ID</p>
                      <p className="text-sm font-mono text-slate-600">#{order.order_id?.slice(-8)}</p>
                    </div>
                  </div>
                  
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                    {getStatusIcon(order.status)}
                    <span className="uppercase">{order.status}</span>
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-6">
                  <div className="space-y-6">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row gap-6 items-start">
                        {/* Item Image Placeholder */}
                        <div className="w-full sm:w-24 h-24 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Package size={32} className="text-purple-300" />
                        </div>

                        {/* Item Details */}
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-slate-900 mb-1">
                            {item.title || item.name || 'Service Purchase'}
                          </h3>
                          <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                            {item.description || 'Professional service by RegalCurve Media'}
                          </p>
                          
                          <div className="flex flex-wrap gap-3">
                            <button className="px-4 py-2 bg-slate-100 text-slate-700 text-sm rounded-lg font-medium hover:bg-slate-200 transition-colors">
                              View Details
                            </button>
                            {order.status === 'completed' && (
                              <button className="px-4 py-2 bg-purple-50 text-purple-700 text-sm rounded-lg font-medium hover:bg-purple-100 transition-colors flex items-center gap-2">
                                <Download size={14} /> Invoice
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <p className="text-lg font-bold text-slate-900">₹{item.price}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer / Actions */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                  <p className="text-sm text-slate-500">
                    Need help with this order? <a href="/contact" className="text-purple-600 hover:underline">Contact Support</a>
                  </p>
                  
                  {/* Track Order Button (Optional) */}
                  {/* <button className="text-purple-600 font-medium hover:text-purple-800 text-sm">Track Order</button> */}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyPurchases;
