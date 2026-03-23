const fs = require('fs');
const { Resend } = require('resend');

const envFile = fs.readFileSync('.env.local', 'utf8');
const keyMatch = envFile.match(/RESEND_API_KEY=(.*)/);
const key = keyMatch ? keyMatch[1].trim() : '';

const resend = new Resend(key);

async function test() {
    console.log("Testing Resend with Key:", key?.substring(0, 8) + '...');
    try {
        const { data, error } = await resend.emails.send({
            from: 'Kanelijo <hello@team.kanelijo.com>',
            to: ['nileshkuntal@gmail.com'], // The user's email based on git/Supabase probably, or test email
            subject: 'Test from CLI',
            html: '<p>Testing domain verification.</p>'
        });
        console.log('Result Data:', data);
        console.log('Result Error:', error);
    } catch(e) {
        console.error('Exception:', e);
    }
}
test();
