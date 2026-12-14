/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly REACT_APP_ACCESS_CODE?: string
  readonly REACT_APP_GA_TRACKING_ID?: string
  readonly REACT_APP_VERSION?: string
  readonly ENABLE_PHI?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
