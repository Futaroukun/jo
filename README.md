# JOY BOT v2

Telegram bot modular berbasis Telegraf.js dengan sistem hot-reload dan struktur kode yang terorganisir.

---

## Struktur Proyek

```
joy-bot/
├── index.js              Entry point utama
├── config.js             Konfigurasi token, prefix, owner
├── package.json
│
├── core/
│   ├── logger.js         Semua tampilan terminal (warna, format)
│   ├── loader.js         Loader plugin (rekursif, auto-index)
│   ├── handler.js        Handler pesan teks dan callback keyboard
│   └── watcher.js        Hot-reload plugin dan file core
│
├── plugins/
│   ├── main/
│   │   ├── menu.js       Menu utama dengan thumbnail dan navigasi
│   │   ├── ping.js       Cek latensi bot
│   │   ├── info.js       Informasi user
│   │   ├── restart.js    Restart bot (Owner)
│   │   ├── update.js     Git pull (Owner)
│   │   └── exec.js       Shell terminal (Owner)
│   ├── downloader/
│   │   ├── play.js       Download audio YouTube
│   │   └── tiktok.js     Download video TikTok tanpa watermark
│   ├── random/
│   │   ├── waifu.js      Gambar waifu acak
│   │   └── ba.js         Gambar anime acak
│   └── tools/
│       └── sticker.js    Konversi gambar ke sticker
│
└── assets/
    └── menu.jpg          Thumbnail menu utama
```

---

## Instalasi

```bash
# 1. Install dependency
npm install

# 2. Isi token di config.js
#    token: 'TOKEN_DARI_BOTFATHER'

# 3. Taruh gambar untuk thumbnail menu
#    assets/menu.jpg

# 4. Jalankan
npm start
```

---

## Menambah Plugin Baru

Buat file `.js` baru di folder `plugins/` mana saja, tanpa perlu restart.

```js
// plugins/tools/contoh.js
module.exports = {
  command : 'halo',
  aliases : ['hi'],           // opsional

  run: async (ctx, { args, isOwner }) => {
    await ctx.reply('Halo dunia!')
  },

  // Opsional: handler untuk inline keyboard
  actions: {
    'contoh:tombol': async (ctx) => {
      await ctx.answerCbQuery('Tombol ditekan!')
    }
  }
}
```

---

## Command Tersedia

| Command       | Fungsi                              | Akses  |
|---------------|-------------------------------------|--------|
| /menu         | Menu utama dengan navigasi          | Semua  |
| /ping         | Cek latensi bot                     | Semua  |
| /info         | Informasi profil pengguna           | Semua  |
| /play         | Download audio YouTube              | Semua  |
| /tiktok       | Download video TikTok               | Semua  |
| /sticker      | Konversi gambar ke sticker          | Semua  |
| /waifu        | Gambar waifu acak                   | Semua  |
| /bluearchive  | Gambar anime acak                   | Semua  |
| /restart      | Restart bot                         | Owner  |
| /update       | Git pull dari GitHub                | Owner  |
| /exec         | Jalankan perintah shell             | Owner  |

---

## Catatan

- Node.js minimal versi 18
- Token didapat dari @BotFather di Telegram
- Jangan bagikan `config.js` yang berisi token ke publik
- Untuk production, gunakan `pm2` agar bot tetap berjalan
