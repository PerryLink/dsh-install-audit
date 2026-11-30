import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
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
