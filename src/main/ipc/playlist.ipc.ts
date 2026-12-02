import { ipcMain } from 'electron'
import { IPC_CHANNELS } from '../../shared/ipc-channels'
import type { Playlist, PlaylistWithSongs } from '../../shared/types'
import {
  createUserPlaylist,
  renameUserPlaylist,
  deleteUserPlaylist,
  getUserPlaylists,
  getPlaylistWithSongs,
  addSongToUserPlaylist,
  removeSongFromUserPlaylist,
  reorderUserPlaylistSongs
} from '../services/playlist.service'

export function registerPlaylistIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.PLAYLIST_CREATE, (_event, user_id: string, name: string): Playlist => {
    try {
      return createUserPlaylist(user_id, name)
    } catch (error) {
      throw error
    }
  })

  ipcMain.handle(IPC_CHANNELS.PLAYLIST_RENAME, (_event, user_id: string, playlist_id: string, newName: string): void => {
    renameUserPlaylist(user_id, playlist_id, newName)
  })

  ipcMain.handle(IPC_CHANNELS.PLAYLIST_DELETE, (_event, user_id: string, playlist_id: string): void => {
    deleteUserPlaylist(user_id, playlist_id)
  })

  ipcMain.handle(IPC_CHANNELS.PLAYLIST_GET_ALL, (_event, user_id: string): Playlist[] => {
    return getUserPlaylists(user_id)
  })

  ipcMain.handle(IPC_CHANNELS.PLAYLIST_GET_SONGS, (_event, user_id: string, playlist_id: string): PlaylistWithSongs | null => {
    return getPlaylistWithSongs(user_id, playlist_id)
  })

  ipcMain.handle(IPC_CHANNELS.PLAYLIST_ADD_SONG, (_event, user_id: string, playlist_id: string, song_id: string): void => {
    addSongToUserPlaylist(user_id, playlist_id, song_id)
  })

  ipcMain.handle(IPC_CHANNELS.PLAYLIST_REMOVE_SONG, (_event, user_id: string, playlist_id: string, song_id: string): void => {
    removeSongFromUserPlaylist(user_id, playlist_id, song_id)
  })

  ipcMain.handle(IPC_CHANNELS.PLAYLIST_REORDER, (_event, user_id: string, playlist_id: string, songIdsInOrder: string[]): void => {
    reorderUserPlaylistSongs(user_id, playlist_id, songIdsInOrder)
  })
}