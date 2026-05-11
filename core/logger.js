// ── Terminal Logger ─────────────────────────────────────────────
// Semua logika tampilan terminal dipusatkan di sini.

const A = {
  reset  : '\x1b[0m',
  bold   : '\x1b[1m',
  dim    : '\x1b[2m',
  gray   : '\x1b[90m',
  white  : '\x1b[37m',
  green  : '\x1b[32m',
  yellow : '\x1b[33m',
  red    : '\x1b[31m',
  cyan   : '\x1b[96m',
  blue   : '\x1b[94m',
}

const tag = (label, color) =>
  `${color}${A.bold} ${label.padEnd(5)} ${A.reset}`

const ts = () => {
  const d = new Date()
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const ss = String(d.getSeconds()).padStart(2, '0')
  return `${A.gray}${hh}:${mm}:${ss}${A.reset}`
}

// ── Public API ──────────────────────────────────────────────────

module.exports = {

  banner() {
    console.clear()
    console.log(`
${A.cyan}${A.bold}  ┌───────────────────────────────────┐
  │                                   │
  │   J O Y   B O T   v 2 . 0        │
  │   Modular Telegraf Framework      │
  │                                   │
  └───────────────────────────────────┘${A.reset}
  ${A.gray}Author   ${A.reset}${A.white}Joy${A.reset}
  ${A.gray}License  ${A.reset}${A.white}MIT${A.reset}
  ${A.gray}Status   ${A.reset}${A.green}Booting...${A.reset}
`)
  },

  info(msg) {
    console.log(`  ${ts()} ${tag('INFO', A.cyan)}  ${A.gray}${msg}${A.reset}`)
  },

  success(msg) {
    console.log(`  ${ts()} ${tag('OK', A.green)}  ${A.white}${msg}${A.reset}`)
  },

  warn(msg) {
    console.log(`  ${ts()} ${tag('WARN', A.yellow)}  ${A.yellow}${msg}${A.reset}`)
  },

  error(msg) {
    console.log(`  ${ts()} ${tag('ERR', A.red)}  ${A.red}${msg}${A.reset}`)
  },

  command(cmd, user, isOwner) {
    const ownerTag = isOwner ? ` ${A.yellow}[owner]${A.reset}` : ''
    console.log(`  ${ts()} ${tag('CMD', A.blue)}  ${A.white}/${cmd.padEnd(12)}${A.reset}${A.gray} from ${A.reset}${A.white}${user}${A.reset}${ownerTag}`)
  },

  pluginLoad(count) {
    console.log(`  ${ts()} ${tag('LOAD', A.cyan)}  ${A.white}${count}${A.reset}${A.gray} plugins indexed${A.reset}`)
  },

  reload(file) {
    console.log(`  ${ts()} ${tag('HOT', A.yellow)}  ${A.gray}reloaded ${A.reset}${A.white}${file}${A.reset}`)
  },

  pluginError(file, msg) {
    console.log(`  ${ts()} ${tag('ERR', A.red)}  ${A.red}${file}${A.reset}${A.gray} — ${msg}${A.reset}`)
  },

  separator() {
    console.log(`  ${A.gray}${'─'.repeat(42)}${A.reset}`)
  }
}
