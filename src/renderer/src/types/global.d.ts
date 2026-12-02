import type { AuthResult, ImportResult, Song, Playlist, PlaylistWithSongs, UserSettings, ThemeMode, AudioStyle } from '../../../shared/types'

export {}

declare global {
  interface Window {
    decibal: {
      auth: {
        register: (params: { name: string; phone: string; email: string; password: string }) => Promise<AuthResult>
        login: (credentials: { name: string; password: string }) => Promise<AuthResult>
        logout: (token: string) => Promise<void>
        signout: (token: string) => Promise<void>
        checkSession: (token: string | null) => Promise<AuthResult | { success: false; error: string }>
      }
      library: {
        importFiles: (user_id: string) => Promise<ImportResult>
        importFolder: (user_id: string) => Promise<ImportResult>
        getSongs: (user_id: string) => Promise<Song[]>
        updateManualOrder: (user_id: string, songIdsInOrder: string[]) => Promise<void>
        checkAvailability: (user_id: string) => Promise<Song[]>
      }
      playlist: {
        create: (user_id: string, name: string) => Promise<Playlist>
        rename: (user_id: string, playlist_id: string, newName: string) => Promise<void>
        delete: (user_id: string, playlist_id: string) => Promise<void>
        getAll: (user_id: string) => Promise<Playlist[]>
        getSongs: (user_id: string, playlist_id: string) => Promise<PlaylistWithSongs | null>
        addSong: (user_id: string, playlist_id: string, song_id: string) => Promise<void>
        removeSong: (user_id: string, playlist_id: string, song_id: string) => Promise<void>
        reorder: (user_id: string, playlist_id: string, songIdsInOrder: string[]) => Promise<void>
      }
      settings: {
        get: (user_id: string) => Promise<UserSettings>
        update: (user_id: string, theme: ThemeMode, audioStyle: AudioStyle) => Promise<void>
      }
      stage: number
    }
  }
}