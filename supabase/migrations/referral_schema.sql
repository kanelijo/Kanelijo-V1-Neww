-- 1. REFERRER PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.referrer_profiles (
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
    address TEXT NOT NULL,
    profession TEXT NOT NULL,
    whatsapp_number TEXT NOT NULL,
    contact_number TEXT NOT NULL,
    bank_account_name TEXT NOT NULL,
    phonepe_number TEXT NOT NULL,
    upi_id TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Referrer Profiles
ALTER TABLE public.referrer_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Referrers can view their own profile" ON public.referrer_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Referrers can insert their own profile" ON public.referrer_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Referrers can update their own profile" ON public.referrer_profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admin can view all referrer profiles" ON public.referrer_profiles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );


-- 2. WALLET TRANSACTIONS TABLE (Handles Payouts & Credits Ledger)
CREATE TABLE IF NOT EXISTS public.wallet_transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    amount NUMERIC(10,2) NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('listing_credit', 'withdrawal')),
    status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'rejected')),
    reference_id UUID, -- Links to room_id if type = 'listing_credit'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for wallet query speed
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_user_id ON public.wallet_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_status ON public.wallet_transactions(status);

-- Enable RLS for Wallet Transactions
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own transactions" ON public.wallet_transactions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create withdrawal requests" ON public.wallet_transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id AND type = 'withdrawal' AND status = 'pending');

CREATE POLICY "Admin can manage all transactions" ON public.wallet_transactions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );


-- 3. ROOM IMAGE HASHES TABLE (Duplicate Check)
CREATE TABLE IF NOT EXISTS public.room_image_hashes (
    hash TEXT PRIMARY KEY,
    room_id UUID REFERENCES public.rooms(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Room Image Hashes
ALTER TABLE public.room_image_hashes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Image hashes are viewable by everyone" ON public.room_image_hashes
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert image hashes" ON public.room_image_hashes
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');


-- 4. HELPER SQL FUNCTIONS & TRIGGERS FOR THE MILESTONE CREDIT LEDGER

-- Function to get the dynamic withdrawal limit for a user based on history
CREATE OR REPLACE FUNCTION public.get_withdrawal_limit(p_user_id UUID)
RETURNS NUMERIC AS $$
DECLARE
    v_withdraw_count INT;
BEGIN
    SELECT COUNT(*) INTO v_withdraw_count
    FROM public.wallet_transactions
    WHERE user_id = p_user_id AND type = 'withdrawal';

    IF v_withdraw_count = 0 THEN
        RETURN 5.00;
    ELSIF v_withdraw_count = 1 THEN
        RETURN 50.00;
    ELSE
        RETURN 100.00;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- Function/Trigger to credit referrer milestones when a room is verified (status = 'Available')
CREATE OR REPLACE FUNCTION public.process_milestone_payment()
RETURNS TRIGGER AS $$
DECLARE
    v_lister_id UUID;
    v_lister_is_referrer BOOLEAN;
    v_verified_count INT;
    v_milestone_credit NUMERIC(10,2) := 0.00;
    v_already_credited BOOLEAN;
BEGIN
    -- Check if room status is changed to 'Available' (verified)
    IF NEW.status = 'Available' AND (OLD.status IS NULL OR OLD.status != 'Available') THEN
        v_lister_id := NEW.owner_id;

        -- Check if lister has a registered referrer profile
        SELECT EXISTS (
            SELECT 1 FROM public.referrer_profiles WHERE user_id = v_lister_id
        ) INTO v_lister_is_referrer;

        IF v_lister_is_referrer THEN
            -- Count how many of this lister's rooms are verified (status = 'Available')
            SELECT COUNT(*) INTO v_verified_count
            FROM public.rooms
            WHERE owner_id = v_lister_id AND status = 'Available';

            -- Calculate credit based on verified milestone count reached
            -- Milestone Tiers:
            -- 1st room -> ₹5
            -- 2nd room -> ₹5 (balance reaches ₹10)
            -- 3rd room -> ₹2 (balance reaches ₹12)
            -- 5th room -> ₹13 (balance reaches ₹25)
            -- 10th room -> ₹75 (balance reaches ₹100)
            
            IF v_verified_count = 1 THEN
                v_milestone_credit := 5.00;
            ELSIF v_verified_count = 2 THEN
                v_milestone_credit := 5.00;
            ELSIF v_verified_count = 3 THEN
                v_milestone_credit := 2.00;
            ELSIF v_verified_count = 5 THEN
                v_milestone_credit := 13.00;
            ELSIF v_verified_count = 10 THEN
                v_milestone_credit := 75.00;
            END IF;

            -- If there is a credit for this listing, create the transaction
            IF v_milestone_credit > 0 THEN
                -- Check to prevent double crediting for the same room id under this milestone count
                SELECT EXISTS (
                    SELECT 1 FROM public.wallet_transactions 
                    WHERE user_id = v_lister_id AND reference_id = NEW.id AND type = 'listing_credit'
                ) INTO v_already_credited;

                IF NOT v_already_credited THEN
                    INSERT INTO public.wallet_transactions (user_id, amount, type, status, reference_id)
                    VALUES (v_lister_id, v_milestone_credit, 'listing_credit', 'completed', NEW.id);
                END IF;
            END IF;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on rooms update
DROP TRIGGER IF EXISTS trg_process_milestone_payment ON public.rooms;
CREATE TRIGGER trg_process_milestone_payment
    AFTER UPDATE ON public.rooms
    FOR EACH ROW
    EXECUTE FUNCTION public.process_milestone_payment();
