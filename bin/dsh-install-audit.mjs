#!/usr/bin/env node
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { auditDirectory, auditSpec, formatHtml, formatReport } from '../lib/audit.mjs'

function usage() {
  return `Usage:
  dsh-install-audit audit <dir|tarball|npm-spec> [--json|--html] [--out FILE] [--allow-network] [--keep]

Without --allow-network the spec must be a local directory or tarball.
Exit codes: 0 = pass/review, 1 = block, 2 = usage/error.`
}

async function main() {
  const args = process.argv.slice(2)
  const command = args.shift()
  if (!command || command === '--help' || command === '-h') {
    console.log(usage())
    process.exit(command ? 0 : 1)
  }
  if (command !== 'audit') throw new Error(`unknown command: ${command}`)
  let json = false
  let html = false
  let allowNetwork = false
  let keep = false
  let out
  const positional = []
  while (args.length) {
    const value = args.shift()
    if (value === '--json') json = true
    else if (value === '--html') html = true
    else if (value === '--out') out = args.shift()
    else if (value === '--allow-network') allowNetwork = true
    else if (value === '--keep') keep = true
    else if (value.startsWith('--')) throw new Error(`unknown option: ${value}`)
    else positional.push(value)
  }
  const target = positional[0]
  if (!target) throw new Error('audit needs a directory, tarball or npm spec')
  const result = allowNetwork || !/^[a-z@]/i.test(target) || target.includes('/') || target.includes('\\') || target.endsWith('.tgz')
    ? await auditSpec(target, { allowNetwork, keep })
    : auditDirectory(resolve(target))
  const output = json ? JSON.stringify(result, null, 2) : html ? formatHtml(result) : formatReport(result)
  if (out) writeFileSync(out, `${output}\n`)
  else console.log(output)
  process.exit(result.verdict === 'block' ? 1 : 0)
}

main().catch((error) => {
  console.error(`dsh-install-audit: ${error.message}`)
  process.exit(2)
})
