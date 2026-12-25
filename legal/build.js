import { readFileSync } from 'node:fs'

// Plain pages that need no JavaScript, so app stores and search engines can read them too.

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inline = (s) =>
  escape(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/https:\/\/[^\s)]+/g, '<a href="$&">$&</a>')
    .replace(/[\w.]+@[\w.]+\.com/g, '<a href="mailto:$&">$&</a>')

/** The bits of Markdown our two documents use. */
export function toHtml(markdown) {
  const out = []
  let list = false
  for (const line of markdown.split('\n')) {
    const item = line.startsWith('- ')
    if (list !== item) out.push(item ? '<ul>' : '</ul>')
    list = item
    const heading = line.match(/^(#+) (.+)/)
    if (item) out.push(`<li>${inline(line.slice(2))}</li>`)
    else if (heading) out.push(`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`)
    else if (line.trim() && line !== '---') out.push(`<p>${inline(line)}</p>`)
  }
  if (list) out.push('</ul>')
  return out.join('\n')
}

export function page(name, title) {
  const body = toHtml(readFileSync(new URL(`./${name}.md`, import.meta.url), 'utf8'))
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#150a26">
<title>${title}: Sync Music</title>
<link rel="icon" href="/logo.png">
<style>
@font-face { font-family: Anybody; src: url(/fonts/Anybody.woff2) format('woff2'); font-weight: 100 900; font-stretch: 50% 150%; font-display: swap; }
@font-face { font-family: Onest; src: url(/fonts/Onest.woff2) format('woff2'); font-weight: 100 900; font-display: swap; }
body { margin: 0; background: #150a26; color: #f7f2ff; font: 500 17px/1.6 Onest, system-ui, sans-serif; }
main { max-width: 680px; margin: 0 auto; padding: 28px 24px 80px; overflow-wrap: anywhere; }
.home { display: inline-flex; align-items: center; gap: 10px; color: inherit; font: 850 19px Anybody, sans-serif; text-decoration: none; }
.home img { width: 34px; }
h1, h2, h3 { font-family: Anybody, sans-serif; font-weight: 850; font-stretch: 112%; line-height: 1.1; text-wrap: balance; }
h1 { font-size: clamp(38px, 10vw, 56px); margin: 48px 0 12px; }
h2 { font-size: 25px; margin: 44px 0 8px; }
h3 { font-size: 18px; margin: 28px 0 4px; }
ul { padding-left: 20px; }
li { margin: 8px 0; }
li::marker { color: #ff5c97; }
a { color: #ffb627; }
</style>
</head>
<body><main>
<a class="home" href="/"><img src="/logo.png" alt=""> Sync Music</a>
${body}
</main></body>
</html>
`
}
