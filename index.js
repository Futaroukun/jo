/*
 ┌─────────────────────────────┐
 │         JOY BOT v2          │
 │   Modular Telegraf System   │
 └─────────────────────────────┘
*/

const { Telegraf } = require('telegraf')

const config       = require('./config')
const logger       = require('./core/logger')
const { loadPlugins } = require('./core/loader')
const { handleMessage, handleCallback } = require('./core/handler')
const { watchPlugins, watchCore }  = require('./core/watcher')

// ── Boot ────────────────────────────────────────────────────────

logger.banner()

if (!config.token) {
  logger.error('Token not found in config.js')
  process.exit(1)
}

const bot = new Telegraf(config.token)

loadPlugins()
watchPlugins()
watchCore()

// ── Listeners ───────────────────────────────────────────────────

bot.on('text',           (ctx) => handleMessage(ctx))
bot.on('callback_query', (ctx) => handleCallback(ctx))

// ── Launch ──────────────────────────────────────────────────────

bot.launch()
  .then(() => logger.success(`${config.botName} connected to Telegram`))
  .catch((err) => logger.error(err.message))

process.once('SIGINT',  () => { logger.warn('Stopping (SIGINT)');  bot.stop('SIGINT')  })
process.once('SIGTERM', () => { logger.warn('Stopping (SIGTERM)'); bot.stop('SIGTERM') })
