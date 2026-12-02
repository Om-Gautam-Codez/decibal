import { randomUUID } from 'crypto'
import { getDb, saveDatabase } from '../database'
import type { Playlist, Song } from '../../../shared/types'

interface PlaylistRow {
  id: string
  user_id: string
  name: string
  created_at: string
  updated_at: string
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

function mapPlaylistRow(row: PlaylistRow): Playlist {
  return {
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    created_at: row.created_at,
    updated_at: row.updated_at
  }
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

export function createPlaylist(user_id: string, name: string): Playlist {
  const db = getDb()
  const id = randomUUID()
  const now = new Date().toISOString()

  db.run(
    `INSERT INTO playlists (id, user_id, name, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?)`,
    [id, user_id, name, now, now]
  )
  saveDatabase()

  return {
    id,
    user_id,
    name,
    created_at: now,
    updated_at: now
  }
}

export function renamePlaylist(playlist_id: string, user_id: string, newName: string): void {
  const db = getDb()
  const updated_at = new Date().toISOString()
  db.run(
    'UPDATE playlists SET name = ?, updated_at = ? WHERE id = ? AND user_id = ?',
    [newName, updated_at, playlist_id, user_id]
  )
  saveDatabase()
}

export function deletePlaylist(playlist_id: string, user_id: string): void {
  const db = getDb()
  db.run('DELETE FROM playlists WHERE id = ? AND user_id = ?', [playlist_id, user_id])
  saveDatabase()
}

export function getPlaylistsByUser(user_id: string): Playlist[] {
  const db = getDb()
  const stmt = db.prepare(
    'SELECT id, user_id, name, created_at, updated_at FROM playlists WHERE user_id = ? ORDER BY created_at ASC'
  )
  stmt.bind([user_id])

  const playlists: Playlist[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject() as unknown as PlaylistRow
    playlists.push(mapPlaylistRow(row))
  }
  stmt.free()
  return playlists
}

export function getPlaylistById(playlist_id: string): Playlist | null {
  const db = getDb()
  const stmt = db.prepare(
    'SELECT id, user_id, name, created_at, updated_at FROM playlists WHERE id = ?'
  )
  stmt.bind([playlist_id])

  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as PlaylistRow
    stmt.free()
    return mapPlaylistRow(row)
  }
  stmt.free()
  return null
}

export function getSongsInPlaylist(playlist_id: string): Song[] {
  const db = getDb()
  const stmt = db.prepare(
    `SELECT s.id, s.user_id, s.file_name, s.file_path, s.file_size, s.duration_seconds,
            s.artist, s.album, s.album_art_path, s.status, s.import_order, s.manual_order, s.imported_at
     FROM songs s
     INNER JOIN playlist_songs ps ON s.id = ps.song_id
     WHERE ps.playlist_id = ?
     ORDER BY ps.position ASC`
  )
  stmt.bind([playlist_id])

  const songs: Song[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject() as unknown as SongRow
    songs.push(mapSongRow(row))
  }
  stmt.free()
  return songs
}

export function addSongToPlaylist(playlist_id: string, song_id: string): void {
  const db = getDb()
  // Get next position
  const posStmt = db.prepare(
    'SELECT COALESCE(MAX(position), 0) + 1 AS next_pos FROM playlist_songs WHERE playlist_id = ?'
  )
  posStmt.bind([playlist_id])
  let nextPos = 1
  if (posStmt.step()) {
    const row = posStmt.getAsObject() as { next_pos: number }
    nextPos = row.next_pos
  }
  posStmt.free()

  const added_at = new Date().toISOString()
  db.run(
    'INSERT INTO playlist_songs (playlist_id, song_id, position, added_at) VALUES (?, ?, ?, ?)',
    [playlist_id, song_id, nextPos, added_at]
  )
  saveDatabase()
}

export function removeSongFromPlaylist(playlist_id: string, song_id: string): void {
  const db = getDb()
  db.run('DELETE FROM playlist_songs WHERE playlist_id = ? AND song_id = ?', [playlist_id, song_id])
  saveDatabase()
}

export function reorderPlaylistSongs(playlist_id: string, songIdsInOrder: string[]): void {
  const db = getDb()
  const updateStmt = db.prepare('UPDATE playlist_songs SET position = ? WHERE playlist_id = ? AND song_id = ?')

  songIdsInOrder.forEach((songId, index) => {
    updateStmt.run([index, playlist_id, songId])
  })
  saveDatabase()
}

export function isSongInPlaylist(playlist_id: string, song_id: string): boolean {
  const db = getDb()
  const stmt = db.prepare('SELECT 1 FROM playlist_songs WHERE playlist_id = ? AND song_id = ?')
  stmt.bind([playlist_id, song_id])
  const exists = stmt.step()
  stmt.free()
  return exists
}