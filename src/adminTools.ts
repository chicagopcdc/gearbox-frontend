/**
 * Whether the admin tools (the "Admin" menu entry and the /admin routes) are
 * available in this deployment.
 *
 * The admin tools talk to the gearbox-matching service (`/gearbox/*`), which is
 * not deployed in every environment (e.g. it can be left out of production).
 * Set the container env var `ENABLE_ADMIN_TOOLS=false` (written into
 * `runtime-config.js` by `dockerStart.sh`) in those environments.
 *
 * Unlike `ENABLE_PHI`, this is ON unless explicitly turned off, so existing
 * deployments keep their admin tools. Env values are always strings: only the
 * string "false" (case-insensitive, surrounding spaces ignored) disables them;
 * unset or empty leaves them enabled.
 */
export function areAdminToolsEnabled(): boolean {
  const value = window.RUNTIME_CONFIG?.ENABLE_ADMIN_TOOLS
  return (
    String(value ?? '')
      .trim()
      .toLowerCase() !== 'false'
  )
}
