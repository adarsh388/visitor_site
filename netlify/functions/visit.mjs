// Netlify Function: receives a visit (or form entry) and sends a Telegram alert.
// Needs two environment variables (in .env locally, and in Netlify's settings when live):
//   TELEGRAM_BOT_TOKEN  (from @BotFather)
//   TELEGRAM_CHAT_ID    (your own chat id)

export default async (req, context) => {
  if (req.method !== "POST") return new Response("Method not allowed (function is working)", { status: 405 });

  let data = {};
  try { data = await req.json(); } catch { /* ignore bad body */ }

  const clip = (v, n = 200) => String(v ?? "").slice(0, n);
  const geo = context.geo || {};
  const location = [geo.city, geo.subdivision?.name, geo.country?.name].filter(Boolean).join(", ") || "Unknown";

  const lines = [
    data.event === "Contact form" ? "📩 New contact form entry" :
    data.event === "Test button"  ? "🧪 Test alert" : "🔔 New visit on your site",
    `🕒 ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`,
    `📄 Page: ${clip(data.page)}`,
    `🔗 Came from: ${clip(data.referrer) || "Direct / typed link"}`,
    data.ref ? `🏷️ Ref tag: ${clip(data.ref, 60)}` : null,
    `📍 Location: ${location}`,
    `🌐 IP: ${context.ip || "Unknown"}`,
    `💻 Device: ${clip(data.device, 300)}`,
    `🖥️ Screen: ${clip(data.screen, 20)} | Lang: ${clip(data.lang, 20)}`,
  ];

  if (data.event === "Contact form") {
    lines.push("", `👤 Name: ${clip(data.name, 100)}`, `✉️ Email: ${clip(data.email, 120)}`, `💬 Message: ${clip(data.message, 1000)}`);
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return new Response("Not configured: TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID missing", { status: 500 });
  }

  const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: lines.filter(l => l !== null).join("\n") }),
  });

  if (!tg.ok) {
    const err = await tg.text();
    console.log("Telegram error:", err);
    return new Response("Telegram error: " + err, { status: 502 });
  }

  return new Response("ok");
};

export const config = { path: "/api/visit" };
