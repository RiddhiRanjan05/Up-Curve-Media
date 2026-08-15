import { supabase } from './supabase';

/**
 * Process Automatic Refund via Razorpay API (Secure)
 * @param {string} orderId - Order ID
 * @param {string} paymentId - Razorpay Payment ID
 * @param {number} amount - Refund amount
 * @param {string} notes - Admin notes
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export const processAutomaticRefund = async (orderId, paymentId, amount, notes = '') => {
  try {
    // 1. Call Backend API (Secure Serverless Function)
    const response = await fetch('/api/refund', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        paymentId,
        amount,
        notes,
      }),
    });

    // Handle 404 (API not found check for localhost)
    if (response.status === 404) {
      throw new Error('Backend API not found. Please run "npx vercel dev" locally or deploy to Vercel.');
    }

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Refund processing failed');
    }

    // 2. If successful, update database
    const { data: orderData, error: dbError } = await supabase
      .from('orders')
      .update({
        refund_status: 'completed',
        refund_amount: amount,
        refund_method: 'razorpay_auto',
        refund_notes: notes,
        refund_id: result.refundId || result.data?.id, // Get ID from Razorpay response
        refund_date: new Date().toISOString()
      })
      .eq('id', orderId)
      .select()
      .single();

    if (dbError) throw dbError;

    return { 
      success: true, 
      data: orderData,
      message: 'Automatic refund processed successfully!'
    };

  } catch (error) {
    console.error('Automatic refund error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Initiate a refund (Updated to use automatic processing if available)
 * @param {string} orderId - Order ID
 * @param {number} amount - Refund amount
 * @param {string} notes - Admin notes
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export const initiateRefund = async (orderId, amount, notes = '') => {
  try {
    // Get order details first
    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (fetchError) throw fetchError;
    if (!order) throw new Error('Order not found');

    // Just update status to pending initially
    const { data, error } = await supabase
      .from('orders')
      .update({
        refund_status: 'pending',
        refund_amount: amount,
        refund_notes: notes,
        refund_date: new Date().toISOString()
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;

    return { 
      success: true, 
      data,
      message: 'Refund initiated. Choose method to process.'
    };

  } catch (error) {
    console.error('Refund initiation error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Mark refund as completed
 * @param {string} orderId - Order ID
 * @param {string} refundId - Razorpay refund ID (optional)
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export const markRefundCompleted = async (orderId, refundId = null) => {
  try {
    const updateData = {
      refund_status: 'completed',
      refund_date: new Date().toISOString()
    };

    if (refundId) {
      updateData.refund_id = refundId;
    }

    const { data, error } = await supabase
      .from('orders')
      .update(updateData)
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;

    return { success: true, data };
  } catch (error) {
    console.error('Mark refund completed error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Mark refund as failed
 * @param {string} orderId - Order ID
 * @param {string} reason - Failure reason
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export const markRefundFailed = async (orderId, reason = '') => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .update({
        refund_status: 'failed',
        refund_notes: reason
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;

    return { success: true, data };
  } catch (error) {
    console.error('Mark refund failed error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get all refund requests
 * @returns {Promise<{success: boolean, data?: any[], error?: string}>}
 */
export const getAllRefunds = async () => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .in('refund_status', ['pending', 'completed', 'failed'])
      .order('refund_date', { ascending: false });

    if (error) throw error;

    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Get refunds error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Cancel refund request
 * @param {string} orderId - Order ID
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export const cancelRefund = async (orderId) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .update({
        refund_status: 'none',
        refund_amount: 0,
        refund_notes: null,
        refund_id: null,
        refund_method: null,
        refund_date: null
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;

    return { success: true, data };
  } catch (error) {
    console.error('Cancel refund error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Process manual refund (UPI/Bank)
 * @param {string} orderId - Order ID
 * @param {number} amount - Refund amount
 * @param {string} method - 'manual_upi' or 'manual_bank'
 * @param {string} notes - Admin notes
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export const processManualRefund = async (orderId, amount, method, notes) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .update({
        refund_status: 'completed',
        refund_amount: amount,
        refund_method: method,
        refund_notes: notes,
        refund_date: new Date().toISOString()
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;

    return { success: true, data };
  } catch (error) {
    console.error('Manual refund error:', error);
    return { success: false, error: error.message };
  }
};
