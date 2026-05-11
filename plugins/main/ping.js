// ── Ping Plugin ─────────────────────────────────────────────────

module.exports = {
  command: 'ping',

  run: async (ctx) => {
    const start = Date.now()
    const msg   = await ctx.reply('Mengukur latensi...')
    const ms    = Date.now() - start

    await ctx.telegram.editMessageText(
      ctx.chat.id,
      msg.message_id,
      null,
      `Pong  —  ${ms} ms`
    )
  },
}
