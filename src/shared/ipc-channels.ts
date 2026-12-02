export const IPC_CHANNELS = {
  AUTH_REGISTER: 'auth:register',
  AUTH_LOGIN: 'auth:login',
  AUTH_LOGOUT: 'auth:logout',
  AUTH_SIGNOUT: 'auth:signout',
  AUTH_CHECK_SESSION: 'auth:check-session',

  LIBRARY_IMPORT_FILES: 'library:import-files',
  LIBRARY_IMPORT_FOLDER: 'library:import-folder',
  LIBRARY_GET_SONGS: 'library:get-songs',
  LIBRARY_UPDATE_MANUAL_ORDER: 'library:update-manual-order',
  LIBRARY_CHECK_AVAILABILITY: 'library:check-availability',

  PLAYLIST_CREATE: 'playlist:create',
  PLAYLIST_RENAME: 'playlist:rename',
  PLAYLIST_DELETE: 'playlist:delete',
  PLAYLIST_ADD_SONG: 'playlist:add-song',
  PLAYLIST_REMOVE_SONG: 'playlist:remove-song',
  PLAYLIST_GET_ALL: 'playlist:get-all',
  PLAYLIST_GET_SONGS: 'playlist:get-songs',
  PLAYLIST_REORDER: 'playlist:reorder',

  SETTINGS_GET: 'settings:get',
  SETTINGS_UPDATE: 'settings:update'
} as const