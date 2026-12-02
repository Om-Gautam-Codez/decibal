import { useState, useEffect } from 'react'
import { useAuth } from './hooks/useAuth'
import { useSettings } from './hooks/useSettings'
import { AuthPage } from './pages/AuthPage'
import { HomePage } from './pages/HomePage'
import { SettingsPage } from './pages/SettingsPage'
import { PlaylistsPage } from './pages/PlaylistsPage'
import { TopBar } from './components/TopBar'
import { PlayerProvider } from './stores/player.store'
import { PlayerBar } from './components/PlayerBar'
import { audioEngine } from './lib/audio-engine'
import type { SortMode, ThemeMode, AudioStyle } from '../../shared/types'
import './styles/global.css'

export default function App() {
  const { user, isLoading, register, login, logout, signout } = useAuth()
  const { settings, updateSettings } = useSettings(user?.id ?? null)
  const [currentView, setCurrentView] = useState<'home' | 'settings' | 'playlists'>('home')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortMode, setSortMode] = useState<SortMode>('alphabetical')

  // Apply theme class to document root whenever settings change
  useEffect(() => {
    if (settings) {
      if (settings.theme === 'dark') {
        document.documentElement.classList.add('dark')
        document.documentElement.classList.remove('light')
      } else {
        document.documentElement.classList.add('light')
        document.documentElement.classList.remove('dark')
      }
      audioEngine.setAudioStyle(settings.audio_style)
    }
  }, [settings])

  if (isLoading) {
    return <div className="loading-screen">Loading...</div>
  }

  if (!user) {
    return <AuthPage onRegister={register} onLogin={login} />
  }

  // Handler to update theme and audio style from SettingsPage
  const handleUpdateSettings = (theme: ThemeMode, audioStyle: AudioStyle) => {
    if (user) {
      updateSettings(theme, audioStyle)
    }
  }

  return (
    <PlayerProvider>
      <div className="app-container">
        <TopBar
          userName={user.name}
          onLogout={logout}
          onOpenSettings={() => setCurrentView('settings')}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortMode={sortMode}
          onSortChange={setSortMode}
        />
        <main className="app-content">
          {currentView === 'home' && (
            <HomePage
              userId={user.id}
              userName={user.name}
              searchQuery={searchQuery}
              sortMode={sortMode}
            />
          )}
          {currentView === 'playlists' && <PlaylistsPage userId={user.id} />}
          {currentView === 'settings' && (
            <SettingsPage
              userId={user.id}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onSignOut={signout}
            />
          )}
        </main>
        <PlayerBar />
        <nav className="bottom-nav">
          <button
            className={currentView === 'settings' ? 'active' : ''}
            onClick={() => setCurrentView('settings')}
          >
            Settings
          </button>
          <button
            className={currentView === 'home' ? 'active' : ''}
            onClick={() => setCurrentView('home')}
          >
            Home
          </button>
          <button
            className={currentView === 'playlists' ? 'active' : ''}
            onClick={() => setCurrentView('playlists')}
          >
            Playlists
          </button>
        </nav>
      </div>
    </PlayerProvider>
  )
}