import { createServer } from 'node:http'
import { resolve, extname, sep } from 'node:path'
import { existsSync, readFileSync, statSync } from 'node:fs'
const root = resolve('dist')
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.bin': 'application/octet-stream',
}
const headers = Object.fromEntries(
  readFileSync('dist/_headers', 'utf8')
    .replaceAll('\r', '')
    .split('/*\n')
    .at(-1)
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.includes(':'))
    .map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]),
)
const server = createServer((req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost')
    const path = decodeURIComponent(url.pathname)
    if (/[\\:\x00-\x1f]/.test(path) || path.includes('..')) throw Error()
    let file = resolve(root, '.' + path)
    const alias = path
      .replace(/^\/v4(?:\/|$)/, '/')
      .replace(
        /^\/documents\/Edrian_(Nathaniel_)?Sangco_Resume.pdf$/,
        '/documents/Edrian_Nathaniel_Resume.pdf',
      )
    if (alias !== path || (!path.endsWith('/') && existsSync(file) && statSync(file).isDirectory())) {
      const redirect = (alias !== path ? alias : path + '/').replace(/^\/+/, '/')
      res.writeHead(301, { Location: encodeURI(redirect) + url.search })
      res.end()
      return
    }
    if (path.endsWith('/')) file = resolve(file, 'index.html')
    if (!file.startsWith(root + sep) || !types[extname(file)] || !existsSync(file)) {
      file = resolve(root, '404.html')
      res.statusCode = 404
    }
    if (extname(file) === '.webm' && req.headers.range) {
      const size = statSync(file).size
      const r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range)
      const start = Number(r?.[1]),
        end = Math.min(size - 1, Number(r?.[2] || size - 1))
      if (!r || start > end) {
        res.writeHead(416, { 'Content-Range': 'bytes */' + size })
        res.end()
        return
      }
      res.writeHead(206, {
        ...headers,
        'Content-Type': 'video/webm',
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
      })
      res.end(req.method === 'HEAD' ? undefined : readFileSync(file).subarray(start, end + 1))
      return
    }
    res.writeHead(res.statusCode, {
      ...headers,
      'Content-Type': types[extname(file)],
      'Content-Length': statSync(file).size,
    })
    res.end(req.method === 'HEAD' ? undefined : readFileSync(file))
  } catch {
    res.writeHead(400)
    res.end()
  }
})
// Node drops idle connections after five seconds, sometimes just as a browser reuses one.
server.keepAliveTimeout = 65000
server.headersTimeout = 66000
server.listen(Number(process.env.PORT || 4177), '127.0.0.1', () =>
  console.log('Afterlight on http://127.0.0.1:' + (process.env.PORT || 4177)),
)
