import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log("URL:", supabaseUrl);
console.log("KEY prefix:", supabaseKey?.substring(0, 20));

const supabaseAdmin = createClient(supabaseUrl, supabaseKey);

async function test() {
    // 5c25dbbb-2391-4475-b6d8-04f7b4ee709a is a random uuid
    const { data, error } = await supabaseAdmin
        .from('rooms')
        .update({ owner_id: '5c25dbbb-2391-4475-b6d8-04f7b4ee709a' })
        .eq('id', 'non-existent-id')
        .select();
        
    console.log("Error:", error);
    console.log("Data:", data);
}

test();
