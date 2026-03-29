'use server'

import Razorpay from 'razorpay';
import crypto from 'crypto';

export async function createRazorpayOrder(amountInRupees: number, receiptId: string) {
    // 1. Check for Keys
    // Note: KEY_ID is public so Next requires the NEXT_PUBLIC prefix for client access, 
    // but we can use it on the server too. SECRET must NEVER have NEXT_PUBLIC!
    const key_id = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_KEY_SECRET;

    if (!key_id || !key_secret) {
        throw new Error('Razorpay keys are missing from environment variables');
    }

    const razorpay = new Razorpay({ key_id, key_secret });

    try {
        const options = {
            amount: amountInRupees * 100, // Razorpay strictly expects the amount in paise (1 INR = 100 paise)
            currency: 'INR',
            receipt: receiptId,
            payment_capture: 1 // Automatically capture the payment immediately
        };
        
        const order = await razorpay.orders.create(options);
        return order;
    } catch (error) {
        console.error('Error creating Razorpay order:', error);
        throw new Error('Failed to create Razorpay order');
    }
}

export async function verifyRazorpaySignature(
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string
) {
    try {
        const secret = process.env.RAZORPAY_KEY_SECRET;
        if (!secret) throw new Error("Missing Secret Key");

        // The exact cryptographic signing algorithm mandated by Razorpay
        const generatedSignature = crypto
            .createHmac('sha256', secret)
            .update(`${razorpayOrderId}|${razorpayPaymentId}`)
            .digest('hex');

        return generatedSignature === razorpaySignature;
    } catch (error) {
        console.error('Error verifying Razorpay signature:', error);
        return false;
    }
}
