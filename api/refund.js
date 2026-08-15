import Razorpay from 'razorpay';

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const { paymentId, amount, notes } = req.body;

    if (!paymentId || !amount) {
      return res.status(400).json({ message: 'Missing paymentId or amount' });
    }

    // Initialize Razorpay with secret keys from environment variables
    // prioritizing the secure non-VITE prefixed variable
    const razorpay = new Razorpay({
      key_id: process.env.VITE_RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET || process.env.VITE_RAZORPAY_KEY_SECRET,
    });

    // Initiate refund
    const refund = await razorpay.payments.refund(paymentId, {
      amount: amount * 100, // Amount in paise
      notes: {
        reason: notes || 'Refund via Admin Panel',
      },
      speed: 'optimum', // 'optimum' chooses between instant (UPI) and normal (Card)
    });

    return res.status(200).json({
      success: true,
      message: 'Refund processed successfully',
      refundId: refund.id,
      data: refund,
    });
  } catch (error) {
    console.error('Razorpay Refund Error:', error);
    return res.status(500).json({
      success: false,
      message: error.description || error.message || 'Refund processing failed',
      error: error,
    });
  }
}
