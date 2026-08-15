/**
 * PRODUCTION RAZORPAY PAYMENT SERVICE
 * Complete implementation with order creation and verification
 */

const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID;
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

/**
 * Load Razorpay script dynamically
 */
const loadRazorpayScript = () => {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
    document.body.appendChild(script);
  });
};

/**
 * Create Razorpay order on backend
 */
const createOrder = async (amount, currency = 'INR') => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/payment/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amount * 100, // Convert to paise
        currency,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create order');
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error('❌ Order creation failed:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Verify payment on backend
 */
const verifyPayment = async (paymentData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/payment/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paymentData),
    });

    if (!response.ok) {
      throw new Error('Payment verification failed');
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error('❌ Payment verification failed:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Main payment function - Production ready
 */
export const initiatePayment = async (orderDetails) => {
  try {
    console.log('🚀 Initiating payment...');
    
    // Step 1: Load Razorpay script
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      throw new Error('Failed to load payment gateway');
    }

    // Step 2: Create order on backend
    console.log('📝 Creating order...');
    const orderResult = await createOrder(orderDetails.amount);
    
    if (!orderResult.success) {
      throw new Error(orderResult.error || 'Failed to create order');
    }

    const { orderId, amount, currency } = orderResult.data;
    console.log('✅ Order created:', orderId);

    // Step 3: Open Razorpay checkout
    return new Promise((resolve, reject) => {
      const options = {
        key: RAZORPAY_KEY_ID,
        amount: amount,
        currency: currency,
        name: 'RegalCurve Media',
        description: orderDetails.description || 'Order Payment',
        order_id: orderId,
        
        // Customer details
        prefill: {
          name: orderDetails.customerName,
          email: orderDetails.customerEmail,
          contact: orderDetails.customerPhone,
        },

        // Theme customization
        theme: {
          color: '#9333ea', // Purple color matching your brand
        },

        // Success handler
        handler: async function (response) {
          console.log('💳 Payment response received:', response);

          // Step 4: Verify payment on backend
          const verificationResult = await verifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });

          if (verificationResult.success) {
            console.log('✅ Payment verified successfully');
            resolve({
              success: true,
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              signature: response.razorpay_signature,
            });
          } else {
            console.error('❌ Payment verification failed');
            reject(new Error('Payment verification failed'));
          }
        },

        // Modal close handler
        modal: {
          ondismiss: function () {
            console.log('⚠️ Payment cancelled by user');
            reject(new Error('Payment cancelled by user'));
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      // Error handler
      razorpay.on('payment.failed', function (response) {
        console.error('❌ Payment failed:', response.error);
        reject(new Error(response.error.description || 'Payment failed'));
      });

      // Open checkout
      razorpay.open();
    });

  } catch (error) {
    console.error('❌ Payment error:', error);
    return {
      success: false,
      error: error.message || 'Payment processing failed',
    };
  }
};

/**
 * Simple payment for testing (without backend)
 * Use this only for development/testing
 */
export const testPayment = async (amount, email) => {
  try {
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      throw new Error('Failed to load payment gateway');
    }

    return new Promise((resolve) => {
      const options = {
        key: RAZORPAY_KEY_ID,
        amount: amount * 100,
        currency: 'INR',
        name: 'RegalCurve Media (Test)',
        description: 'Test Payment',
        handler: function (response) {
          console.log('✅ Test Payment Success:', response);
          resolve({ success: true, ...response });
        },
      };

      const rzp = new window.Razorpay(options);
      
      rzp.on('payment.failed', function (response) {
        console.error('❌ Test Payment Failed:', response.error);
        resolve({ success: false, error: response.error });
      });

      rzp.open();
    });
  } catch (error) {
    return { success: false, error: error.message };
  }
};
