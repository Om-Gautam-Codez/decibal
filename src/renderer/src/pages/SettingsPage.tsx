import { useState } from 'react'
import { Button } from '../components/common/Button'
import type { UserSettings, ThemeMode, AudioStyle } from '../../../shared/types'

interface SettingsPageProps {
  userId: string
  settings: UserSettings | null
  onUpdateSettings: (theme: ThemeMode, audioStyle: AudioStyle) => void
  onSignOut: () => Promise<void>
}

export function SettingsPage({ userId, settings, onUpdateSettings, onSignOut }: SettingsPageProps) {
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false)

  if (!settings) {
    return <div className="loading-text">Loading settings...</div>
  }

  const theme = settings.theme
  const audioStyle = settings.audio_style

  const handleThemeChange = (newTheme: ThemeMode) => {
    onUpdateSettings(newTheme, audioStyle)
  }

  const handleAudioStyleChange = (newStyle: AudioStyle) => {
    onUpdateSettings(theme, newStyle)
  }

  const handleSignOut = async () => {
    await onSignOut()
    setShowSignOutConfirm(false)
  }

  return (
    <div className="settings-page">
      <h2>Settings</h2>

      <div className="settings-section">
        <h3>Theme</h3>
        <div className="theme-options">
          <button
            className={`theme-option ${theme === 'light' ? 'active' : ''}`}
            onClick={() => handleThemeChange('light')}
          >
            Light
          </button>
          <button
            className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => handleThemeChange('dark')}
          >
            Dark
          </button>
        </div>
      </div>

      <div className="settings-section">
        <h3>Audio Style</h3>
        <select
          className="audio-style-select"
          value={audioStyle}
          onChange={(e) => handleAudioStyleChange(e.target.value as AudioStyle)}
        >
          <option value="plain">Plain</option>
          <option value="echo">Echo</option>
          <option value="beat">Music + instruments beating</option>
        </select>
      </div>

      <div className="settings-section signout-section">
        <h3>Account</h3>
        <p>Sign Out permanently deletes your account and all local data.</p>
        <Button variant="danger" onClick={() => setShowSignOutConfirm(true)}>
          Sign Out
        </Button>
      </div>

      {showSignOutConfirm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Are You Sure You Want To Delete Your Account ?, It cant be Recover !</h3>
            <div className="modal-actions">
              <Button variant="danger" onClick={handleSignOut}>
                Done
              </Button>
              <Button variant="secondary" onClick={() => setShowSignOutConfirm(false)}>
                Decline
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}