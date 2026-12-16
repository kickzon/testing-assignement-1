import { createServer } from 'node:http'
import { listAlbums } from './catalog.mjs'

const host = '127.0.0.1'
const port = Number(process.env.PORT ?? 3001)

const server = createServer((request, response) => {
  const url = new URL(request.url, `http://${host}`)

  if (url.pathname !== '/api/albums') {
    response.writeHead(404, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ message: 'Route not found' }))
    return
  }

  if (request.method !== 'GET') {
    response.writeHead(405, { Allow: 'GET', 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ message: 'Method not allowed' }))
    return
  }

  response.writeHead(200, { 'Content-Type': 'application/json' })
  response.end(JSON.stringify(listAlbums(url.searchParams.get('status'))))
})

server.listen(port, host, () => {
  console.log(`SoundShelf API: http://${host}:${server.address().port}/api/albums`)
})
