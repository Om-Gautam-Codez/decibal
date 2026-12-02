import { ipcMain } from 'electron'
import { IPC_CHANNELS } from '../../shared/ipc-channels'
import { register, login, logout, signout, checkSession } from '../services/auth.service'
import type { AuthResult } from '../../shared/types'

export function registerAuthIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.AUTH_REGISTER, (_event, params: { name: string; phone: string; email: string; password: string }): AuthResult => {
    return register(params)
  })

  ipcMain.handle(IPC_CHANNELS.AUTH_LOGIN, (_event, credentials: { name: string; password: string }): AuthResult => {
    return login(credentials.name, credentials.password)
  })

  ipcMain.handle(IPC_CHANNELS.AUTH_LOGOUT, (_event, token: string): void => {
    logout(token)
  })

  ipcMain.handle(IPC_CHANNELS.AUTH_SIGNOUT, (_event, token: string): void => {
    signout(token)
  })

  ipcMain.handle(IPC_CHANNELS.AUTH_CHECK_SESSION, (_event, token: string | null): AuthResult | { success: false; error: string } => {
    if (!token) {
      return { success: false, error: 'No session token' }
    }
    return checkSession(token)
  })
}