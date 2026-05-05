-- Add deposit payment columns to the bookings table
-- Run this in Supabase SQL Editor

ALTER TABLE public.bookings
ADD COLUMN IF NOT EXISTS deposit_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS deposit_payment_id TEXT,
ADD COLUMN IF NOT EXISTS deposit_order_id TEXT,
ADD COLUMN IF NOT EXISTS deposit_paid BOOLEAN DEFAULT false;

-- Create index for faster lookup by payment ID
CREATE INDEX IF NOT EXISTS idx_bookings_deposit_payment_id ON public.bookings (deposit_payment_id);
