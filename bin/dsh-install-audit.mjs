#!/usr/bin/env node
import { resolve } from 'node:path'
import { auditDirectory, auditSpec, formatReport } from '../lib/audit.mjs'

function usage() {
  return `Usage:
  dsh-install-audit audit <dir|tarball|npm-spec> [--json] [--allow-network] [--keep]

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
  let allowNetwork = false
  let keep = false
  const positional = []
  while (args.length) {
    const value = args.shift()
    if (value === '--json') json = true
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
  if (json) console.log(JSON.stringify(result, null, 2))
  else console.log(formatReport(result))
  process.exit(result.verdict === 'block' ? 1 : 0)
}

main().catch((error) => {
  console.error(`dsh-install-audit: ${error.message}`)
  process.exit(2)
})
