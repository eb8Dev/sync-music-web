import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { page } from './legal/build.js'

// Chat apps only show a link preview when the picture has a full address. Vercel tells us ours.
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'legal',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'privacy/index.html', source: page('privacy', 'Privacy Policy') })
        this.emitFile({ type: 'asset', fileName: 'terms/index.html', source: page('terms', 'Terms of Service') })
      },
    },
    { name: 'og-image', transformIndexHtml: (html) => html.replace('content="/logo.png"', `content="${site}/logo.png"`) },
  ],
})
