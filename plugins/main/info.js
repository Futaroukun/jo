// ── Info Plugin ─────────────────────────────────────────────────

module.exports = {
  command : 'info',
  aliases : ['me', 'profile'],

  run: async (ctx, { isOwner }) => {
    const u = ctx.from

    const text = [
      `*USER INFO*`,
      ``,
      `\`Nama      \` ${u.first_name}${u.last_name ? ' ' + u.last_name : ''}`,
      `\`ID        \` ${u.id}`,
      `\`Username  \` ${u.username ? '@' + u.username : '—'}`,
      `\`Status    \` ${isOwner ? 'Owner' : 'User'}`,
    ].join('\n')

    await ctx.replyWithMarkdown(text)
  },
}
