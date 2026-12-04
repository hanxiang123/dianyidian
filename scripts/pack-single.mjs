import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const distDir = resolve(root, 'dist')

const htmlPath = resolve(distDir, 'index.html')
if (!existsSync(htmlPath)) {
  console.error('找不到 dist/index.html，请先运行 npm run build')
  process.exit(1)
}

let html = readFileSync(htmlPath, 'utf8')

// 用字符串精确切掉 head 里的原始标签（JS 内容里可能含类似文本，不能用全局正则）
function removeTag(source, regex) {
  const match = source.match(regex)
  if (!match) return source
  return source.slice(0, match.index) + source.slice(match.index + match[0].length)
}
function replaceTag(source, regex, replacement) {
  const match = source.match(regex)
  if (!match) return source
  return source.slice(0, match.index) + replacement + source.slice(match.index + match[0].length)
}

const jsTagRegex = /<script\b[^>]*\bsrc="\.\/assets\/[^"]+\.js"[^>]*>\s*<\/script>/
const cssTagRegex = /<link\b[^>]*\bhref="\.\/assets\/[^"]+\.css"[^>]*>/
const jsTagMatch = html.match(jsTagRegex)
if (!jsTagMatch) {
  console.error('未找到 JS 产物标签')
  process.exit(1)
}

const jsRelPath = jsTagMatch[0].match(/src="([^"]+)"/)[1].replace(/^\.\//, '')
const js = readFileSync(resolve(distDir, jsRelPath), 'utf8')
// 防止 JS 内容中出现 </script> 提前截断内联脚本
const safeJs = js.replace(/<\/script>/g, '<\\/script>')
// 关键：原 script 是 type=module（默认延迟执行），去掉 module 后必须把脚本
// 移到 </body> 之前，否则脚本先于 <div id="root"> 执行，React 挂载失败 → 白屏
html = removeTag(html, jsTagRegex)
html = html.replace(/<\/body>/, `<script>${safeJs}</script>\n  </body>`)

const cssTagMatch = html.match(cssTagRegex)
if (cssTagMatch) {
  const cssRelPath = cssTagMatch[0].match(/href="([^"]+)"/)[1].replace(/^\.\//, '')
  const cssPath = resolve(distDir, cssRelPath)
  if (existsSync(cssPath)) {
    const css = readFileSync(cssPath, 'utf8')
    html = replaceTag(html, cssTagRegex, `<style>${css}</style>`)
  }
}

function toDataUri(path, mime) {
  if (!existsSync(path)) return null
  return `data:${mime};base64,${readFileSync(path).toString('base64')}`
}
const icon192 = toDataUri(resolve(distDir, 'icons/icon-192.png'), 'image/png')
const icon512 = toDataUri(resolve(distDir, 'icons/icon-512.png'), 'image/png')

if (icon192 && icon512) {
  const manifest = {
    name: '点一点 - 儿童随机练习',
    short_name: '点一点',
    description: '给孩子的随机练习小助手',
    start_url: './',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f5f8fc',
    theme_color: '#4a90d9',
    lang: 'zh-CN',
    icons: [
      { src: icon192, sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
      { src: icon512, sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  }
  const manifestUri = `data:application/manifest+json;base64,${Buffer.from(JSON.stringify(manifest)).toString('base64')}`
  html = replaceTag(html, /<link\b[^>]*\brel="manifest"[^>]*>/, `<link rel="manifest" href="${manifestUri}">`)
}

if (icon192) {
  html = replaceTag(html, /<link\b[^>]*\brel="icon"[^>]*>/, `<link rel="icon" href="${icon192}">`)
  html = replaceTag(html, /<link\b[^>]*\brel="apple-touch-icon"[^>]*>/, `<link rel="apple-touch-icon" href="${icon192}">`)
}

// 单文件版不需要 Service Worker（file:// 下不支持）
html = html.replace(/<script[^>]*src="[^"]*sw\.js"[^>]*><\/script>/g, '')

const outPath = resolve(root, '点一点-单文件版.html')
writeFileSync(outPath, html)

const size = (Buffer.byteLength(html) / 1024 / 1024).toFixed(2)
console.log(`单文件打包完成: ${outPath}`)
console.log(`文件大小: ${size} MB（整个应用，无任何外部依赖）`)
