import React, { useContext, useState } from 'react';
import { CartContext } from '../../context/CartContext';
import { ShoppingCart, CreditCard, CheckCircle } from 'lucide-react';
import PaymentForm from '../Payment/PaymentForm';

const Checkout = () => {
  const { cartItems, getTotalPrice, clearCart } = useContext(CartContext);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [orderData, setOrderData] = useState(null);
  
  const total = getTotalPrice();

  const handlePaymentSuccess = async (data) => {
    setOrderData(data);
    setPaymentSuccess(true);
    
    // You can save order to database here
    // await saveOrderToDatabase(data);
    
    // Clear the cart
    clearCart();
  };

  const handlePaymentFailed = () => {
    // Handle payment failure
    console.log('Payment failed');
  };

  if (paymentSuccess && orderData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-slate-900 mb-4">Payment Successful!</h1>
            <p className="text-slate-600 mb-2">Thank you for your order</p>
            <p className="text-sm text-slate-500 mb-6">Order ID: {orderData.orderId}</p>
            
            <div className="bg-slate-50 rounded-lg p-6 text-left mb-6">
              <h3 className="font-bold text-slate-900 mb-3">Order Details:</h3>
              <p><strong>Name:</strong> {orderData.customerName}</p>
              <p><strong>Email:</strong> {orderData.customerEmail}</p>
              <p><strong>Phone:</strong> {orderData.customerPhone}</p>
              <p><strong>Address:</strong> {orderData.address}, {orderData.city} - {orderData.pincode}</p>
              <p className="mt-3 pt-3 border-t"><strong>Amount Paid:</strong> ₹{orderData.amount}</p>
              <p><strong>Payment ID:</strong> {orderData.paymentId}</p>
            </div>
            
            <a 
              href="/" 
              className="inline-block bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold py-3 px-8 rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all"
            >
              Continue Shopping
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">Checkout</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <ShoppingCart size={24} />
                Order Summary
              </h2>
              
              {cartItems.length > 0 ? (
                <>
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-4 border-b">
                      <div>
                        <h3 className="font-medium">{item.name}</h3>
                        <p className="text-slate-600 text-sm">Quantity: {item.quantity}</p>
                      </div>
                      <p className="font-semibold">₹{item.price * item.quantity}</p>
                    </div>
                  ))}
                  
                  <div className="mt-6 pt-4 border-t">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span>₹{total}</span>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-slate-600 py-4">Your cart is empty</p>
              )}
            </div>

            {/* Payment Form */}
            {cartItems.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <CreditCard size={24} />
                  Payment Details
                </h2>
                <PaymentForm 
                  total={total} 
                  cartItems={cartItems}
                  onPaymentSuccess={handlePaymentSuccess}
                  onPaymentFailed={handlePaymentFailed}
                />
              </div>
            )}
          </div>


          {/* Order Total Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Order Summary</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-medium">₹{total}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Shipping</span>
                  <span className="font-medium text-green-600">Free</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Tax</span>
                  <span className="font-medium">₹0</span>
                </div>
                
                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-purple-600">₹{total}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-purple-50 rounded-lg">
                <p className="text-xs text-slate-600">
                  💳 <strong>Test Payment:</strong> Use card 4111 1111 1111 1111 with any future date and 3-digit CVV
                </p>
              </div>

              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-xs text-slate-700">
                  ✅ Secure payment powered by Razorpay
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;