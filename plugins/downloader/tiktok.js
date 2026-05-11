/*
- @Author: Rafli
- @Feature: TikTok Downloader
- @Description: Download video, slide foto, dan audio tanpa watermark dengan 2 scraper.
- Adapted for Telegraf by Gemini CLI.
*/

const cheerio = require('cheerio')
const axios = require('axios')

async function savetik(url) {
    const body = new URLSearchParams({
        q: url,
        cursor: '0',
        page: '0',
        lang: 'id'
    }).toString()

    const res = await fetch('https://savetik.io/api/ajaxSearch', {
        method: 'POST',
        headers: {
            'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'x-requested-with': 'XMLHttpRequest',
            'user-agent': 'Mozilla/5.0',
            'origin': 'https://savetik.io',
            'referer': 'https://savetik.io/id/download-tiktok-photos',
            'accept': '*/*'
        },
        body
    })

    const json = await res.json()
    const html = typeof json.data === 'string' ? json.data : ''
    if (!html) throw new Error('Gagal mengambil data dari SaveTik.')

    const $ = cheerio.load(html)

    const mp4 =
        $('a:contains("Unduh MP4 [1]")').attr('href') ||
        $('a:contains("Unduh MP4 [2]")').attr('href') ||
        $('a:contains("Unduh MP4 HD")').attr('href') ||
        null

    const mp3 = $('a:contains("Unduh MP3")').attr('href') || null

    const images = []
    $('.photo-list ul.download-box li').each((_, el) => {
        const img = $(el).find("a[title='Unduh Gambar']").attr('href')
        if (img) images.push(img)
    })

    const caption =
        $('.content .clearfix h3').text().trim() ||
        $('.content h3').text().trim() ||
        $('h3').first().text().trim() ||
        null

    const videoId = $('#TikTokId').val() || null

    return { mp4, mp3, images, caption, videoId }
}

async function tikwm(url) {
    try {
        const res = await axios.get(`https://tikwm.com/api/?hd=1&url=${encodeURIComponent(url)}`)
        if (res.data?.code === 0) return res.data.data
        return null
    } catch {
        return null
    }
}

