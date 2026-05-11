// ── Handler ─────────────────────────────────────────────────────
// Menangani pesan teks dan callback query dari inline keyboard.

const config = require('../config')
const logger = require('./logger')
const { getPlugins, getPlugin } = require('./loader')

// ── Message Handler (Text Commands) ─────────────────────────────

async function handleMessage(ctx) {
  try {
    const text = ctx.message?.text
    if (!text) return

    const prefix = config.prefix.find(p => text.startsWith(p))
    if (!prefix) return

    const parts = text.slice(prefix.length).trim().split(/\s+/)
    const cmd   = parts.shift()?.toLowerCase()
    if (!cmd) return

    const plugin = getPlugin(cmd)
    if (!plugin) return

    const isOwner = String(config.owner) === String(ctx.from.id)
    logger.command(cmd, ctx.from.first_name, isOwner)

    const args = parts
    await plugin.run(ctx, { args, config, plugins: getPlugins(), isOwner })

  } catch (err) {
    logger.error(`handleMessage: ${err.message}`)
    ctx.reply('Terjadi kesalahan. Silakan coba lagi.').catch(() => {})
  }
}

// ── Callback Handler (Inline Keyboard) ──────────────────────────

async function handleCallback(ctx) {
  try {
    await ctx.answerCbQuery().catch(() => {})

    const data = ctx.callbackQuery?.data
    if (!data) return

    const isOwner  = String(config.owner) === String(ctx.from.id)
    const plugins  = getPlugins()

    // Iterasi semua plugin, cari yang punya action yang cocok
    for (const [, plugin] of plugins) {
      if (plugin.actions && typeof plugin.actions[data] === 'function') {
        await plugin.actions[data](ctx, { config, plugins, isOwner })
        return
      }
    }

    logger.warn(`No action found for callback: ${data}`)

  } catch (err) {
    logger.error(`handleCallback: ${err.message}`)
  }
}

module.exports = { handleMessage, handleCallback }
