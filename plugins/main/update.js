// ── Update Plugin ────────────────────────────────────────────────

const { exec } = require('child_process')

module.exports = {
  command : 'update',
  aliases : ['pull'],

  run: async (ctx, { isOwner }) => {
    if (!isOwner) return ctx.reply('Perintah ini hanya untuk Owner.')

    const msg = await ctx.reply('Mengambil pembaruan dari GitHub...')

    exec('git pull', (err, stdout, stderr) => {
      if (err) {
        return ctx.telegram.editMessageText(
          ctx.chat.id, msg.message_id, null,
          `Gagal melakukan git pull:\n\n${err.message}`
        )
      }

      const output = stdout.trim() || stderr.trim() || 'Already up to date.'
      const result = output.includes('Already up to date')
        ? 'Bot sudah menggunakan versi terbaru.'
        : `Berhasil diperbarui.\n\n${output}\n\nGunakan /restart untuk menerapkan perubahan.`

      ctx.telegram.editMessageText(
        ctx.chat.id, msg.message_id, null, result
      )
    })
  },
}
