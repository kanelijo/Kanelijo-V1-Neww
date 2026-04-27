require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function test() {
    const { data, error } = await supabase.from('zenza_posts')
        .select('*, author:network_profiles!zenza_posts_user_id_fkey(full_name)')
        .limit(1);
    
    console.log("Data:", data);
    console.log("Error:", error);
}

test();
