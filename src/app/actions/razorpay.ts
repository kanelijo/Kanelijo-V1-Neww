'use server'

import Razorpay from 'razorpay';
import crypto from 'crypto';
import { revalidatePath } from 'next/cache';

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

// Officially Upgrade the Host profile by adding +3 credits
export async function upgradeHostCredits(userId: string) {
    const { createClient } = await import('@/utils/supabase/server');
    const supabase = createClient();
    
    try {
        const { data: profile } = await supabase
            .from('profiles')
            .select('host_room_credits')
            .eq('id', userId)
            .single();
            
        if (profile) {
            await supabase
                .from('profiles')
                .update({ 
                    host_room_credits: (profile.host_room_credits || 0) + 3 
                })
                .eq('id', userId);
                
            // Analytics log payment here
            await supabase.from('payments').insert([{
                user_id: userId,
                amount: 49,
                payment_type: 'host_pack',
                status: 'success'
            }]);
        }
        return { success: true };
    } catch (err) {
        console.error("Upgrade error:", err);
        return { success: false };
    }
}

// Officially Upgrade the Shop or Library profile to Sponsored status
export async function upgradePremiumStatus(userId: string, targetType: 'library' | 'shop') {
    const { createClient } = await import('@/utils/supabase/server');
    const supabase = createClient();
    
    try {
        const updateField = targetType === 'library' ? { is_premium_library: true } : { is_premium_shop: true };
        const amount = targetType === 'library' ? 99 : 29;
        
        await supabase
            .from('profiles')
            .update(updateField)
            .eq('id', userId);
            
        // Analytics log payment here
        await supabase.from('payments').insert([{
            user_id: userId,
            amount: amount,
            payment_type: `premium_${targetType}`,
            status: 'success'
        }]);
        
        // Force the CDN cache to purge so the Sponsored Gold Badge appears instantly
        revalidatePath(`/${targetType === 'library' ? 'libraries' : 'shops'}`);
        
        return { success: true };
    } catch (err) {
        console.error("Premium upgrade error:", err);
        return { success: false };
    }
}
