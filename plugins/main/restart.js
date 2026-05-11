// ── Restart Plugin ───────────────────────────────────────────────

module.exports = {
  command: 'restart',

  run: async (ctx, { isOwner }) => {
    if (!isOwner) return ctx.reply('Perintah ini hanya untuk Owner.')

    await ctx.reply('Bot akan restart dalam 2 detik...')
    setTimeout(() => process.exit(0), 2000)
  },
}
