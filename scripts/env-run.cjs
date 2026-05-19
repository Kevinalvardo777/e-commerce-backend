const { existsSync, readFileSync } = require('node:fs')
const { delimiter, join } = require('node:path')
const { spawnSync } = require('node:child_process')

const [, , envFile, command, ...args] = process.argv

if (!envFile || !command) {
  console.error('Usage: node scripts/env-run.cjs <env-file> <command> [...args]')
  process.exit(1)
}

if (!existsSync(envFile)) {
  console.error(`Environment file not found: ${envFile}`)
  process.exit(1)
}

const env = { ...process.env }
const content = readFileSync(envFile, 'utf8')

for (const line of content.split(/\r?\n/)) {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#')) continue
  const separatorIndex = trimmed.indexOf('=')
  if (separatorIndex === -1) continue

  const key = trimmed.slice(0, separatorIndex).trim()
  const rawValue = trimmed.slice(separatorIndex + 1).trim()
  env[key] = rawValue.replace(/^['"]|['"]$/g, '')
}

const pathKey = Object.keys(env).find((key) => key.toLowerCase() === 'path') || 'PATH'
env[pathKey] = `${join(process.cwd(), 'node_modules', '.bin')}${delimiter}${env[pathKey] || ''}`
env.NODE_OPTIONS = `${env.NODE_OPTIONS || ''} --use-system-ca`.trim()

const result = spawnSync(command, args, {
  env,
  stdio: 'inherit',
  shell: true
})

process.exit(result.status ?? 1)
