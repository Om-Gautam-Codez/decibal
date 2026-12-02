import type { Playlist, PlaylistWithSongs, Song } from '../../shared/types'
import {
  createPlaylist,
  renamePlaylist,
  deletePlaylist,
  getPlaylistsByUser,
  getPlaylistById,
  getSongsInPlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist,
  reorderPlaylistSongs,
  isSongInPlaylist
} from '../db/repositories/playlist.repository'
import { getSongById, getSongsByUser } from '../db/repositories/song.repository'

export function createUserPlaylist(user_id: string, name: string): Playlist {
  if (!name || name.trim().length === 0) {
    throw new Error('Playlist name is required')
  }
  return createPlaylist(user_id, name.trim())
}

export function renameUserPlaylist(user_id: string, playlist_id: string, newName: string): void {
  const playlist = getPlaylistById(playlist_id)
  if (!playlist || playlist.user_id !== user_id) {
    throw new Error('Playlist not found')
  }
  if (!newName || newName.trim().length === 0) {
    throw new Error('Playlist name is required')
  }
  renamePlaylist(playlist_id, user_id, newName.trim())
}

export function deleteUserPlaylist(user_id: string, playlist_id: string): void {
  const playlist = getPlaylistById(playlist_id)
  if (!playlist || playlist.user_id !== user_id) {
    throw new Error('Playlist not found')
  }
  deletePlaylist(playlist_id, user_id)
}

export function getUserPlaylists(user_id: string): Playlist[] {
  return getPlaylistsByUser(user_id)
}

export function getPlaylistWithSongs(user_id: string, playlist_id: string): PlaylistWithSongs | null {
  const playlist = getPlaylistById(playlist_id)
  if (!playlist || playlist.user_id !== user_id) {
    return null
  }
  const songs = getSongsInPlaylist(playlist_id)
  return { ...playlist, songs }
}

export function addSongToUserPlaylist(user_id: string, playlist_id: string, song_id: string): void {
  const playlist = getPlaylistById(playlist_id)
  if (!playlist || playlist.user_id !== user_id) {
    throw new Error('Playlist not found')
  }
  const song = getSongById(song_id)
  if (!song || song.user_id !== user_id) {
    throw new Error('Song not found')
  }
  if (isSongInPlaylist(playlist_id, song_id)) {
    throw new Error('Song already in playlist')
  }
  addSongToPlaylist(playlist_id, song_id)
}

export function removeSongFromUserPlaylist(user_id: string, playlist_id: string, song_id: string): void {
  const playlist = getPlaylistById(playlist_id)
  if (!playlist || playlist.user_id !== user_id) {
    throw new Error('Playlist not found')
  }
  removeSongFromPlaylist(playlist_id, song_id)
}

export function reorderUserPlaylistSongs(user_id: string, playlist_id: string, songIdsInOrder: string[]): void {
  const playlist = getPlaylistById(playlist_id)
  if (!playlist || playlist.user_id !== user_id) {
    throw new Error('Playlist not found')
  }
  // Validate all songs belong to playlist
  const currentSongs = getSongsInPlaylist(playlist_id)
  const currentIds = new Set(currentSongs.map((s) => s.id))
  const validIds = songIdsInOrder.filter((id) => currentIds.has(id))
  if (validIds.length === songIdsInOrder.length) {
    reorderPlaylistSongs(playlist_id, songIdsInOrder)
  }
}