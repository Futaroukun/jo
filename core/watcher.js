// ── Watcher ─────────────────────────────────────────────────────
// Hot-reload untuk plugin dan file core (config, handler, loader).

const fs     = require('fs')
const path   = require('path')
const logger = require('./logger')
const loader = require('./loader')

// ── Plugin Watcher ───────────────────────────────────────────────
// Pantau folder /plugins secara rekursif.

function watchPlugins() {
  const dir = loader.getPluginDir()

  fs.watch(dir, { recursive: true }, (event, filename) => {
    if (!filename?.endsWith('.js')) return

    setTimeout(() => {
      loader.loadPlugins()
      logger.reload(filename)
    }, 300)
  })
}

// ── Core File Watcher ────────────────────────────────────────────
// Pantau config.js dan file core lainnya.

function watchCore() {
  const coreFiles = [
    'config.js',
    'core/loader.js',
    'core/handler.js',
    'core/logger.js',
  ]

  for (const relPath of coreFiles) {
    const absPath = path.resolve(__dirname, '..', relPath)

    fs.watchFile(absPath, { interval: 1000 }, () => {
      try {
        // Hapus cache modul
        delete require.cache[require.resolve(absPath)]
        logger.reload(relPath)

        // Reload plugin setelah core berubah
        loader.loadPlugins()
      } catch (err) {
        logger.error(`Watcher error (${relPath}): ${err.message}`)
      }
    })
  }
}

module.exports = { watchPlugins, watchCore }
