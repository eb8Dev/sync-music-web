import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Chat apps only show a link preview when the picture has a full address. Vercel tells us ours.
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''

export default defineConfig({
  plugins: [react(), { name: 'og-image', transformIndexHtml: (html) => html.replace('content="/logo.png"', `content="${site}/logo.png"`) }],
})
