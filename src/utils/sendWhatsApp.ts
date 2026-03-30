export async function sendWhatsAppMessage(toPhone: string, templateName: string, templateArgs: string[] = []) {
    const token = process.env.WHATSAPP_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_ID;

    if (!token || !phoneId) {
        console.error("Missing WhatsApp credentials");
        return { error: 'Missing Credentials' };
    }

    // WhatsApp requires numbers to have country code but NO '+' sign
    const cleanPhone = toPhone.replace('+', '').replace(/\D/g, '');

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
