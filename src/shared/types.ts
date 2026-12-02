export interface User {
  id: string
  name: string
  phone: string
  email: string
  created_at: string
}

export interface Session {
  token: string
  user_id: string
  created_at: string
  expires_at: string
}

export type AuthResult =
  | { success: true; user: User; sessionToken: string }
  | { success: false; error: string }

export interface Song {
  id: string
  user_id: string
  file_name: string
  file_path: string
  file_size: number
  duration_seconds: number | null
  artist: string | null
  album: string | null
  album_art_path: string | null
  status: 'available' | 'missing'
  import_order: number
  manual_order: number | null
  imported_at: string
}

export type ImportResult =
  | { success: true; imported: Song[]; skipped: number }
  | { success: false; error: string }

export type SortMode = 'alphabetical' | 'added' | 'manual'

export interface Playlist {
  id: string
  user_id: string
  name: string
  created_at: string
  updated_at: string
}

export interface PlaylistWithSongs extends Playlist {
  songs: Song[]
}

export type PlaybackMode = 'normal' | 'all' | 'loop' | 'loop-one' | 'shuffle'

export type ThemeMode = 'light' | 'dark'
export type AudioStyle = 'plain' | 'echo' | 'beat'

export interface UserSettings {
  user_id: string
  theme: ThemeMode
  audio_style: AudioStyle
}