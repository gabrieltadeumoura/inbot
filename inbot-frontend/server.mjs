import http from 'node:http'
import { Readable } from 'node:stream'
import { readFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import server from './dist/server/server.js'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const HOST = process.env.HOST ?? '0.0.0.0'
const PORT = Number(process.env.PORT ?? process.env.FRONTEND_PORT ?? 3000)

const MIME_TYPES = {
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.txt': 'text/plain',
  '.html': 'text/html',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
}

const mapHeaders = (headers) => {
  const normalized = new Map()
  headers.forEach((value, key) => {
    const lowerKey = key.toLowerCase()
    const previous = normalized.get(lowerKey)
    if (previous) {
      normalized.set(
        lowerKey,
        Array.isArray(previous) ? [...previous, value] : [previous, value],
      )
    } else {
      normalized.set(lowerKey, value)
    }
  })
  return normalized
}

const createRequest = (req) => {
  const protocol = req.headers['x-forwarded-proto'] ?? 'http'
  const hostHeader = req.headers.host ?? `${HOST}:${PORT}`
  const url = new URL(req.url ?? '/', `${protocol}://${hostHeader}`)

  const headers = new Headers()
  for (const [key, value] of Object.entries(req.headers)) {
    if (value == null) continue
    if (Array.isArray(value)) {
      value.forEach((item) => headers.append(key, item))
    } else {
      headers.set(key, value)
    }
  }

  const body =
    req.method === 'GET' || req.method === 'HEAD'
      ? undefined
      : Readable.toWeb(req)

  return new Request(url, {
    method: req.method,
    headers,
    body,
  })
}

const serverHandler = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`)
    const pathname = url.pathname

    if (
      pathname.startsWith('/assets/') ||
      pathname === '/robots.txt' ||
      pathname === '/manifest.json'
    ) {
      try {
        const filePath = join(__dirname, 'dist/client', pathname)
        const content = await readFile(filePath)
        const ext = extname(pathname)
        const mimeType = MIME_TYPES[ext] || 'application/octet-stream'

        res.statusCode = 200
        res.setHeader('Content-Type', mimeType)
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        res.end(content)
        return
      } catch (error) {
        res.statusCode = 404
        res.setHeader('Content-Type', 'text/plain')
        res.end('Not Found')
        return
      }
    }

    const request = createRequest(req)
    const response = await server.fetch(request)

    res.statusCode = response.status

    const headerMap = mapHeaders(response.headers)
    for (const [key, value] of headerMap) {
      res.setHeader(key, value)
    }

    if (!response.body) {
      res.end()
      return
    }

    const nodeStream = Readable.fromWeb(response.body)
    nodeStream.on('error', (error) => {
      console.error('Response stream error', error)
      if (!res.headersSent) {
        res.statusCode = 500
      }
      res.end()
    })
    nodeStream.pipe(res)
  } catch (error) {
    console.error('Frontend server error', error)
    if (!res.headersSent) {
      res.statusCode = 500
      res.setHeader('Content-Type', 'text/plain')
    }
    res.end('Internal Server Error')
  }
})

serverHandler.listen(PORT, HOST, () => {
  console.info(`Frontend SSR listening on http://${HOST}:${PORT}`)
})
