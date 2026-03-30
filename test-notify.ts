import { loadEnvConfig } from '@next/env';
import { sendWhatsAppMessage } from './src/utils/sendWhatsApp';
import { sendListingPublishedEmail } from './src/utils/sendListingEmail';

// Load .env.local variables
loadEnvConfig(process.cwd());

async function runTests() {
    console.log("=== STARTING DIAGNOSTIC TESTS ===");
    
    // 1. Test WhatsApp
    console.log("\n[TEST 1] Triggering WhatsApp Template 'listing_published_success'...");
    const waRes = await sendWhatsAppMessage('916261286680', 'listing_published_success', ['TestName', 'Test Room 101']);
    console.log("WhatsApp Response Result:", waRes || 'No Error Returned');
    
    // 2. Test Resend Architecture
    console.log("\n[TEST 2] Triggering React Email 'sendListingPublishedEmail'...");
    try {
        const mailRes = await sendListingPublishedEmail('nileshverma4293@gmail.com', 'TestName', 'Room', 'Test Room 101', 'https://team.kanelijo.com');
        console.log("Resend Execution Result:", mailRes);
    } catch (e) {
        console.error("Resend Fatal Crash:", e);
    }
}

runTests();