const formatNumber = (num) => {
    if (!num) return '0'
    if (num >= 1e9) return (num / 1e9).toFixed(1).replace(/\.0$/, '') + 'B'
    if (num >= 1e6) return (num / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'
    if (num >= 1e3) return (num / 1e3).toFixed(1).replace(/\.0$/, '') + 'K'
    return num.toString()
}

const formatDuration = (seconds) => {
    if (!seconds) return null
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return m > 0 ? `${m}m ${s}s` : `${s}s`
}

const extractTikTokUrl = (text) => {
    const patterns = [
        /https?:\/\/(www\.)?(vt|vm|www)\.tiktok\.com\/[^\s]+/gi,
        /https?:\/\/(www\.)?tiktok\.com\/@[^\/]+\/video\/\d+/gi,
        /https?:\/\/[^\s]*tiktok[^\s]*/gi
    ]
    for (const pattern of patterns) {
        const match = text.match(pattern)
        if (match) return match[0]
    }
    return null
}

module.exports = {
  command: 'tiktok',
  aliases: ['tt', 'ttdl'],

  run: async (ctx, { args, config }) => {
    const text = args.join(' ')
    const usedPrefix = config.prefix[0]
    const command = 'tiktok'

    if (!text) {
        return ctx.reply(
            `*TIKTOK DOWNLOADER*\n\n` +
            `Download video & slideshow TikTok tanpa watermark.\n\n` +
            `*Cara Pakai:* \`${usedPrefix}${command} <url>\`\n\n` +
            `*Contoh:*\n` +
            `\`${usedPrefix}${command} https://vt.tiktok.com/xxx\`\n` +
            `\`${usedPrefix}${command} https://www.tiktok.com/@user/video/123\`\n\n` +
            `_Support: Video HD, Slide, dan Audio_`,
            { parse_mode: 'Markdown' }
        )
    }

    const tiktokUrl = extractTikTokUrl(text)
    if (!tiktokUrl) {
        return ctx.reply('Link tidak valid. Pastikan link berasal dari TikTok.')
    }

    const msg = await ctx.reply('_Memproses, tunggu sebentar..._', { parse_mode: 'Markdown' })

    try {
        const [savetikResult, tikwmData] = await Promise.all([
            savetik(tiktokUrl),
            tikwm(tiktokUrl)
        ])

        const { mp4, mp3, images, caption: savetikCaption, videoId } = savetikResult

        if (!mp4 && images.length === 0) {
            await ctx.telegram.deleteMessage(ctx.chat.id, msg.message_id).catch(() => {})
            return ctx.reply('Tidak ada media yang ditemukan. Coba cek link atau coba lagi nanti.')
        }

        const title    = tikwmData?.title || savetikCaption || null
        const author   = tikwmData?.author
                            ? `${tikwmData.author.nickname} (@${tikwmData.author.unique_id})`
                            : null
        const region   = tikwmData?.region || null
        const duration = tikwmData?.duration ? formatDuration(tikwmData.duration) : null
        const stats    = tikwmData ? {
            views:    formatNumber(tikwmData.play_count),
            likes:    formatNumber(tikwmData.digg_count),
            comments: formatNumber(tikwmData.comment_count),
            shares:   formatNumber(tikwmData.share_count),
        } : null

        if (!mp4 && images.length > 0) {
            let captionText =
                `*TIKTOK SLIDESHOW*\n` +
                (title  ? `\n*Caption:* ${title}\n`  : '') +
                (author ? `*Creator:* ${author}\n`   : '') +
                (region ? `*Region:* ${region}\n`   : '') +
                `\n*Total foto:* ${images.length}` +
                (videoId ? `\n*ID:* ${videoId}` : '')

            if (stats) {
                captionText +=
                    `\n\n*Stats:*\n` +
                    `- Views: ${stats.views}\n` +
                    `- Likes: ${stats.likes}\n` +
                    `- Shares: ${stats.shares}`
            }

            captionText += `\n\n> Media: SaveTik | Info: TikWM`

            const mediaGroup = images.map((img, i) => ({
                type: 'photo',
                media: { url: img },
                caption: i === 0 ? captionText : '',
                parse_mode: 'Markdown'
            }))

            await ctx.telegram.deleteMessage(ctx.chat.id, msg.message_id).catch(() => {})
            await ctx.replyWithMediaGroup(mediaGroup)

            if (mp3) {
                await ctx.replyWithAudio({ url: mp3 })
            }

        } else if (mp4) {
            let captionText =
                `*TIKTOK DOWNLOADER*\n` +
                (title    ? `\n*Caption:* ${title}\n`    : '') +
                (author   ? `*Creator:* ${author}\n`     : '') +
                (region   ? `*Region:* ${region}\n`     : '') +
                (duration ? `*Durasi:* ${duration}\n`   : '')

            if (stats) {
                captionText +=
                    `\n*Stats:*\n` +
                    `- Views: ${stats.views}\n` +
                    `- Likes: ${stats.likes}\n` +
                    `- Comments: ${stats.comments}\n` +
                    `- Shares: ${stats.shares}`
            }

            captionText +=
                (videoId ? `\n\n*ID:* ${videoId}` : '') +
                `\n\n> Media: SaveTik | Info: TikWM`

            await ctx.telegram.deleteMessage(ctx.chat.id, msg.message_id).catch(() => {})
            await ctx.replyWithVideo({ url: mp4 }, {
                caption: captionText,
                parse_mode: 'Markdown'
            })

            if (mp3) {
                await ctx.replyWithAudio({ url: mp3 })
            }
        }

    } catch (error) {
        console.error('TikTok Download Error:', error)
        await ctx.telegram.deleteMessage(ctx.chat.id, msg.message_id).catch(() => {})
        return ctx.reply(
            `*Gagal mengunduh.*\n\n` +
            `${error.message}\n\n` +
            `Coba cek link atau coba lagi nanti.`,
            { parse_mode: 'Markdown' }
        )
    }
  }
}
