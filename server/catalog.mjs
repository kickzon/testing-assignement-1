import { DatabaseSync } from 'node:sqlite'

const database = new DatabaseSync(':memory:')

database.exec(`
  CREATE TABLE albums (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL
  )
`)

const timestamp = '2026-01-01T00:00:00.000Z'
const demoAlbums = [
  {
    id: 'demo-aurora-lines',
    title: 'Aurora Lines',
    subtitle: 'Northbound Static',
    category: 'Ambient',
    status: 'Listening',
    rating: null,
    imageUrl: '',
    notes: '',
    tags: ['ambient'],
    date: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  },
  {
    id: 'demo-paper-skies',
    title: 'Paper Skies',
    subtitle: 'Minor Harbors',
    category: 'Indie',
    status: 'Listened',
    rating: 4,
    imageUrl: '',
    notes: '',
    tags: ['indie'],
    date: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  },
]

const insertAlbum = database.prepare('INSERT INTO albums (id, data) VALUES (?, ?)')

for (const album of demoAlbums) {
  insertAlbum.run(album.id, JSON.stringify(album))
}

const selectAlbums = database.prepare('SELECT data FROM albums ORDER BY id')
const selectAlbumsByStatus = database.prepare(`
  SELECT data FROM albums WHERE json_extract(data, '$.status') = ? ORDER BY id
`)

export function listAlbums(status) {
  const rows = status === null ? selectAlbums.all() : selectAlbumsByStatus.all(status)
  return rows.map(({ data }) => JSON.parse(data))
}
