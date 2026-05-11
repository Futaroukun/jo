// ── Sticker Plugin ───────────────────────────────────────────────
// Konversi gambar menjadi sticker Telegram menggunakan sharp.

const axios = require('axios')
const sharp = require('sharp')
const fs    = require('fs')
const path  = require('path')
const os    = require('os')

module.exports = {
  command : 'sticker',
  aliases : ['s', 'stiker'],

  run: async (ctx) => {
    const msg   = ctx.message
    const reply = msg.reply_to_message

    // Ambil file ID dari foto
    let fileId = null
    if (reply?.photo) {
      fileId = reply.photo.at(-1).file_id
    } else if (msg.photo) {
      fileId = msg.photo.at(-1).file_id
    }

    if (!fileId) {
      return ctx.reply(
        'Kirim gambar dengan caption /sticker, atau balas gambar dengan /sticker.'
      )
    }

    const loading = await ctx.reply('Membuat sticker...')

    try {
      const fileLink = await ctx.telegram.getFileLink(fileId)
      const response = await axios.get(fileLink.href, { responseType: 'arraybuffer' })

      const tmpPath = path.join(os.tmpdir(), `sticker_${Date.now()}.webp`)

      await sharp(response.data)
        .resize(512, 512, {
          fit        : 'contain',
          background : { r: 0, g: 0, b: 0, alpha: 0 }
        })
        .webp({ quality: 90 })
        .toFile(tmpPath)

      await ctx.telegram.deleteMessage(ctx.chat.id, loading.message_id).catch(() => {})
      await ctx.replyWithSticker({ source: tmpPath })

      // Hapus file sementara
      fs.unlink(tmpPath, () => {})

    } catch (err) {
      ctx.telegram.editMessageText(
        ctx.chat.id, loading.message_id, null,
        'Gagal membuat sticker. Pastikan sharp sudah terinstall dengan benar.'
      )
    }
  },
}
