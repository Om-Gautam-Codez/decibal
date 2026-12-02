import { app, BrowserWindow, protocol } from 'electron'
import { createMainWindow } from './window'
import { initDatabase } from './db/database'
import { registerAuthIpcHandlers } from './ipc/auth.ipc'
import { registerLibraryIpcHandlers } from './ipc/library.ipc'
import { registerMediaProtocolHandler } from './protocol/media.protocol'
import { registerPlaylistIpcHandlers } from './ipc/playlist.ipc'
import { registerSettingsIpcHandlers } from './ipc/settings.ipc'

// Register privileged scheme before app ready
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'decibal-file',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true
    }
  }
])

app.whenReady().then(async () => {
  await initDatabase()

  registerAuthIpcHandlers()
  registerLibraryIpcHandlers()
  registerPlaylistIpcHandlers()
  registerSettingsIpcHandlers()
  registerMediaProtocolHandler()

  createMainWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})