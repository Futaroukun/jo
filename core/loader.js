// ── Plugin Loader ───────────────────────────────────────────────
// Memuat semua plugin dari folder /plugins secara rekursif.

const fs     = require('fs')
const path   = require('path')
const logger = require('./logger')

const plugins   = new Map()
const pluginDir = path.join(__dirname, '..', 'plugins')

// ── Core ────────────────────────────────────────────────────────

function loadPlugins() {
  plugins.clear()
  readDir(pluginDir)
  logger.pluginLoad(plugins.size)
}

function readDir(dir) {
  if (!fs.existsSync(dir)) return

  for (const file of fs.readdirSync(dir)) {
    const fullPath = path.join(dir, file)

    if (fs.statSync(fullPath).isDirectory()) {
      readDir(fullPath)
      continue
    }

    if (!file.endsWith('.js')) continue

    try {
      delete require.cache[require.resolve(fullPath)]
      const plugin = require(fullPath)

      if (!plugin.command || typeof plugin.run !== 'function') continue

      plugins.set(plugin.command, plugin)

      if (Array.isArray(plugin.aliases)) {
        plugin.aliases.forEach(alias => plugins.set(alias, plugin))
      }
    } catch (err) {
      logger.pluginError(file, err.message)
    }
  }
}

// ── Exports ─────────────────────────────────────────────────────

module.exports = {
  loadPlugins,
  getPlugins  : ()  => plugins,
  getPluginDir: ()  => pluginDir,
  getPlugin   : (cmd) => plugins.get(cmd),
}
