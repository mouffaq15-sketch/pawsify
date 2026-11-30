// إرسال رسالة ترحيب تلقائية عبر WhatsApp Business Cloud API.
// يتطلب: WHATSAPP_TOKEN و WHATSAPP_PHONE_NUMBER_ID و WHATSAPP_TEMPLATE_NAME.
// الرسائل التي يبدؤها المتجر يجب أن تكون عبر قالب (Template) معتمد من Meta.

export type WelcomeStatus = "sent" | "failed" | "skipped";

export async function sendWelcomeMessage(phone: string): Promise<WelcomeStatus> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const template = process.env.WHATSAPP_TEMPLATE_NAME;
  if (!token || !phoneId || !template) return "skipped";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: phone,
        type: "template",
        template: { name: template, language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "ar" } },
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      console.error("[whatsapp] send failed", res.status, await res.text().catch(() => ""));
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error("[whatsapp] send error", err);
    return "failed";
  } finally {
    clearTimeout(timer);
  }
}
