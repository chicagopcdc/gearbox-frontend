/**
 * Whether PHI (saved patient inputs) is enabled.
 *
 * Env values are always strings, so "false" must not be treated as truthy.
 * Only the string "true" (case-insensitive) enables it. The runtime value
 * (container env var `ENABLE_PHI` written into `runtime-config.js` by
 * `dockerStart.sh`) takes precedence over the build-time `ENABLE_PHI` from
 * `.env.production`.
 */
export function isPhiEnabled(): boolean {
  const value = window.RUNTIME_CONFIG?.ENABLE_PHI || import.meta.env.ENABLE_PHI
  return String(value ?? '').toLowerCase() === 'true'
}
