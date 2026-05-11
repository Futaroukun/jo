// ── TikTok Plugin ────────────────────────────────────────────────
// Download video TikTok tanpa watermark.

const axios = require('axios')

module.exports = {
  command : 'tiktok',
  aliases : ['tt', 'ttdl'],

  run: async (ctx, { args }) => {
    if (!args[0]) {
      return ctx.reply(
        'Format: /tiktok <url TikTok>\n\nContoh: /tiktok https://vt.tiktok.com/xxxx'
      )
    }

    const url = args[0]

    // Validasi URL sederhana
    if (!url.includes('tiktok.com')) {
      return ctx.reply('URL tidak valid. Pastikan menggunakan link TikTok yang benar.')
    }

    const msg = await ctx.reply('Mengambil video...')

    try {
      const res  = await axios.get(`https://api.agatz.xyz/api/tiktok?url=${encodeURIComponent(url)}`)
      const data = res.data

      if (data.status !== 200 || !data.data) {
        return ctx.telegram.editMessageText(
          ctx.chat.id, msg.message_id, null,
          'Gagal mengambil video. Pastikan URL valid dan coba lagi.'
        )
      }

      const info     = data.data
      const videoUrl = info.data?.[0]?.url
      const title    = info.title || 'TikTok Video'

      if (!videoUrl) {
        return ctx.telegram.editMessageText(
          ctx.chat.id, msg.message_id, null,
          'Video tidak tersedia atau sudah dihapus.'
        )
      }

      await ctx.telegram.deleteMessage(ctx.chat.id, msg.message_id).catch(() => {})

      await ctx.replyWithVideo(
        { url: videoUrl },
        {
          caption    : title,
          parse_mode : 'Markdown',
          reply_markup: {
            inline_keyboard: [[
              { text: 'Link Asli', url }
            ]]
          }
        }
      )

    } catch (err) {
      ctx.telegram.editMessageText(
        ctx.chat.id, msg.message_id, null,
        'Layanan tidak tersedia. Coba lagi beberapa saat.'
      )
    }
  },
}
