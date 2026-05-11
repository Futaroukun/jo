// ── Menu Plugin ─────────────────────────────────────────────────
// Menu utama dengan thumbnail, navigasi inline keyboard,
// dan teks yang bersih tanpa emoji berlebihan.

const os   = require('os')
const path = require('path')
const fs   = require('fs')

// ── Helpers ─────────────────────────────────────────────────────

const kb = (rows) => ({ inline_keyboard: rows })

function getUptime() {
  const t  = process.uptime()
  const hh = String(Math.floor(t / 3600)).padStart(2, '0')
  const mm = String(Math.floor((t % 3600) / 60)).padStart(2, '0')
  const ss = String(Math.floor(t % 60)).padStart(2, '0')
  return `${hh}:${mm}:${ss}`
}

function getRam() {
  const used  = (process.memoryUsage().rss / 1024 / 1024).toFixed(1)
  const total = (os.totalmem() / 1024 / 1024).toFixed(0)
  return `${used} / ${total} MB`
}

function row(...items) {
  return items.map(([text, data]) => ({ text, callback_data: data }))
}

// ── Layers (Halaman Menu) ────────────────────────────────────────

const layers = {

  main(totalCmd) {
    return {
      caption: [
        `*JOY BOT*`,
        ``,
        `\`Status    \` Online`,
        `\`Uptime    \` ${getUptime()}`,
        `\`RAM       \` ${getRam()}`,
        `\`Node.js   \` ${process.version}`,
        `\`Commands  \` ${totalCmd} loaded`,
        ``,
        `Pilih kategori di bawah ini.`,
      ].join('\n'),
      keyboard: kb([
        row(['Downloader', 'menu:downloader'], ['Tools', 'menu:tools']),
        row(['Random',     'menu:random'],     ['System', 'menu:system']),
        row(['Profile',    'menu:profile']),
      ]),
    }
  },

  downloader: {
    caption: [
      `*DOWNLOADER*`,
      ``,
      `Unduh konten dari berbagai platform.`,
      ``,
      `\`/play  <judul / URL>\``,
      `Unduh audio dari YouTube.`,
      ``,
      `\`/tiktok  <url>\``,
      `Unduh video TikTok tanpa watermark.`,
    ].join('\n'),
    keyboard: kb([
      row(['Cara Pakai Play',   'help:play'],
          ['Cara Pakai TikTok', 'help:tiktok']),
      row(['Kembali', 'menu:main']),
    ]),
  },

  tools: {
    caption: [
      `*TOOLS*`,
      ``,
      `Alat utilitas yang tersedia.`,
      ``,
      `\`/sticker\`  (balas gambar)`,
      `Konversi gambar menjadi sticker Telegram.`,
      ``,
      `\`/ai  <pertanyaan>\``,
      `Tanya jawab dengan kecerdasan buatan.`,
    ].join('\n'),
    keyboard: kb([
      row(['Kembali', 'menu:main']),
    ]),
  },

  random: {
    caption: [
      `*RANDOM*`,
      ``,
      `Dapatkan gambar secara acak.`,
      `Klik tombol di bawah atau gunakan command.`,
      ``,
      `\`/waifu\`        Gambar waifu acak`,
      `\`/bluearchive\`  Gambar anime acak`,
    ].join('\n'),
    keyboard: kb([
      row(['Waifu', 'run:waifu'], ['Blue Archive', 'run:ba']),
      row(['Kembali', 'menu:main']),
    ]),
  },

  system: {
    caption: [
      `*SYSTEM*`,
      ``,
      `Panel kontrol bot.`,
      `Hanya dapat diakses oleh Owner.`,
      ``,
      `Terminal    — Jalankan shell command`,
      `NPM         — Kelola package`,
      `Restart     — Restart proses bot`,
      `Git Pull    — Ambil update dari GitHub`,
    ].join('\n'),
    keyboard: kb([
      row(['Terminal',    'sys:terminal'],
          ['NPM Manager', 'sys:npm']),
      row(['Restart Bot', 'sys:restart'],
          ['Git Pull',    'sys:gitpull']),
      row(['Kembali', 'menu:main']),
    ]),
  },

  npm: {
    caption: [
      `*NPM MANAGER*`,
      ``,
      `Jalankan perintah npm dari Telegram.`,
      `Output muncul setelah proses selesai.`,
      ``,
      `Catatan: npm install dan update`,
      `dapat memakan waktu beberapa menit.`,
    ].join('\n'),
    keyboard: kb([
      row(['npm install',  'npm:install'],
          ['npm update',   'npm:update']),
      row(['npm outdated', 'npm:outdated'],
          ['npm audit fix','npm:audit']),
      row(['Kembali', 'menu:system']),
    ]),
  },

  terminal: {
    caption: [
      `*TERMINAL*`,
      ``,
      `Jalankan perintah shell langsung dari Telegram.`,
      ``,
      `Format:`,
      `\`/exec <perintah>\``,
      ``,
      `Contoh:`,
      `\`/exec ls -la\``,
      `\`/exec pm2 status\``,
      `\`/exec cat package.json\``,
      ``,
      `Hanya Owner yang dapat menggunakan fitur ini.`,
    ].join('\n'),
    keyboard: kb([
      row(['Kembali', 'menu:system']),
    ]),
  },

  help_play: {
    caption: [
      `*CARA PAKAI — PLAY*`,
      ``,
      `Format:`,
      `\`/play <judul lagu atau URL YouTube>\``,
      ``,
      `Contoh:`,
      `\`/play Raisa Jatuh Hati\``,
      `\`/play https://youtu.be/xxxxx\``,
      ``,
      `Bot akan mencari lagu dan mengirim file audio.`,
    ].join('\n'),
    keyboard: kb([
      row(['Kembali', 'menu:downloader']),
    ]),
  },

  help_tiktok: {
    caption: [
      `*CARA PAKAI — TIKTOK*`,
      ``,
      `Format:`,
      `\`/tiktok <url TikTok>\``,
      ``,
      `Contoh:`,
      `\`/tiktok https://vt.tiktok.com/xxxx\``,
      ``,
      `Bot akan mengirim video tanpa watermark.`,
    ].join('\n'),
    keyboard: kb([
      row(['Kembali', 'menu:downloader']),
    ]),
  },

  ownerOnly(backAction) {
    return {
      caption: [
        `*Akses Ditolak*`,
        ``,
        `Menu ini hanya dapat diakses oleh Owner.`,
      ].join('\n'),
      keyboard: kb([
        row(['Kembali', backAction]),
      ]),
    }
  },
}

