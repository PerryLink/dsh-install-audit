/**
 * dsh-install-audit — a pre-install trust report for DSH plugins.
 *
 * The runtime tool audits a local plugin directory without network access. The
 * CLI can also pack an npm spec first (`--allow-network`).
 */
import { INSTALL_AUDIT_SCHEMA, auditDirectory, auditSpec, formatHtml, formatReport } from './lib/audit.mjs'

export const name = 'dsh-install-audit'
export const inject = ['tools']

const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['ok'],
  properties: {
    ok: { type: 'boolean' },
    schema: { type: 'string' },
    verdict: { type: 'string' },
    score: { type: 'integer' },
    name: { type: 'string' },
    version: { type: 'string' },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          severity: { type: 'string' },
          code: { type: 'string' },
          message: { type: 'string' },
          file: { type: 'string' },
          line: { type: 'integer' },
          evidence: { type: 'string' },
        },
      },
    },
    report: { type: 'string' },
    source: { type: 'string' },
    truncated: { type: 'boolean' },
    error: { type: 'string' },
  },
}

function mergeSignals(fiberSignal, execSignal) {
  const signals = [fiberSignal, execSignal].filter(Boolean)
  if (signals.length === 0) return undefined
  if (signals.length === 1) return signals[0]
  return typeof AbortSignal.any === 'function' ? AbortSignal.any(signals) : signals[0]
}

function makeTool(fiberSignal) {
  return {
    name: 'install_audit',
    description: [
      'Audit a DeepSeek Harness plugin before installing it (dsh-install-audit).',
      '',
      'Reports install-time scripts, child_process/eval use, filesystem writes, network hosts,',
      'and whether cordis.patch.yml inserts new rows or overrides host rows. This is a fact',
      'report, not a malware verdict: every finding names a file and, when possible, a line.',
    ].join('\n'),
    isConcurrencySafe: () => true,
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        path: { type: 'string', description: 'Local plugin directory to audit.' },
        spec: { type: 'string', description: 'npm package spec to pack and audit (requires allowNetwork).' },
        allowNetwork: { type: 'boolean', description: 'Allow npm pack for a package spec.' },
      },
    },
    output: {
      schema: OUTPUT_SCHEMA,
      render(_args, value) {
        return [{ type: 'text', text: value.report ?? `install_audit: ${value.verdict ?? 'error'}` }]
      },
    },
    async execute(args, exec) {
      try {
        const signal = mergeSignals(fiberSignal, exec?.signal)
        if (signal?.aborted) return { ok: false, error: 'install_audit aborted' }
        let result
        if (typeof args.spec === 'string' && args.spec.trim()) {
          if (args.allowNetwork !== true) throw new Error('spec audits require allowNetwork: true')
          result = await auditSpec(args.spec.trim(), { allowNetwork: true })
        } else {
          result = auditDirectory(typeof args.path === 'string' && args.path.trim() ? args.path.trim() : process.cwd())
        }
        if (signal?.aborted) return { ok: false, error: 'install_audit aborted' }
        return { ok: true, ...result, report: formatReport(result) }
      } catch (error) {
        return { ok: false, error: String(error?.message ?? error) }
      }
    },
  }
}

export function apply(ctx) {
  const fiberSignal = ctx?.fiber?.signal
  if (fiberSignal?.aborted) return
  ctx.effect(() => ctx.tools.register(makeTool(fiberSignal)), 'dsh-install-audit: install_audit tool')
}

export { INSTALL_AUDIT_SCHEMA, auditDirectory, auditSpec, formatHtml, formatReport }
