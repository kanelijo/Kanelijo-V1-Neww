-- Add email_unsubscribed column to profiles if it doesn't exist
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email_unsubscribed boolean DEFAULT false;
