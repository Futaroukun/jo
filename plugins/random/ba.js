// ── Blue Archive Plugin ──────────────────────────────────────────

const axios = require('axios')

const CATEGORIES = ['shinobu', 'megumin', 'cuddle', 'hug']

module.exports = {
  command : 'bluearchive',
  aliases : ['ba'],

  run: async (ctx) => {
    try {
      const cat = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)]
      const res = await axios.get(`https://api.waifu.pics/sfw/${cat}`)

      if (!res.data?.url) return ctx.reply('Gambar tidak tersedia saat ini.')

      await ctx.replyWithPhoto(res.data.url, {
        caption: 'Gambar anime acak.',
        reply_markup: {
          inline_keyboard: [[
            { text: 'Acak lagi', callback_data: 'run:ba' }
          ]]
        }
      })
    } catch {
      ctx.reply('Gagal mengambil gambar. Coba lagi.')
    }
  },
}
