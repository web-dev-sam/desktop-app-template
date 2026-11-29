import { defineConfig } from 'vite'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  // `@/` (`@/components/ui/...`, as shadcn-vue writes its imports) comes from tsconfig.json's `paths`.
  resolve: { tsconfigPaths: true },
  clearScreen: false,
  // `src-tauri/tauri.conf.json` loads the dev server from this port.
  server: {
    port: 1420,
    strictPort: true,
  },
})