// ── Edit Helper ──────────────────────────────────────────────────
// Mengedit caption gambar (karena menu dibuka dengan replyWithPhoto).

async function editMenu(ctx, layer) {
  await ctx.editMessageCaption(layer.caption, {
    parse_mode  : 'Markdown',
    reply_markup: layer.keyboard,
  })
}

// ── Profile Layer (dinamis) ──────────────────────────────────────

function buildProfile(ctx, isOwner) {
  const u = ctx.from
  return {
    caption: [
      `*PROFILE*`,
      ``,
      `\`Nama      \` ${u.first_name}${u.last_name ? ' ' + u.last_name : ''}`,
      `\`ID        \` ${u.id}`,
      `\`Username  \` ${u.username ? '@' + u.username : '—'}`,
      `\`Status    \` ${isOwner ? 'Owner' : 'User'}`,
    ].join('\n'),
    keyboard: kb([
      row(['Kembali', 'menu:main']),
    ]),
  }
}

// ── Plugin Export ────────────────────────────────────────────────

module.exports = {
  command : 'menu',
  aliases : ['start', 'help'],

  run: async (ctx, { plugins, config }) => {
    const totalCmd = new Set(plugins.keys()).size
    const layer    = layers.main(totalCmd)
    const imgPath  = path.resolve(__dirname, '..', '..', config.menuImage)
    const hasImg   = fs.existsSync(imgPath)

    if (hasImg) {
      await ctx.replyWithPhoto(
        { source: imgPath },
        { caption: layer.caption, parse_mode: 'Markdown', reply_markup: layer.keyboard }
      )
    } else {
      // Fallback: kirim teks jika gambar tidak ada
      await ctx.replyWithMarkdown(layer.caption, { reply_markup: layer.keyboard })
    }
  },

  actions: {

    'menu:main': async (ctx, { plugins }) => {
      const totalCmd = new Set(plugins.keys()).size
      await editMenu(ctx, layers.main(totalCmd))
    },

    'menu:downloader': async (ctx) => editMenu(ctx, layers.downloader),
    'menu:tools'     : async (ctx) => editMenu(ctx, layers.tools),
    'menu:random'    : async (ctx) => editMenu(ctx, layers.random),

    'menu:system': async (ctx, { isOwner }) => {
      if (!isOwner) return editMenu(ctx, layers.ownerOnly('menu:main'))
      await editMenu(ctx, layers.system)
    },

    'menu:profile': async (ctx, { isOwner }) => {
      await editMenu(ctx, buildProfile(ctx, isOwner))
    },

    'sys:terminal': async (ctx, { isOwner }) => {
      if (!isOwner) return editMenu(ctx, layers.ownerOnly('menu:system'))
      await editMenu(ctx, layers.terminal)
    },

    'sys:npm': async (ctx, { isOwner }) => {
      if (!isOwner) return editMenu(ctx, layers.ownerOnly('menu:system'))
      await editMenu(ctx, layers.npm)
    },

    'sys:restart': async (ctx, { isOwner }) => {
      if (!isOwner) return editMenu(ctx, layers.ownerOnly('menu:system'))
      await ctx.editMessageCaption('Bot akan restart dalam 2 detik...', {
        parse_mode: 'Markdown',
      })
      setTimeout(() => process.exit(0), 2000)
    },

    'sys:gitpull': async (ctx, { isOwner }) => {
      if (!isOwner) return editMenu(ctx, layers.ownerOnly('menu:system'))
      const { exec } = require('child_process')
      await ctx.editMessageCaption('Mengambil pembaruan dari GitHub...', {
        parse_mode: 'Markdown',
      })
      exec('git pull', async (err, stdout) => {
        const result = err
          ? `Gagal:\n\`${err.message}\``
          : `\`${stdout.trim() || 'Already up to date.'}\``
        await ctx.editMessageCaption(`*Git Pull*\n\n${result}`, {
          parse_mode  : 'Markdown',
          reply_markup: kb([row(['Kembali', 'menu:system'])]),
        })
      })
    },

    'help:play'  : async (ctx) => editMenu(ctx, layers.help_play),
    'help:tiktok': async (ctx) => editMenu(ctx, layers.help_tiktok),

    // ── NPM Actions ───────────────────────────────────────────────

    ...['install', 'update', 'outdated', 'audit fix'].reduce((acc, cmd) => {
      const key = `npm:${cmd.replace(' ', '')}`
      acc[key] = async (ctx, { isOwner }) => {
        if (!isOwner) return editMenu(ctx, layers.ownerOnly('sys:npm'))
        await ctx.editMessageCaption(`Menjalankan \`npm ${cmd}\`...`, {
          parse_mode: 'Markdown',
        })
        const { exec } = require('child_process')
        exec(`npm ${cmd}`, { cwd: process.cwd() }, async (err, stdout, stderr) => {
          const out = (stdout + stderr).trim().slice(0, 3000)
          await ctx.editMessageCaption(
            `*npm ${cmd}*\n\n\`\`\`\n${out || 'Selesai.'}\n\`\`\``,
            {
              parse_mode  : 'Markdown',
              reply_markup: kb([row(['Kembali', 'sys:npm'])]),
            }
          )
        })
      }
      return acc
    }, {}),

    // ── Random Shortcuts ──────────────────────────────────────────

    'run:waifu': async (ctx) => {
      const axios = require('axios')
      const res   = await axios.get('https://api.waifu.pics/sfw/waifu')
      await ctx.replyWithPhoto(res.data.url, {
        caption: 'Waifu acak.',
      })
    },

    'run:ba': async (ctx) => {
      const axios = require('axios')
      const res   = await axios.get('https://api.waifu.pics/sfw/shinobu')
      await ctx.replyWithPhoto(res.data.url, {
        caption: 'Gambar anime acak.',
      })
    },
  },
}
