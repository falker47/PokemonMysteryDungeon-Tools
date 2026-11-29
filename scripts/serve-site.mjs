#!/usr/bin/env node
// Serves dist/ under the GitHub Pages prefix, with the same rules Pages applies:
// a folder serves its index.html, a folder without the trailing slash gets a 301,
// and anything missing gets dist/404.html with status 404.
//
//   node scripts/serve-site.mjs [--port 4173]
//   → http://127.0.0.1:4173/PokemonMysteryDungeon-Tools/
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const SITE_BASE = '/PokemonMysteryDungeon-Tools/'

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

async function isFile(path) {
  try {
    return (await stat(path)).isFile()
  } catch {
    return false
  }
}

async function isDir(path) {
  try {
    return (await stat(path)).isDirectory()
  } catch {
    return false
  }
}

async function send(res, status, path) {
  const body = await readFile(path)
  res.writeHead(status, {
    'Content-Type': TYPES[extname(path).toLowerCase()] ?? 'application/octet-stream',
    'Cache-Control': 'no-store',
  })
  res.end(body)
}

async function handle(req, res, { dir, base }) {
  const url = new URL(req.url, 'http://localhost')
  const notFound = () => send(res, 404, join(dir, '404.html'))

  if (url.pathname === base.slice(0, -1)) {
    res.writeHead(301, { Location: base + url.search })
    return res.end()
  }
  if (!url.pathname.startsWith(base)) return notFound()

  const rel = decodeURIComponent(url.pathname.slice(base.length))
  const path = resolve(dir, rel)
  if (path !== dir && !path.startsWith(dir + sep)) return notFound()

  if (await isFile(path)) return send(res, 200, path)
  if (await isDir(path)) {
    if (!url.pathname.endsWith('/')) {
      res.writeHead(301, { Location: url.pathname + '/' + url.search })
      return res.end()
    }
    const index = join(path, 'index.html')
    if (await isFile(index)) return send(res, 200, index)
  }
  return notFound()
}

/** Starts the server; resolves to { origin, url, close }. Port 0 picks a free port. */
export function startServer({ port = 4173, host = '127.0.0.1', dir = DIST, base = SITE_BASE } = {}) {
  const root = resolve(dir)
  const server = createServer((req, res) => {
    handle(req, res, { dir: root, base }).catch((err) => {
      res.writeHead(500, { 'Content-Type': 'text/plain' })
      res.end(String(err))
    })
  })
  return new Promise((done, fail) => {
    server.once('error', fail)
    server.listen(port, host, () => {
      const origin = `http://${host}:${server.address().port}`
      done({ origin, url: origin + base, close: () => new Promise((r) => server.close(r)) })
    })
  })
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const i = process.argv.indexOf('--port')
  const port = i > -1 ? Number(process.argv[i + 1]) : 4173
  const { url } = await startServer({ port })
  console.log(`Serving dist/ at ${url}`)
}
