# Sync Music on the web

The landing page, and the party itself in a browser. An invite link (`/j/CODE`) opens straight into the party, on any phone or laptop, with nothing to install.

    npm install
    cp .env.example .env   # points at a local server
    npm run dev
    npm test
    npm run build          # static files in dist/

Every path must serve `index.html`. `vercel.json` and `public/_redirects` handle that on Vercel, Netlify and Cloudflare Pages.

After deploying, set `WEB_APP_URL` on the server to this site's address. Invite links from the app then open here.

| Path | What it does |
|---|---|
| `src/lib/party.js` | The party: connection, state from the server, commands. No React. |
| `src/lib/sync.js` | Server clock and drift correction. Same logic as `lib/core` in the app; change both together. |
| `src/ui` | The loop, the string, reactions, the YouTube player. |
| `legal` | The privacy policy and terms, built into `/privacy` and `/terms`. The app links there. |
| `src/pages` | Landing, door, room, recap. |
