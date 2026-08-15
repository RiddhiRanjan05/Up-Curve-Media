/**
 * MINIMAL RAZORPAY TEST - No order creation, just payment
 */

export const testRazorpayPayment = async (amount, userDetails) => {
  // Load script
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  
  return new Promise((resolve) => {
    script.onload = () => {
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: amount * 100, // Amount in paise
        currency: 'INR',
        name: 'RegalCurve Media',
        description: 'Test Payment',
        // 🎯 Prefill user details automatically
        prefill: {
          name: userDetails.customerName || '',
          email: userDetails.customerEmail || '',
          contact: userDetails.customerPhone || '',
        },
        handler: function (response) {
          console.log('✅ Payment Success:', response);
          resolve({ success: true, ...response });
        },
      };

      console.log('🔑 Using Key:', import.meta.env.VITE_RAZORPAY_KEY_ID);
      console.log('💰 Amount:', options.amount);
      
      const rzp = new window.Razorpay(options);
      
      rzp.on('payment.failed', function (response) {
        console.error('❌ Payment Failed:', response.error);
        resolve({ success: false, error: response.error });
      });

      rzp.open();
    };
    
    script.onerror = () => {
      console.error('❌ Failed to load Razorpay script');
      resolve({ success: false, error: 'Script load failed' });
    };

    document.body.appendChild(script);
  });
};
