import { useState, useCallback, useEffect } from 'react'
import { playlistApi } from '../api/playlist'
import type { Playlist, PlaylistWithSongs, Song } from '../../../shared/types'

export function usePlaylists(userId: string | null) {
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null)
  const [selectedPlaylist, setSelectedPlaylist] = useState<PlaylistWithSongs | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadPlaylists = useCallback(async () => {
    if (!userId) return
    setIsLoading(true)
    setError(null)
    try {
      const result = await playlistApi.getAll(userId)
      setPlaylists(result)
      if (selectedPlaylistId && !result.find(p => p.id === selectedPlaylistId)) {
        setSelectedPlaylistId(null)
        setSelectedPlaylist(null)
      }
    } catch (err) {
      setError('Failed to load playlists')
    } finally {
      setIsLoading(false)
    }
  }, [userId, selectedPlaylistId])

  const loadPlaylistSongs = useCallback(async (playlistId: string) => {
    if (!userId) return
    try {
      const result = await playlistApi.getSongs(userId, playlistId)
      setSelectedPlaylist(result)
    } catch (err) {
      setError('Failed to load playlist songs')
    }
  }, [userId])

  useEffect(() => {
    loadPlaylists()
  }, [loadPlaylists])

  useEffect(() => {
    if (selectedPlaylistId) {
      loadPlaylistSongs(selectedPlaylistId)
    } else {
      setSelectedPlaylist(null)
    }
  }, [selectedPlaylistId, loadPlaylistSongs])

  const createPlaylist = useCallback(async (name: string) => {
    if (!userId) return
    setError(null)
    try {
      const playlist = await playlistApi.create(userId, name)
      await loadPlaylists()
      setSelectedPlaylistId(playlist.id)
    } catch (err) {
      setError('Failed to create playlist')
    }
  }, [userId, loadPlaylists])

  const renamePlaylist = useCallback(async (playlistId: string, newName: string) => {
    if (!userId) return
    setError(null)
    try {
      await playlistApi.rename(userId, playlistId, newName)
      await loadPlaylists()
      if (selectedPlaylistId === playlistId) {
        await loadPlaylistSongs(playlistId)
      }
    } catch (err) {
      setError('Failed to rename playlist')
    }
  }, [userId, loadPlaylists, loadPlaylistSongs, selectedPlaylistId])

  const deletePlaylist = useCallback(async (playlistId: string) => {
    if (!userId) return
    setError(null)
    try {
      await playlistApi.delete(userId, playlistId)
      if (selectedPlaylistId === playlistId) {
        setSelectedPlaylistId(null)
      }
      await loadPlaylists()
    } catch (err) {
      setError('Failed to delete playlist')
    }
  }, [userId, loadPlaylists, selectedPlaylistId])

  const addSongToPlaylist = useCallback(async (playlistId: string, songId: string) => {
    if (!userId) return
    setError(null)
    try {
      await playlistApi.addSong(userId, playlistId, songId)
      if (selectedPlaylistId === playlistId) {
        await loadPlaylistSongs(playlistId)
      }
    } catch (err) {
      setError('Failed to add song to playlist')
    }
  }, [userId, loadPlaylistSongs, selectedPlaylistId])

  const removeSongFromPlaylist = useCallback(async (playlistId: string, songId: string) => {
    if (!userId) return
    setError(null)
    try {
      await playlistApi.removeSong(userId, playlistId, songId)
      if (selectedPlaylistId === playlistId) {
        await loadPlaylistSongs(playlistId)
      }
    } catch (err) {
      setError('Failed to remove song from playlist')
    }
  }, [userId, loadPlaylistSongs, selectedPlaylistId])

  const reorderPlaylistSongs = useCallback(async (playlistId: string, songIdsInOrder: string[]) => {
    if (!userId) return
    setError(null)
    try {
      await playlistApi.reorder(userId, playlistId, songIdsInOrder)
      if (selectedPlaylistId === playlistId) {
        await loadPlaylistSongs(playlistId)
      }
    } catch (err) {
      setError('Failed to reorder playlist songs')
    }
  }, [userId, loadPlaylistSongs, selectedPlaylistId])

  return {
    playlists,
    selectedPlaylistId,
    setSelectedPlaylistId,
    selectedPlaylist,
    isLoading,
    error,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    reorderPlaylistSongs
  }
}