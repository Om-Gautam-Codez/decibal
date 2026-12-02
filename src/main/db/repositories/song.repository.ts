import { randomUUID } from 'crypto'
import { getDb, saveDatabase } from '../database'
import type { Song } from '../../../shared/types'

interface CreateSongParams {
  user_id: string
  file_name: string
  file_path: string
  file_size: number
  duration_seconds: number | null
  artist: string | null
  album: string | null
  album_art_path: string | null
  import_order: number
}

interface SongRow {
  id: string
  user_id: string
  file_name: string
  file_path: string
  file_size: number | null
  duration_seconds: number | null
  artist: string | null
  album: string | null
  album_art_path: string | null
  status: string
  import_order: number
  manual_order: number | null
  imported_at: string
}

function mapSongRow(row: SongRow): Song {
  return {
    id: row.id,
    user_id: row.user_id,
    file_name: row.file_name,
    file_path: row.file_path,
    file_size: row.file_size ?? 0,
    duration_seconds: row.duration_seconds,
    artist: row.artist,
    album: row.album,
    album_art_path: row.album_art_path,
    status: row.status as 'available' | 'missing',
    import_order: row.import_order,
    manual_order: row.manual_order,
    imported_at: row.imported_at
  }
}

export function createSong(params: CreateSongParams): Song {
  const db = getDb()
  const id = randomUUID()
  const imported_at = new Date().toISOString()

  db.run(
    `INSERT INTO songs (id, user_id, file_name, file_path, file_size, duration_seconds, artist, album, album_art_path, status, import_order, imported_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?, ?)`,
    [
      id,
      params.user_id,
      params.file_name,
      params.file_path,
      params.file_size,
      params.duration_seconds,
      params.artist,
      params.album,
      params.album_art_path,
      params.import_order,
      imported_at
    ]
  )

  saveDatabase()

  return {
    id,
    user_id: params.user_id,
    file_name: params.file_name,
    file_path: params.file_path,
    file_size: params.file_size,
    duration_seconds: params.duration_seconds,
    artist: params.artist,
    album: params.album,
    album_art_path: params.album_art_path,
    status: 'available',
    import_order: params.import_order,
    manual_order: null,
    imported_at
  }
}

export function getSongsByUser(user_id: string): Song[] {
  const db = getDb()
  const stmt = db.prepare(
    'SELECT id, user_id, file_name, file_path, file_size, duration_seconds, artist, album, album_art_path, status, import_order, manual_order, imported_at FROM songs WHERE user_id = ? ORDER BY import_order ASC'
  )
  stmt.bind([user_id])

  const songs: Song[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject() as unknown as SongRow
    songs.push(mapSongRow(row))
  }
  stmt.free()

  return songs
}

export function getSongByUserAndPath(user_id: string, file_path: string): Song | null {
  const db = getDb()
  const stmt = db.prepare(
    'SELECT id, user_id, file_name, file_path, file_size, duration_seconds, artist, album, album_art_path, status, import_order, manual_order, imported_at FROM songs WHERE user_id = ? AND file_path = ?'
  )
  stmt.bind([user_id, file_path])

  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as SongRow
    stmt.free()
    return mapSongRow(row)
  }

  stmt.free()
  return null
}

export function getSongById(id: string): Song | null {
  const db = getDb()
  const stmt = db.prepare(
    'SELECT id, user_id, file_name, file_path, file_size, duration_seconds, artist, album, album_art_path, status, import_order, manual_order, imported_at FROM songs WHERE id = ?'
  )
  stmt.bind([id])

  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as SongRow
    stmt.free()
    return mapSongRow(row)
  }

  stmt.free()
  return null
}

export function getNextImportOrder(user_id: string): number {
  const db = getDb()
  const stmt = db.prepare('SELECT COALESCE(MAX(import_order), 0) + 1 AS next_order FROM songs WHERE user_id = ?')
  stmt.bind([user_id])
  if (stmt.step()) {
    const row = stmt.getAsObject() as { next_order: number }
    stmt.free()
    return row.next_order
  }
  stmt.free()
  return 1
}

export function updateManualOrder(user_id: string, songIdsInOrder: string[]): void {
  const db = getDb()
  const updateStmt = db.prepare('UPDATE songs SET manual_order = ? WHERE id = ? AND user_id = ?')

  songIdsInOrder.forEach((songId, index) => {
    updateStmt.run([index, songId, user_id])
  })

  saveDatabase()
}

export function updateSongStatus(songId: string, status: 'available' | 'missing'): void {
  const db = getDb()
  db.run('UPDATE songs SET status = ? WHERE id = ?', [status, songId])
  saveDatabase()
}