import fs from 'node:fs'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Content-Security-Policy is only applied to production builds (it would block
// Vite's dev client otherwise).
const CSP =
  "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com; img-src 'self' data: https://*.tile.openstreetmap.org https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com; style-src 'self' 'unsafe-inline'; connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com;"

function contentSecurityPolicy(): Plugin {
  return {
    name: 'gearbox-content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
        injectTo: 'head',
      },
    ],
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const certFile = env.SSL_CRT_FILE
  const keyFile = env.SSL_KEY_FILE

  return {
    // Same meaning as PUBLIC_URL in the previous setup (default: served at /).
    base: `${(env.PUBLIC_URL || '').replace(/\/$/, '')}/`,
    plugins: [react(), contentSecurityPolicy()],
    // Keep the variable names used by the previous (Create React App) setup so
    // existing build/deploy configuration continues to work.
    envPrefix: ['REACT_APP_', 'ENABLE_PHI'],
    server: {
      cors: true,
      // When the dev server is loaded from another origin (public/dev.html),
      // asset URLs (images, etc.) must point back at the dev server.
      origin: env.DEV_ORIGIN || undefined,
      port: Number(env.PORT) || 3000,
      https:
        certFile && keyFile
          ? { cert: fs.readFileSync(certFile), key: fs.readFileSync(keyFile) }
          : undefined,
    },
    build: {
      outDir: 'build',
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/setupTests.ts',
      css: false,
    },
  }
})
