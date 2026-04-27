const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf8');
const url = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/)[1].replace(/"/g, '').replace(/'/g, '').trim();
const key = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.*)/)[1].replace(/"/g, '').replace(/'/g, '').trim();
fetch(url + '/rest/v1/zenza_posts?select=*,author:network_profiles(full_name)&limit=1', { headers: { 'apikey': key, 'Authorization': 'Bearer ' + key } }).then(r => r.json()).then(data => {
    console.log(data);
    fetch(url + '/rest/v1/zenza_posts?select=*,author:network_profiles!zenza_posts_user_id_fkey(full_name)&limit=1', { headers: { 'apikey': key, 'Authorization': 'Bearer ' + key } }).then(r => r.json()).then(console.log);
});
