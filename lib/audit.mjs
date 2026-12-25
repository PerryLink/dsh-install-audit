import { execFile } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
export const INSTALL_AUDIT_SCHEMA = 'dsh.install-audit/v1'
const MAX_FILES = 500
const MAX_FILE_BYTES = 1024 * 1024
const SCAN_EXT = /\.(?:js|mjs|cjs|ts|tsx|jsx|json|ya?ml|sh|ps1)$/i
const SKIP_DIRS = new Set(['node_modules', '.git', 'coverage', 'docs', '.github', 'test', 'tests', 'bench', 'examples', 'fixtures'])

/** Parse the row verbs and ids from cordis.patch.yml. */
export function parsePatch(text) {
  const rows = []
  let verb = null
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.replace(/\s+#.*$/, '').trimEnd()
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    const top = /^-\s*(insert|override|remove):\s*$/.exec(line.trim())
    if (top) {
      verb = top[1]
      continue
    }
    const id = /^\s*-\s*id:\s*(.+?)\s*$/.exec(line)
    if (id && verb) rows.push({ verb, id: id[1] })
  }
  return rows
}

function walk(dir, root = dir, files = [], limits = {}, state = { truncated: false, stopped: false }) {
  if (state.stopped) return files
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      walk(path, root, files, limits, state)
      if (state.stopped) return files
    }
    else if (entry.isFile() && SCAN_EXT.test(entry.name)) {
      const size = statSync(path).size
      if (size > (limits.maxFileBytes ?? MAX_FILE_BYTES)) {
        state.truncated = true
        continue
      }
      if (files.length >= (limits.maxFiles ?? MAX_FILES)) {
        state.truncated = true
        state.stopped = true
        return files
      }
      files.push({ path, rel: relative(root, path), size })
    }
  }
  return files
}

function lineOf(text, index) {
  return text.slice(0, index).split(/\r?\n/).length
}

function add(findings, severity, code, message, extra = {}) {
  findings.push({ severity, code, message, ...extra })
}

