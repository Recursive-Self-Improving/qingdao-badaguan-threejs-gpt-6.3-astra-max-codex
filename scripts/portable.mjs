import { build } from 'vite'
import { readFile, mkdir, writeFile } from 'node:fs/promises'

// The portable build also works under file:// with no local web server.
const bundle = await build({ mode: 'portable', build: { write: false } })
const files = bundle.output
const html = files.find((f) => f.fileName === 'index.html').source
const js = files.find((f) => f.type === 'chunk' && f.isEntry).code
const styles = files.find((f) => f.fileName.endsWith('.css')).source
const notices = await Promise.all(
  ['THREE-LICENSE.txt', 'OFL.txt'].map((f) => readFile('public/' + f, 'utf8')),
)
const logo = await readFile('src/assets/tower.svg', 'base64')
const page = html
  .replace(/href="[^"]*tower-[^"]+\.svg"/g, 'href="data:image/svg+xml;base64,' + logo + '"')
  .replace(/<link[^>]*rel="stylesheet"[^>]*>/, () => '<style>' + styles + '</style>')
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () => '<script type="module">' + js.replaceAll('</script', '<\\/script') + '</script>',
  )
  .replace('</body>', () => '<!--\n' + notices.join('\n') + '\n-->\n</body>')
await mkdir('dist', { recursive: true })
await writeFile('dist/Badaguan.html', page)
console.log('Portable page written to dist/Badaguan.html')
