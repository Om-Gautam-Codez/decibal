import { useState, useCallback, useEffect } from 'react'
import { libraryApi } from '../api/library'
import type { Song } from '../../../shared/types'

export function useLibrary(userId: string | null) {
  const [songs, setSongs] = useState<Song[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadSongs = useCallback(async () => {
    if (!userId) return
    setIsLoading(true)
    setError(null)
    try {
      const result = await libraryApi.getSongs(userId)
      // Check availability and update statuses
      const updatedSongs = await libraryApi.checkAvailability(userId)
      setSongs(updatedSongs)
    } catch (err) {
      setError('Failed to load music library')
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    loadSongs()
  }, [loadSongs])

  const importFiles = useCallback(async () => {
    if (!userId) return
    setError(null)
    try {
      const result = await libraryApi.importFiles(userId)
      if (result.success) {
        await loadSongs()
        return result
      }
      setError(result.error)
      return result
    } catch (err) {
      setError('Import failed')
      return { success: false as const, error: 'Import failed', imported: [], skipped: 0 }
    }
  }, [userId, loadSongs])

  const importFolder = useCallback(async () => {
    if (!userId) return
    setError(null)
    try {
      const result = await libraryApi.importFolder(userId)
      if (result.success) {
        await loadSongs()
        return result
      }
      setError(result.error)
      return result
    } catch (err) {
      setError('Import failed')
      return { success: false as const, error: 'Import failed', imported: [], skipped: 0 }
    }
  }, [userId, loadSongs])

  const updateManualOrder = useCallback(
    async (songIdsInOrder: string[]) => {
      if (!userId) return
      setError(null)
      try {
        await libraryApi.updateManualOrder(userId, songIdsInOrder)
        await loadSongs()
      } catch (err) {
        setError('Failed to update manual order')
      }
    },
    [userId, loadSongs]
  )

  const refreshAvailability = useCallback(async () => {
    if (!userId) return
    try {
      const updated = await libraryApi.checkAvailability(userId)
      setSongs(updated)
    } catch (err) {
      setError('Failed to check file availability')
    }
  }, [userId])

  return {
    songs,
    isLoading,
    error,
    importFiles,
    importFolder,
    reloadSongs: loadSongs,
    updateManualOrder,
    refreshAvailability
  }
}