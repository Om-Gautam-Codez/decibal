import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS } from '../shared/ipc-channels'
import type {
  AuthResult,
  ImportResult,
  Song,
  Playlist,
  PlaylistWithSongs,
  UserSettings,
  ThemeMode,
  AudioStyle
} from '../shared/types'

const authApi = {
  register: (params: { name: string; phone: string; email: string; password: string }): Promise<AuthResult> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_REGISTER, params),
  login: (credentials: { name: string; password: string }): Promise<AuthResult> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_LOGIN, credentials),
  logout: (token: string): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_LOGOUT, token),
  signout: (token: string): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_SIGNOUT, token),
  checkSession: (token: string | null): Promise<AuthResult | { success: false; error: string }> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_CHECK_SESSION, token)
}

const libraryApi = {
  importFiles: (user_id: string): Promise<ImportResult> =>
    ipcRenderer.invoke(IPC_CHANNELS.LIBRARY_IMPORT_FILES, user_id),
  importFolder: (user_id: string): Promise<ImportResult> =>
    ipcRenderer.invoke(IPC_CHANNELS.LIBRARY_IMPORT_FOLDER, user_id),
  getSongs: (user_id: string): Promise<Song[]> =>
    ipcRenderer.invoke(IPC_CHANNELS.LIBRARY_GET_SONGS, user_id),
  updateManualOrder: (user_id: string, songIdsInOrder: string[]): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.LIBRARY_UPDATE_MANUAL_ORDER, user_id, songIdsInOrder),
  checkAvailability: (user_id: string): Promise<Song[]> =>
    ipcRenderer.invoke(IPC_CHANNELS.LIBRARY_CHECK_AVAILABILITY, user_id)
}

const playlistApi = {
  create: (user_id: string, name: string): Promise<Playlist> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYLIST_CREATE, user_id, name),
  rename: (user_id: string, playlist_id: string, newName: string): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYLIST_RENAME, user_id, playlist_id, newName),
  delete: (user_id: string, playlist_id: string): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYLIST_DELETE, user_id, playlist_id),
  getAll: (user_id: string): Promise<Playlist[]> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYLIST_GET_ALL, user_id),
  getSongs: (user_id: string, playlist_id: string): Promise<PlaylistWithSongs | null> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYLIST_GET_SONGS, user_id, playlist_id),
  addSong: (user_id: string, playlist_id: string, song_id: string): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYLIST_ADD_SONG, user_id, playlist_id, song_id),
  removeSong: (user_id: string, playlist_id: string, song_id: string): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYLIST_REMOVE_SONG, user_id, playlist_id, song_id),
  reorder: (user_id: string, playlist_id: string, songIdsInOrder: string[]): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYLIST_REORDER, user_id, playlist_id, songIdsInOrder)
}

const settingsApi = {
  get: (user_id: string): Promise<UserSettings> =>
    ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET, user_id),
  update: (user_id: string, theme: ThemeMode, audioStyle: AudioStyle): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_UPDATE, user_id, theme, audioStyle)
}

contextBridge.exposeInMainWorld('decibal', {
  auth: authApi,
  library: libraryApi,
  playlist: playlistApi,
  settings: settingsApi,
  stage: 10
})