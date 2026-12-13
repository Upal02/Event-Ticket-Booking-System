/// <reference types="vite/client" />

interface ImportMetaEnv {
    // Backend API root, e.g. http://localhost:5000/api
    readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
