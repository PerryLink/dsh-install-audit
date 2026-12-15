import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { apply } from '../index.js'

test('apply registers install_audit and the tool audits a directory', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-install-audit-plugin-'))
  await writeFile(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'dsh-hello', version: '1.0.0', dsh: { bundle: { patch: './cordis.patch.yml' } } }),
  )
  await writeFile(join(dir, 'cordis.patch.yml'), '- insert:\n    - id: hello\n      name: hello\n')
  await writeFile(join(dir, 'README.md'), '# hello\n')
  await writeFile(join(dir, 'LICENSE'), 'MIT\n')
  let tool
  const ctx = {
    tools: { register(value) { tool = value; return () => {} } },
    effect(fn) { fn() },
  }
  apply(ctx)
  assert.equal(tool.name, 'install_audit')
  const result = await tool.execute({ path: dir })
  assert.equal(result.ok, true)
  assert.equal(result.verdict, 'pass')
})

test('install_audit spec mode returns the declared source field', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-install-audit-plugin-'))
  const packageDir = join(dir, 'package')
  await mkdir(packageDir)
  await writeFile(
    join(packageDir, 'package.json'),
    JSON.stringify({ name: 'dsh-hello', version: '1.0.0', dsh: { bundle: { patch: './cordis.patch.yml' } } }),
  )
  await writeFile(join(packageDir, 'cordis.patch.yml'), '- insert:\n    - id: hello\n      name: hello\n')
  await writeFile(join(packageDir, 'README.md'), '# hello\n')
  await writeFile(join(packageDir, 'LICENSE'), 'MIT\n')
  const tarPath = join(dir, 'hello.tgz')
  execFileSync('tar', ['-czf', tarPath, '-C', dir, 'package'])
  let tool
  const ctx = { tools: { register(value) { tool = value; return () => {} } }, effect(fn) { fn() } }
  apply(ctx)
  assert.equal(tool.output.schema.properties.source.type, 'string')
  assert.equal(tool.output.schema.properties.truncated.type, 'boolean')
  const result = await tool.execute({ spec: tarPath, allowNetwork: true })
  assert.equal(result.ok, true)
  assert.equal(result.source, tarPath)
})
