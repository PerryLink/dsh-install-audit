import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { auditDirectory, auditSpec, formatHtml, formatReport } from '../lib/audit.mjs'

async function fixture({ scripts = {}, patch = '- insert:\n    - id: hello\n      name: hello\n', source = 'export const x = 1\n' } = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-install-audit-test-'))
  await writeFile(
    join(dir, 'package.json'),
    JSON.stringify({
      name: 'dsh-hello',
      version: '1.0.0',
      scripts,
      dsh: { bundle: { patch: './cordis.patch.yml' } },
    }),
  )
  await writeFile(join(dir, 'cordis.patch.yml'), patch)
  await writeFile(join(dir, 'index.js'), source)
  await writeFile(join(dir, 'README.md'), '# hello\n')
  await writeFile(join(dir, 'LICENSE'), 'MIT\n')
  return dir
}

test('clean plugin passes', async () => {
  const result = auditDirectory(await fixture())
  assert.equal(result.verdict, 'pass')
  assert.equal(result.score, 100)
})

test('postinstall and child_process are critical/high', async () => {
  const result = auditDirectory(
    await fixture({
      scripts: { postinstall: 'node install.mjs' },
      source: "import { execSync } from 'node:child_process'\nexecSync('rm -rf /tmp/x')\n",
    }),
  )
  assert.equal(result.verdict, 'block')
  assert.ok(result.findings.some((finding) => finding.code === 'install-script'))
  assert.ok(result.findings.some((finding) => finding.code === 'shell-exec'))
  assert.ok(result.findings.some((finding) => finding.code === 'fs-write'))
})

test('override rows are high severity', async () => {
  const result = auditDirectory(
    await fixture({ patch: '- override:\n    - id: host-row\n      name: host-row\n' }),
  )
  assert.equal(result.verdict, 'review')
  assert.ok(result.findings.some((finding) => finding.code === 'patch-override'))
})

test('auditSpec accepts a local directory', async () => {
  const result = await auditSpec(await fixture())
  assert.equal(result.verdict, 'pass')
})

test('formatReport includes the verdict and findings', async () => {
  const report = formatReport(auditDirectory(await fixture({ scripts: { postinstall: 'x' } })))
  assert.match(report, /BLOCK/)
  assert.match(report, /install-script/)
})

test('skips docs and CI directories to reduce false positives', async () => {
  const dir = await fixture()
  await mkdir(join(dir, '.github', 'workflows'), { recursive: true })
  await writeFile(join(dir, '.github', 'workflows', 'ci.yml'), 'run: curl https://example.com\n')
  await mkdir(join(dir, 'docs'), { recursive: true })
  await writeFile(join(dir, 'docs', 'guide.md'), 'https://example.com\n')
  const result = auditDirectory(dir)
  assert.ok(!result.findings.some((finding) => finding.code === 'network'))
})

test('formatHtml is a standalone escaped report', async () => {
  const html = formatHtml(auditDirectory(await fixture({ scripts: { postinstall: 'node <x>' } })))
  assert.match(html, /<!doctype html>/)
  assert.match(html, /BLOCK/)
  assert.match(html, /&lt;x&gt;/)
})
