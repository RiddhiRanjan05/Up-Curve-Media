import { supabase } from './supabase';

/**
 * Save order to database after successful payment
 */
export const saveOrder = async (orderData) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .insert([
        {
          user_id: orderData.userId || null,
          customer_email: orderData.customerEmail,
          customer_name: orderData.customerName,
          customer_phone: orderData.customerPhone,
          address: orderData.address,
          city: orderData.city,
          state: orderData.state,
          pincode: orderData.pincode,
          items: orderData.items,
          total_amount: orderData.amount,
          payment_id: orderData.paymentId,
          order_id: orderData.orderId,
          razorpay_order_id: orderData.razorpayOrderId || null,
          razorpay_signature: orderData.razorpaySignature || null,
          status: 'completed',
          customer_upi: orderData.customerUPI || null,
        },
      ])
      .select();

    if (error) {
      console.error('Error saving order:', error);
      return { success: false, error: error.message };
    }

    console.log('Order saved:', data);
    return { success: true, data: data[0] };
  } catch (err) {
    console.error('Exception saving order:', err);
    return { success: false, error: err.message };
  }
};

/**
 * Get all orders (for admin)
 */
export const getAllOrders = async () => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching orders:', error);
      return { success: false, error: error.message, data: [] };
    }

    return { success: true, data: data || [] };
  } catch (err) {
    console.error('Exception fetching orders:', err);
    return { success: false, error: err.message, data: [] };
  }
};

/**
 * Get orders by user email
 */
export const getUserOrders = async (email) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('customer_email', email)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching user orders:', error);
      return { success: false, error: error.message, data: [] };
    }

    return { success: true, data: data || [] };
  } catch (err) {
    console.error('Exception fetching user orders:', err);
    return { success: false, error: err.message, data: [] };
  }
};

/**
 * Get single order by ID
 */
export const getOrderById = async (orderId) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (error) {
      console.error('Error fetching order:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (err) {
    console.error('Exception fetching order:', err);
    return { success: false, error: err.message };
  }
};

/**
 * Update order status
 */
export const updateOrderStatus = async (orderId, status) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date() })
      .eq('id', orderId)
      .select();

    if (error) {
      console.error('Error updating order:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data: data[0] };
  } catch (err) {
    console.error('Exception updating order:', err);
    return { success: false, error: err.message };
  }
};

/**
 * Mark order as viewed by admin
 */
export const markOrderAsViewed = async (orderId) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .update({ viewed_by_admin: true })
      .eq('id', orderId)
      .select();

    if (error) {
      console.error('Error marking order as viewed:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data: data[0] };
  } catch (err) {
    console.error('Exception marking order as viewed:', err);
    return { success: false, error: err.message };
  }
};
