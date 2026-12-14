// React Fast Refresh preamble for loading the Vite dev server from another
// origin (dev.html). Mirrors what @vitejs/plugin-react injects into index.html.
import RefreshRuntime from 'https://localhost:3000/@react-refresh'

RefreshRuntime.injectIntoGlobalHook(window)
window.$RefreshReg$ = () => {}
window.$RefreshSig$ = () => (type) => type
window.__vite_plugin_react_preamble_installed__ = true
