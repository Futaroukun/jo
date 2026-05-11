// ── Exec Plugin ─────────────────────────────────────────────────
// Menjalankan perintah shell langsung dari Telegram (Owner only).

const { exec } = require('child_process')

module.exports = {
  command : 'exec',
  aliases : ['terminal', 'shell'],

  run: async (ctx, { args, isOwner }) => {
    if (!isOwner) return ctx.reply('Perintah ini hanya untuk Owner.')
    if (!args.length) return ctx.reply('Contoh: /exec ls -la')

    const command = args.join(' ')
    const msg     = await ctx.reply(`Menjalankan: ${command}`)

    exec(command, { cwd: process.cwd(), timeout: 30000 }, async (err, stdout, stderr) => {
      const output = (stdout + stderr).trim().slice(0, 4000) || '(Tidak ada output)'
      const text   = err
        ? `Error:\n\`\`\`\n${err.message}\n\`\`\``
        : `\`$ ${command}\`\n\n\`\`\`\n${output}\n\`\`\``

      await ctx.telegram.editMessageText(
        ctx.chat.id, msg.message_id, null,
        text,
        { parse_mode: 'Markdown' }
      )
    })
  },
}
