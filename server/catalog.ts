import { randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import type { Album, AlbumChanges, NewAlbum } from '../src/types/album.ts'

const database = new DatabaseSync(':memory:')

database.exec(`
  CREATE TABLE collections (id TEXT PRIMARY KEY);
  CREATE TABLE albums (
    collection_id TEXT NOT NULL REFERENCES collections(id),
    id TEXT NOT NULL,
    data TEXT NOT NULL,
    PRIMARY KEY (collection_id, id)
  );
`)

const timestamp = '2026-01-01T00:00:00.000Z'
const demoAlbums: Album[] = [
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

const selectCollection = database.prepare('SELECT id FROM collections WHERE id = ?')
const insertCollection = database.prepare('INSERT INTO collections (id) VALUES (?)')
const insertAlbum = database.prepare('INSERT INTO albums VALUES (?, ?, ?)')
const selectAlbum = database.prepare('SELECT data FROM albums WHERE collection_id = ? AND id = ?')
const selectAlbums = database.prepare('SELECT data FROM albums WHERE collection_id = ? ORDER BY id')
const selectAlbumsByStatus = database.prepare(`
  SELECT data FROM albums
  WHERE collection_id = ? AND json_extract(data, '$.status') = ?
  ORDER BY id
`)
const updateAlbumRow = database.prepare('UPDATE albums SET data = ? WHERE collection_id = ? AND id = ?')
const deleteAlbumRow = database.prepare('DELETE FROM albums WHERE collection_id = ? AND id = ?')

export function findCollection(id: string | undefined) {
  return id && selectCollection.get(id) ? id : undefined
}

export function createCollection() {
  const id = randomUUID()
  database.exec('BEGIN')
  try {
    insertCollection.run(id)
    for (const album of demoAlbums) {
      insertAlbum.run(id, album.id, JSON.stringify(album))
    }
    database.exec('COMMIT')
    return id
  } catch (error) {
    database.exec('ROLLBACK')
    throw error
  }
}

export function listAlbums(collectionId: string, status: string | null): Album[] {
  const rows = status === null
    ? selectAlbums.all(collectionId)
    : selectAlbumsByStatus.all(collectionId, status)
  return rows.map(({ data }) => JSON.parse(String(data)))
}

export function getAlbum(collectionId: string, id: string): Album | null {
  const row = selectAlbum.get(collectionId, id)
  return row ? JSON.parse(String(row.data)) : null
}

export function createAlbum(collectionId: string, fields: NewAlbum): Album {
  const now = new Date().toISOString()
  const album = { ...fields, id: randomUUID(), createdAt: now, updatedAt: now }
  insertAlbum.run(collectionId, album.id, JSON.stringify(album))
  return album
}

export function updateAlbum(collectionId: string, album: Album, fields: AlbumChanges): Album {
  const updated = { ...album, ...fields, updatedAt: new Date().toISOString() }
  updateAlbumRow.run(JSON.stringify(updated), collectionId, album.id)
  return updated
}

export function deleteAlbum(collectionId: string, id: string) {
  deleteAlbumRow.run(collectionId, id)
}
