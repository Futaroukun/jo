// ── Play Plugin ─────────────────────────────────────────────────
// Download audio dari YouTube berdasarkan judul atau URL.

const axios = require('axios')

const BASE = 'https://api.agatz.xyz/api'

module.exports = {
  command : 'play',
  aliases : ['ytmp3'],

  run: async (ctx, { args }) => {
    if (!args.length) {
      return ctx.reply(
        'Format: /play <judul lagu atau URL YouTube>\n\nContoh: /play Raisa Jatuh Hati'
      )
    }

    const query = args.join(' ')
    const msg   = await ctx.reply(`Mencari: ${query}`)

    try {
      // Coba langsung download jika URL diberikan
      let audioUrl = null
      let title    = query

      const direct = await axios.get(`${BASE}/ytmp3?url=${encodeURIComponent(query)}`).catch(() => null)

      if (direct?.data?.status === 200 && direct.data.data?.url) {
        audioUrl = direct.data.data.url
        title    = direct.data.data.title || query
      } else {
        // Fallback: search dulu, lalu download
        const search = await axios.get(`${BASE}/yts?q=${encodeURIComponent(query)}`)
        const video  = search.data?.data?.[0]

        if (!video) {
          return ctx.telegram.editMessageText(
            ctx.chat.id, msg.message_id, null,
            'Lagu tidak ditemukan. Coba gunakan kata kunci yang lebih spesifik.'
          )
        }

        const dl = await axios.get(`${BASE}/ytmp3?url=${encodeURIComponent(video.url)}`)
        if (dl.data?.status !== 200 || !dl.data?.data?.url) {
          return ctx.telegram.editMessageText(
            ctx.chat.id, msg.message_id, null,
            'Gagal mengunduh audio. Coba lagi beberapa saat.'
          )
        }

        audioUrl = dl.data.data.url
        title    = video.title || query

        // Kirim thumbnail terlebih dahulu
        if (video.image) {
          await ctx.replyWithPhoto(video.image, {
            caption: `${title}\n${video.author?.name || ''}`,
          })
        }
      }

      await ctx.telegram.deleteMessage(ctx.chat.id, msg.message_id).catch(() => {})
      await ctx.replyWithAudio({ url: audioUrl }, { title })

    } catch (err) {
      ctx.telegram.editMessageText(
        ctx.chat.id, msg.message_id, null,
        'Layanan download sedang tidak tersedia. Coba lagi beberapa saat.'
      )
    }
  },
}
