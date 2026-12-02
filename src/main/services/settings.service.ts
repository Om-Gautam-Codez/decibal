import type { UserSettings, ThemeMode, AudioStyle } from '../../shared/types'
import { getSettings, updateSettings } from '../db/repositories/settings.repository'

export function getUserSettings(user_id: string): UserSettings {
  return getSettings(user_id)
}

export function updateUserSettings(user_id: string, theme: ThemeMode, audioStyle: AudioStyle): void {
  updateSettings(user_id, theme, audioStyle)
}