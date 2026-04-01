-- Run this in Supabase SQL Editor to add UTR support to payments table
-- Go to: supabase.com → your project → SQL Editor → paste this → click Run

-- Add UTR number column (unique to prevent reuse)
ALTER TABLE public.payments 
ADD COLUMN IF NOT EXISTS utr_number text UNIQUE;

-- Add reference_id column (room/shop/library ID for sponsor payments)
ALTER TABLE public.payments 
ADD COLUMN IF NOT EXISTS reference_id text;

-- Create index on utr_number for fast duplicate checking
CREATE INDEX IF NOT EXISTS idx_payments_utr ON public.payments(utr_number) WHERE utr_number IS NOT NULL;
