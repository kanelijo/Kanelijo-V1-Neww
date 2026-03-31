export async function sendWhatsAppMessage(toPhone: string, templateName: string, templateArgs: string[] = []) {
    const token = process.env.WHATSAPP_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_ID;

    // --- WHATSAPP KILL SWITCH ---
    // Instantly abort to absolutely guarantee ₹0.00 charges to the user's MasterCard
    console.log(`🚨 WHATSAPP KILL SWITCH ACTIVE: Deliberately aborting message to ${toPhone} to prevent Facebook API fees.`);
    return { data: null, disabled: true };
    // ----------------------------

    if (!token || !phoneId) {
        console.error("Missing WhatsApp credentials");
        return { error: 'Missing Credentials' };
    }

    // WhatsApp requires numbers to have country code but NO '+' sign
    let cleanPhone = toPhone.replace('+', '').replace(/\D/g, '');

    // If the database stores a pure 10-digit Indian number, explicitly prepend '91' for Meta API
    if (cleanPhone.length === 10) {
        cleanPhone = '91' + cleanPhone;
    }

    // Auto-map string arguments to Meta's strict component JSON format
    const components = templateArgs.length > 0 ? [
        {
            type: "body",
            parameters: templateArgs.map(arg => ({ type: "text", text: String(arg) }))
        }
    ] : [];

    try {
        console.log(`\n\n🟢 [WHATSAPP STARTED] Attempting to send template '${templateName}' to ${cleanPhone}`);
        
        const response = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                messaging_product: "whatsapp",
                to: cleanPhone,
                type: "template",
                template: {
                    name: templateName,
                    language: {
                        code: "en" // Strictly matching Meta 'English' template language
                    },
                    ...(components.length > 0 && { components })
                }
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('🚨 [WHATSAPP FAILED] API Error:', data);
            return { error: data };
        }

        console.log(`✅ [WHATSAPP SUCCESS] Delivered to ${cleanPhone}. Message ID:`, data.messages?.[0]?.id);
        return { data };
    } catch (e) {
        console.error("Unexpected WhatsApp Fetch Error:", e);
        return { error: e };
    }
}
