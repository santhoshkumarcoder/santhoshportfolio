import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build` produces dist/index.html as one self-contained file
// (scripts, styles and images inlined). Remove viteSingleFile() if you
// prefer a conventional multi-file build for your own hosting.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: {
    assetsInlineLimit: 100_000_000,
    chunkSizeWarningLimit: 4000,
  },
})
