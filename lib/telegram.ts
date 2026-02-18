import { fetchWithRetry } from "@/lib/http";

export async function sendTelegramAlert(message: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    throw new Error("Missing Telegram configuration");
  }
  const response = await fetchWithRetry(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message }),
    }
  );
  if (!response.ok) {
    throw new Error(`Telegram API error: ${response.status}`);
  }
  return response.json();
}
