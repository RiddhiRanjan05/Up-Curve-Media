import { supabase } from './supabase';

/**
 * Create Razorpay order from backend (RECOMMENDED WAY)
 * This ensures order is created properly before payment
 */
export const createRazorpayOrder = async (amount, customerEmail) => {
  try {
    // In production, you'd call your backend API:
    // const response = await fetch('/api/create-order', { ... })
    
    // For now, return a mock order (in production use backend)
    const orderId = `ORDER_${Date.now()}`;
    
    return {
      success: true,
      orderId: orderId,
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'INR',
      customerEmail: customerEmail,
    };
  } catch (error) {
    console.error('Error creating order:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Simplified Razorpay payment handler
 */
export const initializeRazorpay = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const handlePaymentWithOrder = async (orderDetails) => {
  const isRazorpayLoaded = await initializeRazorpay();
  
  if (!isRazorpayLoaded) {
    alert('Failed to load Razorpay. Please try again.');
    return false;
  }

  if (!window.Razorpay) {
    alert('Razorpay library not loaded');
    return false;
  }

  const options = {
    key: import.meta.env.VITE_RAZORPAY_KEY_ID,
    amount: orderDetails.amount,
    currency: 'INR',
    name: 'RegalCurve Media',
    description: orderDetails.description || 'Course Purchase',
    order_id: orderDetails.orderId,
    customer_notification: 1,
    handler: function (response) {
      return {
        success: true,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_order_id: response.razorpay_order_id,
        razorpay_signature: response.razorpay_signature,
      };
    },
    prefill: {
      name: orderDetails.customerName || '',
      email: orderDetails.customerEmail || '',
      contact: orderDetails.customerPhone || '',
    },
    theme: {
      color: '#7c3aed',
    },
    modal: {
      ondismiss: function () {
        console.log('Payment cancelled by user');
        return false;
      },
    },
  };

  return new Promise((resolve) => {
    try {
      const razorpay = new window.Razorpay({
        ...options,
        handler: function (response) {
          console.log('✅ Payment Success:', response);
          resolve({
            success: true,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
          });
        },
        modal: {
          ondismiss: function () {
            console.log('❌ Payment cancelled');
            resolve({
              success: false,
              message: 'Payment cancelled by user',
            });
          },
        },
      });
      razorpay.open();
    } catch (error) {
      console.error('Razorpay error:', error);
      resolve({
        success: false,
        message: error.message,
      });
    }
  });
};