function scanText(findings, file, text) {
  const checks = [
    { re: /\b(?:child_process|execSync|spawnSync|execFileSync|execFile|spawn)\b/, severity: 'high', code: 'shell-exec', message: 'can start a child process' },
    { re: /\beval\s*\(|\bnew\s+Function\s*\(/, severity: 'high', code: 'dynamic-code', message: 'evaluates dynamic code' },
    { re: /process\.env/, severity: 'medium', code: 'env-read', message: 'reads process.env' },
    { re: /\b(?:writeFile|appendFile|rmSync|unlinkSync|Remove-Item|rm\s+-rf)\b/, severity: 'medium', code: 'fs-write', message: 'writes or deletes files' },
    { re: /https?:\/\/[^\s"'`)]+/, severity: 'medium', code: 'network', message: 'contains an external URL' },
  ]
  for (const check of checks) {
    const match = check.re.exec(text)
    if (!match) continue
    add(findings, check.severity, check.code, check.message, {
      file,
      line: lineOf(text, match.index),
      evidence: text.slice(Math.max(0, match.index - 40), match.index + 120).replace(/\s+/g, ' '),
    })
  }
}

/**
 * Audit a plugin directory.
 * @param {string} dir
 * @param {{maxFiles?: number, maxFileBytes?: number}} [options]
 */
export function auditDirectory(dir, options = {}) {
  const findings = []
  if (!existsSync(dir) || !statSync(dir).isDirectory()) throw new Error(`plugin directory not found: ${dir}`)
  const packagePath = join(dir, 'package.json')
  if (!existsSync(packagePath)) throw new Error('package.json not found')
  let pkg
  try {
    pkg = JSON.parse(readFileSync(packagePath, 'utf8'))
  } catch (error) {
    throw new Error(`package.json is not valid JSON: ${error.message}`)
  }
  const name = typeof pkg.name === 'string' ? pkg.name : undefined
  const version = typeof pkg.version === 'string' ? pkg.version : undefined

  const scripts = pkg.scripts ?? {}
  for (const hook of ['preinstall', 'install', 'postinstall']) {
    if (typeof scripts[hook] === 'string' && scripts[hook].trim()) {
      add(findings, 'critical', 'install-script', `scripts.${hook} runs at install time`, {
        file: 'package.json',
        evidence: `${hook}: ${scripts[hook]}`,
      })
    }
  }
  if (typeof scripts.prepare === 'string' && scripts.prepare.trim()) {
    add(findings, 'high', 'prepare-script', 'scripts.prepare runs on git installs', {
      file: 'package.json',
      evidence: `prepare: ${scripts.prepare}`,
    })
  }

  const patchRel = pkg.dsh?.bundle?.patch
  if (typeof patchRel !== 'string' || !patchRel.trim()) {
    add(findings, 'critical', 'bundle-patch-missing', 'package.json has no dsh.bundle.patch')
  } else if (!existsSync(join(dir, patchRel))) {
    add(findings, 'critical', 'bundle-patch-not-found', `dsh.bundle.patch does not exist: ${patchRel}`)
  } else {
    const rows = parsePatch(readFileSync(join(dir, patchRel), 'utf8'))
    if (rows.length === 0) add(findings, 'high', 'patch-empty', 'cordis.patch.yml has no rows')
    for (const row of rows) {
      if (row.verb === 'override') {
        add(findings, 'high', 'patch-override', `overrides host row ${row.id}`, { file: patchRel, evidence: row.id })
      } else if (row.verb === 'remove') {
        add(findings, 'high', 'patch-remove', `removes host row ${row.id}`, { file: patchRel, evidence: row.id })
      } else {
        add(findings, 'info', 'patch-insert', `inserts row ${row.id}`, { file: patchRel, evidence: row.id })
      }
    }
  }

  if (!existsSync(join(dir, 'README.md'))) add(findings, 'low', 'readme-missing', 'README.md not found')
  if (!existsSync(join(dir, 'LICENSE')) && !existsSync(join(dir, 'LICENSE.md'))) {
    add(findings, 'low', 'license-missing', 'LICENSE not found')
  }

  const walkState = { truncated: false, stopped: false }
  for (const file of walk(dir, dir, [], options, walkState)) {
    let text
    try {
      text = readFileSync(file.path, 'utf8')
    } catch {
      continue
    }
    scanText(findings, file.rel, text)
  }
  if (walkState.truncated) {
    add(findings, 'medium', 'scan-truncated', 'scan hit the file count or size limit; findings may be incomplete')
  }

  const weights = { critical: 40, high: 20, medium: 8, low: 2, info: 0 }
  const score = Math.max(0, 100 - findings.reduce((total, finding) => total + (weights[finding.severity] ?? 0), 0))
  let verdict = score < 40 || findings.some((finding) => finding.severity === 'critical')
    ? 'block'
    : score < 75 || findings.some((finding) => finding.severity === 'high')
      ? 'review'
      : 'pass'
  if (walkState.truncated && verdict === 'pass') verdict = 'review'
  return { ok: true, schema: INSTALL_AUDIT_SCHEMA, verdict, score, name, version, truncated: walkState.truncated, findings }
}

/**
 * Audit a local directory, a tarball, or (with allowNetwork) an npm spec.
 */
export async function auditSpec(spec, options = {}) {
  if (existsSync(spec) && statSync(spec).isDirectory()) return auditDirectory(spec, options)
  let work
  try {
    work = await mkdtemp(join(tmpdir(), 'dsh-install-audit-'))
    let tarball = spec
    if (!existsSync(spec)) {
      if (options.allowNetwork !== true) throw new Error('network audit requires allowNetwork')
      // --ignore-scripts: auditing a git/registry spec must not run the
      // package's prepare/prepack lifecycle before the audit verdict exists.
      const packed = await execFileAsync('npm', ['pack', spec, '--json', '--pack-destination', work, '--ignore-scripts'], {
        timeout: 120_000,
        maxBuffer: 10 * 1024 * 1024,
      })
      const filename = JSON.parse(packed.stdout)?.[0]?.filename
      if (!filename) throw new Error('npm pack returned no filename')
      tarball = join(work, filename)
    }
    await execFileAsync('tar', ['-xzf', tarball, '-C', work], { timeout: 60_000 })
    const packageDir = join(work, 'package')
    if (!existsSync(packageDir)) throw new Error('tarball has no package/ directory')
    return { ...auditDirectory(packageDir, options), source: spec }
  } finally {
    if (work && options.keep !== true) await rm(work, { recursive: true, force: true })
  }
}

export function formatReport(result) {
  const lines = [`# install audit: ${result.name ?? '(unnamed)'}${result.version ? `@${result.version}` : ''}`, '']
  lines.push(`verdict: ${String(result.verdict).toUpperCase()} (score ${result.score}/100)`, '')
  if (result.truncated === true) lines.push('warning: scan was truncated (file count/size limit); findings may be incomplete', '')
  if (result.findings.length === 0) lines.push('No findings.')
  else {
    lines.push('## findings', '')
    for (const finding of result.findings) {
      const where = finding.file ? ` [${finding.file}${finding.line ? `:${finding.line}` : ''}]` : ''
      lines.push(`- **${finding.severity}** \`${finding.code}\`${where}: ${finding.message}`)
      if (finding.evidence) lines.push(`  - evidence: \`${String(finding.evidence).slice(0, 160)}\``)
    }
  }
  return lines.join('\n')
}

/** Render a standalone HTML report (no assets, no scripts). */
export function formatHtml(result) {
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]))
  const rows = result.findings.map((finding) => `
      <tr class="${escape(finding.severity)}">
        <td>${escape(finding.severity)}</td>
        <td><code>${escape(finding.code)}</code></td>
        <td>${escape(finding.file ?? '')}${finding.line ? `:${finding.line}` : ''}</td>
        <td>${escape(finding.message)}</td>
        <td><code>${escape(finding.evidence ?? '')}</code></td>
      </tr>`).join('')
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>install audit: ${escape(result.name ?? 'unknown')}</title>
  <style>
    body { font: 14px/1.5 ui-sans-serif, system-ui, sans-serif; margin: 2rem; color: #1f2328; }
    h1 { font-size: 1.4rem; }
    .verdict { display: inline-block; padding: .2rem .6rem; border-radius: 999px; font-weight: 600; }
    .pass { background: #dafbe1; color: #116329; }
    .review { background: #fff8c5; color: #7d4e00; }
    .block { background: #ffebe9; color: #a40e26; }
    table { border-collapse: collapse; width: 100%; margin-top: 1rem; }
    th, td { border-bottom: 1px solid #d0d7de; padding: .45rem; text-align: left; vertical-align: top; }
    code { background: #f6f8fa; padding: .1rem .25rem; border-radius: 4px; }
    .critical td:first-child, .high td:first-child { color: #a40e26; font-weight: 600; }
  </style>
</head>
<body>
  <h1>Install audit: ${escape(result.name ?? '(unnamed)')}${result.version ? `@${escape(result.version)}` : ''}</h1>
  <p>Verdict: <span class="verdict ${escape(result.verdict)}">${escape(String(result.verdict).toUpperCase())}</span> · score ${escape(result.score)}/100</p>
  ${result.truncated === true ? '<p><strong>Warning:</strong> scan was truncated; findings may be incomplete.</p>' : ''}
  <table>
    <thead><tr><th>Severity</th><th>Code</th><th>Where</th><th>Message</th><th>Evidence</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="5">No findings.</td></tr>'}</tbody>
  </table>
  <p><small>Fact report, not a malware verdict. Every row names evidence; review it in context.</small></p>
</body>
</html>
`
}
