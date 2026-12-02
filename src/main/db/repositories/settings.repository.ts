import { getDb, saveDatabase } from '../database'
import type { UserSettings, ThemeMode, AudioStyle } from '../../../shared/types'

interface SettingsRow {
  user_id: string
  theme: string
  audio_style: string
}

function mapSettings(row: SettingsRow): UserSettings {
  return {
    user_id: row.user_id,
    theme: row.theme as ThemeMode,
    audio_style: row.audio_style as AudioStyle
  }
}

export function getSettings(user_id: string): UserSettings {
  const db = getDb()
  const stmt = db.prepare('SELECT user_id, theme, audio_style FROM settings WHERE user_id = ?')
  stmt.bind([user_id])

  let settings: UserSettings = { user_id, theme: 'light', audio_style: 'plain' }

  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as SettingsRow
    settings = mapSettings(row)
  }
  stmt.free()

  // If no settings row exists, create default
  if (!settings.user_id) {
    createDefaultSettings(user_id)
    settings = { user_id, theme: 'light', audio_style: 'plain' }
  }

  return settings
}

function createDefaultSettings(user_id: string): void {
  const db = getDb()
  db.run(
    'INSERT OR IGNORE INTO settings (user_id, theme, audio_style) VALUES (?, ?, ?)',
    [user_id, 'light', 'plain']
  )
  saveDatabase()
}

export function updateSettings(user_id: string, theme: ThemeMode, audioStyle: AudioStyle): void {
  const db = getDb()
  db.run(
    'INSERT INTO settings (user_id, theme, audio_style) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET theme = ?, audio_style = ?',
    [user_id, theme, audioStyle, theme, audioStyle]
  )
  saveDatabase()
}