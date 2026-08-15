import React, { useState, useEffect } from 'react';
import { CreditCard, Loader } from 'lucide-react';
import { testRazorpayPayment } from '../../services/payment-test';
import { saveOrder } from '../../services/orders';

const PaymentForm = ({ total, cartItems, onPaymentSuccess, onPaymentFailed }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerUPI: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 🎯 Auto-fill logged-in user data
  useEffect(() => {
    const sessionData = localStorage.getItem('customer_session');
    if (sessionData) {
      try {
        const customer = JSON.parse(sessionData);
        console.log('✅ Auto-filling user data:', customer);
        
        setFormData((prev) => ({
          ...prev,
          customerName: customer.name || '',
          customerEmail: customer.email || '',
        }));
      } catch (err) {
        console.error('Error parsing customer session:', err);
      }
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.customerName.trim()) {
      setError('Name is required');
      return false;
    }
    if (!formData.customerEmail.trim()) {
      setError('Email is required');
      return false;
    }
    if (!formData.customerPhone.trim()) {
      setError('Phone is required');
      return false;
    }
    if (!formData.customerUPI || !formData.customerUPI.trim()) {
      setError('UPI ID is required for refunds');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      console.log('🔄 Starting payment...');
      console.log('💳 Amount:', total);
      console.log('📧 Email:', formData.customerEmail);

      // Simple test payment with prefilled user details
      const paymentResult = await testRazorpayPayment(total, formData);

      console.log('Payment Result:', paymentResult);

      if (paymentResult.success) {
        // Save order to database
        const completeOrderData = {
          amount: total,
          orderId: `ORDER_${Date.now()}`,
          ...formData,
          items: cartItems,
          paymentId: paymentResult.razorpay_payment_id,
          razorpayOrderId: paymentResult.razorpay_order_id || 'N/A',
          razorpaySignature: paymentResult.razorpay_signature || 'N/A',
          address: '',
          city: '',
          state: '',
          pincode: '',
        };

        // Save to Supabase
        const saveResult = await saveOrder(completeOrderData);
        if (saveResult.success) {
          console.log('✅ Order saved to database');
        } else {
          console.error('❌ Failed to save order:', saveResult.error);
        }

        onPaymentSuccess(completeOrderData);
      } else {
        setError(paymentResult.error?.description || 'Payment failed');
        onPaymentFailed();
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError('Payment processing failed: ' + err.message);
      onPaymentFailed();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Personal Information */}
      <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-200">
        <h3 className="font-semibold text-slate-900 mb-3">Personal Information</h3>
        <div className="space-y-3">
          <input
            type="text"
            name="customerName"
            placeholder="Name"
            value={formData.customerName}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <input
            type="email"
            name="customerEmail"
            placeholder="Email"
            value={formData.customerEmail}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <input
            type="tel"
            name="customerPhone"
            placeholder="Phone"
            value={formData.customerPhone}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <div className="relative">
            <input
              type="text"
              name="customerUPI"
              placeholder="UPI ID (Required for instant refunds)"
              value={formData.customerUPI || ''}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <p className="text-xs text-red-500 mt-1 ml-1 font-medium">
              * UPI ID is mandatory to process refunds if needed
            </p>
          </div>
        </div>
      </div>

      {/* Payment Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold py-3 rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader size={20} className="animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <CreditCard size={20} />
            Pay ₹{total}
          </>
        )}
      </button>

      <p className="text-xs text-slate-600 text-center">
        💳 Your payment is securely processed by Razorpay
      </p>
    </form>
  );
};

export default PaymentForm;
