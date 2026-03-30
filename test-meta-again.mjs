async function runUtilityTest() {
    const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
    const PHONE_ID = process.env.WHATSAPP_PHONE_ID;
    
    const cleanPhone = '916261286680'; // The new Andrew account phone number from the DB
    
    console.log(`Pinging ${cleanPhone} with UTILITY template...`);

    const waResponse = await fetch(`https://graph.facebook.com/v19.0/${PHONE_ID}/messages`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            messaging_product: "whatsapp",
            to: cleanPhone,
            type: "template",
            template: {
                name: 'student_unlock_receipt', // UTILITY
                language: { code: "en" },
                components: [{
                    type: "body",
                    parameters: [
                        { type: "text", text: "Andrew" },
                        { type: "text", text: "Test Room" },
                        { type: "text", text: "9179960232" }
                    ]
                }]
            }
        })
    });
    
    const waData = await waResponse.json();
    console.log("META DIAGNOSTIC PAYLOAD:", JSON.stringify(waData, null, 2));
}

runUtilityTest().catch(console.error);
