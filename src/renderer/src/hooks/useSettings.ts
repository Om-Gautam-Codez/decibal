import { useState, useEffect, useCallback } from 'react'
import { settingsApi } from '../api/settings'
import type { UserSettings, ThemeMode, AudioStyle } from '../../../shared/types'

export function useSettings(userId: string | null) {
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return
    let mounted = true
    setLoading(true)
    settingsApi
      .get(userId)
      .then((s) => {
        if (mounted) {
          setSettings(s)
          setError(null)
        }
      })
      .catch((err) => {
        if (mounted) setError('Failed to load settings')
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [userId])

  const updateSettings = useCallback(
    async (theme: ThemeMode, audioStyle: AudioStyle) => {
      if (!userId) return
      try {
        await settingsApi.update(userId, theme, audioStyle)
        setSettings({ user_id: userId, theme, audio_style: audioStyle })
      } catch (err) {
        setError('Failed to update settings')
      }
    },
    [userId]
  )

  return { settings, loading, error, updateSettings }
}