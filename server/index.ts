import { createServer } from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { AlbumChanges, NewAlbum } from '../src/types/album.ts'
import { invalidAlbumField } from './album-fields.ts'
import {
  createAlbum, createCollection, deleteAlbum, findCollection, getAlbum, listAlbums, updateAlbum,
} from './catalog.ts'

const host = '127.0.0.1'
const port = Number(process.env.PORT ?? 3001)
const cookieName = 'soundshelf_demo'

function sendJson(response: ServerResponse, status: number, data: unknown) {
  response.writeHead(status, { 'Content-Type': 'application/json' })
  response.end(JSON.stringify(data))
}

function getCollectionId(request: IncomingMessage, response: ServerResponse) {
  const cookie = request.headers.cookie?.split(';')
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${cookieName}=`))
  const existingId = findCollection(cookie?.slice(cookieName.length + 1))

  if (existingId) {
    return existingId
  }

  const id = createCollection()
  response.setHeader('Set-Cookie', `${cookieName}=${id}; Path=/api; HttpOnly; SameSite=Lax`)
  return id
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = []
  let length = 0

  for await (const chunk of request as AsyncIterable<Buffer>) {
    length += chunk.length
    if (length <= 64 * 1024) {
      chunks.push(chunk)
    }
  }

  if (length > 64 * 1024) {
    throw new Error('Album data exceeds 64 KiB')
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

async function handleRequest(request: IncomingMessage, response: ServerResponse) {
  response.setHeader('Cache-Control', 'no-store')
  const url = new URL(request.url ?? '/', `http://${host}`)
  const match = /^\/api\/albums(?:\/([^/]+))?$/.exec(url.pathname)

  if (!match) {
    return sendJson(response, 404, { message: 'Route not found' })
  }

  let id
  try {
    id = match[1] && decodeURIComponent(match[1])
  } catch {
    return sendJson(response, 400, { message: 'Invalid album id' })
  }

  const allowed = id ? ['GET', 'PATCH', 'DELETE'] : ['GET', 'POST']
  if (!allowed.includes(request.method ?? '')) {
    response.setHeader('Allow', allowed.join(', '))
    return sendJson(response, 405, { message: 'Method not allowed' })
  }

  let fields: unknown
  if (request.method === 'POST' || request.method === 'PATCH') {
    if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return sendJson(response, 415, { message: 'Expected application/json' })
    }

    try {
      fields = await readJson(request)
    } catch (error) {
      const message = error instanceof SyntaxError ? 'Invalid JSON' : error instanceof Error ? error.message : 'Could not read album data'
      return sendJson(response, 400, { message })
    }

    const validationError = invalidAlbumField(fields, { partial: request.method === 'PATCH' })
    if (validationError) {
      return sendJson(response, 400, { message: validationError })
    }
  }

  const collectionId = getCollectionId(request, response)

  if (!id) {
    return request.method === 'POST'
      ? sendJson(response, 201, createAlbum(collectionId, fields as NewAlbum))
      : sendJson(response, 200, listAlbums(collectionId, url.searchParams.get('status')))
  }

  const album = getAlbum(collectionId, id)
  if (!album) {
    return sendJson(response, 404, { message: 'Album not found' })
  }

  switch (request.method) {
    case 'GET':
      return sendJson(response, 200, album)
    case 'PATCH':
      return sendJson(response, 200, updateAlbum(collectionId, album, fields as AlbumChanges))
    case 'DELETE':
      deleteAlbum(collectionId, id)
      response.writeHead(204)
      response.end()
  }
}

const server = createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    console.error(error)
    sendJson(response, 500, { message: 'Internal server error' })
  })
})

server.listen(port, host, () => {
  const address = server.address()
  if (address && typeof address === 'object') {
    console.log(`SoundShelf API: http://${host}:${address.port}/api/albums`)
  }
})
