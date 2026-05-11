// ── Waifu Plugin ─────────────────────────────────────────────────

const axios = require('axios')

const CATEGORIES = ['waifu', 'neko', 'shinobu', 'megumin']

module.exports = {
  command : 'waifu',
  aliases : ['wf'],

  run: async (ctx) => {
    try {
      // Pilih kategori acak agar lebih variatif
      const cat = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)]
      const res = await axios.get(`https://api.waifu.pics/sfw/${cat}`)

      if (!res.data?.url) return ctx.reply('Gambar tidak tersedia saat ini.')

      await ctx.replyWithPhoto(res.data.url, {
        caption: `Kategori: ${cat}`,
        reply_markup: {
          inline_keyboard: [[
            { text: 'Acak lagi', callback_data: 'run:waifu' }
          ]]
        }
      })
    } catch {
      ctx.reply('Gagal mengambil gambar. Coba lagi.')
    }
  },
}
