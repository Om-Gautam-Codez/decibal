import { ipcMain } from 'electron'
import { IPC_CHANNELS } from '../../shared/ipc-channels'
import type { UserSettings, ThemeMode, AudioStyle } from '../../shared/types'
import { getUserSettings, updateUserSettings } from '../services/settings.service'

export function registerSettingsIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, (_event, user_id: string): UserSettings => {
    return getUserSettings(user_id)
  })

  ipcMain.handle(IPC_CHANNELS.SETTINGS_UPDATE, (_event, user_id: string, theme: ThemeMode, audioStyle: AudioStyle): void => {
    updateUserSettings(user_id, theme, audioStyle)
  })
}