import { protocol } from 'electron'
import { existsSync } from 'fs'
import { getSongById } from '../db/repositories/song.repository'

export function registerMediaProtocolHandler(): void {
  protocol.registerFileProtocol('decibal-file', (request, callback) => {
    try {
      const url = new URL(request.url)
      // Expected URL: decibal-file://song/<songId>
      const parts = url.pathname.split('/').filter(Boolean)
      if (parts.length !== 2 || parts[0] !== 'song') {
        callback({ error: -2 }) // FILE_NOT_FOUND
        return
      }

      const songId = parts[1]
      const song = getSongById(songId)
      if (!song || song.status !== 'available' || !existsSync(song.file_path)) {
        callback({ error: -2 })
        return
      }

      callback({ path: song.file_path })
    } catch (error) {
      callback({ error: -2 })
    }
  })
}