import { dialog, BrowserWindow } from 'electron'
import { promises as fs, existsSync } from 'fs'
import { join, extname, basename } from 'path'
import { SUPPORTED_AUDIO_EXTENSIONS, MAX_FOLDER_SCAN_DEPTH } from '../../shared/constants'
import type { ImportResult, Song } from '../../shared/types'
import {
  createSong,
  getSongsByUser,
  getSongByUserAndPath,
  getNextImportOrder,
  updateManualOrder,
  updateSongStatus
} from '../db/repositories/song.repository'
import { extractMetadata } from './metadata.service'

export async function selectFiles(user_id: string, parentWindow: BrowserWindow): Promise<ImportResult> {
  const result = await dialog.showOpenDialog(parentWindow, {
    title: 'Select Music Files',
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'MP3 Files', extensions: ['mp3'] }
    ]
  })

  if (result.canceled || result.filePaths.length === 0) {
    return { success: true, imported: [], skipped: 0 }
  }

  return importFiles(user_id, result.filePaths)
}

export async function selectFolder(user_id: string, parentWindow: BrowserWindow): Promise<ImportResult> {
  const result = await dialog.showOpenDialog(parentWindow, {
    title: 'Select Music Folder',
    properties: ['openDirectory']
  })

  if (result.canceled || result.filePaths.length === 0) {
    return { success: true, imported: [], skipped: 0 }
  }

  const folderPath = result.filePaths[0]
  const filePaths = await scanFolderForAudio(folderPath)
  return importFiles(user_id, filePaths)
}

async function scanFolderForAudio(folderPath: string): Promise<string[]> {
  const audioFiles: string[] = []

  async function walk(dir: string, depth: number): Promise<void> {
    if (depth > MAX_FOLDER_SCAN_DEPTH) return

    try {
      const entries = await fs.readdir(dir, { withFileTypes: true })
      for (const entry of entries) {
        const fullPath = join(dir, entry.name)
        if (entry.isDirectory()) {
          await walk(fullPath, depth + 1)
        } else if (entry.isFile()) {
          const ext = extname(entry.name).toLowerCase()
          if (SUPPORTED_AUDIO_EXTENSIONS.includes(ext)) {
            audioFiles.push(fullPath)
          }
        }
      }
    } catch (error) {
      // Ignore inaccessible folders
    }
  }

  await walk(folderPath, 0)
  return audioFiles
}

async function importFiles(user_id: string, filePaths: string[]): Promise<ImportResult> {
  const imported: Song[] = []
  let skipped = 0

  let nextOrder = getNextImportOrder(user_id)

  for (const filePath of filePaths) {
    const existing = getSongByUserAndPath(user_id, filePath)
    if (existing) {
      skipped++
      continue
    }

    try {
      const stats = await fs.stat(filePath)
      if (!stats.isFile()) {
        skipped++
        continue
      }
    } catch {
      skipped++
      continue
    }

    const ext = extname(filePath).toLowerCase()
    if (!SUPPORTED_AUDIO_EXTENSIONS.includes(ext)) {
      skipped++
      continue
    }

    const metadata = await extractMetadata(filePath)

    const song = createSong({
      user_id,
      file_name: basename(filePath),
      file_path: filePath,
      file_size: metadata.file_size,
      duration_seconds: metadata.duration_seconds,
      artist: metadata.artist,
      album: metadata.album,
      album_art_path: null,
      import_order: nextOrder++
    })

    imported.push(song)
  }

  return { success: true, imported, skipped }
}

export function getUserSongs(user_id: string): Song[] {
  return getSongsByUser(user_id)
}

export function updateUserSongManualOrder(user_id: string, songIdsInOrder: string[]): void {
  const songs = getSongsByUser(user_id)
  const userSongIds = new Set(songs.map((s) => s.id))
  const validIds = songIdsInOrder.filter((id) => userSongIds.has(id))

  if (validIds.length === songIdsInOrder.length) {
    updateManualOrder(user_id, songIdsInOrder)
  }
}

export function checkSongsAvailability(user_id: string): Song[] {
  const songs = getSongsByUser(user_id)

  for (const song of songs) {
    const fileExists = existsSync(song.file_path)
    const newStatus = fileExists ? 'available' : 'missing'
    if (newStatus !== song.status) {
      updateSongStatus(song.id, newStatus)
      song.status = newStatus
    }
  }

  return songs
}