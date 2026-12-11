/** Báo về Telegram nhóm bán hàng. Không cấu hình thì bỏ qua; lỗi gửi không làm hỏng đơn. */
export async function notifyTelegram(text: string): Promise<void> {
  const { telegramBot, telegramChat } = useRuntimeConfig()
  const bot = telegramBot || process.env.NOTIFY_TELEGRAM_BOT
  const chat = telegramChat || process.env.NOTIFY_TELEGRAM_CHAT
  if (!bot || !chat) return
  try {
    await $fetch(`https://api.telegram.org/bot${bot}/sendMessage`, { method: 'POST', body: { chat_id: chat, text }, timeout: 5000 })
  } catch (error: unknown) {
    console.error('[notify] Telegram lỗi:', error instanceof Error ? error.message : error)
  }
}
