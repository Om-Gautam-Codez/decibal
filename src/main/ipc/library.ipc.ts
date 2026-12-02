import { ipcMain, BrowserWindow } from 'electron'
import { IPC_CHANNELS } from '../../shared/ipc-channels'
import {
  selectFiles,
  selectFolder,
  getUserSongs,
  updateUserSongManualOrder,
  checkSongsAvailability
} from '../services/library.service'
import type { ImportResult, Song } from '../../shared/types'

export function registerLibraryIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.LIBRARY_IMPORT_FILES, async (event, user_id: string): Promise<ImportResult> => {
    const window = BrowserWindow.fromWebContents(event.sender)
    if (!window) return { success: false, error: 'Window not found' }
    return selectFiles(user_id, window)
  })

  ipcMain.handle(IPC_CHANNELS.LIBRARY_IMPORT_FOLDER, async (event, user_id: string): Promise<ImportResult> => {
    const window = BrowserWindow.fromWebContents(event.sender)
    if (!window) return { success: false, error: 'Window not found' }
    return selectFolder(user_id, window)
  })

  ipcMain.handle(IPC_CHANNELS.LIBRARY_GET_SONGS, (_event, user_id: string): Song[] => {
    return getUserSongs(user_id)
  })

  ipcMain.handle(IPC_CHANNELS.LIBRARY_UPDATE_MANUAL_ORDER, (_event, user_id: string, songIdsInOrder: string[]): void => {
    updateUserSongManualOrder(user_id, songIdsInOrder)
  })

  ipcMain.handle(IPC_CHANNELS.LIBRARY_CHECK_AVAILABILITY, (_event, user_id: string): Song[] => {
    return checkSongsAvailability(user_id)
  })
}