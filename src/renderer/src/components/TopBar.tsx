import { useState } from 'react'
import type { SortMode } from '../../../shared/types'

interface TopBarProps {
  userName: string
  onLogout: () => Promise<void>
  onOpenSettings: () => void
  searchQuery: string
  onSearchChange: (query: string) => void
  sortMode: SortMode
  onSortChange: (mode: SortMode) => void
}

export function TopBar({
  userName,
  onLogout,
  onOpenSettings,
  searchQuery,
  onSearchChange,
  sortMode,
  onSortChange
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    setMenuOpen(false)
    await onLogout()
  }

  return (
    <header className="top-bar">
      <div className="top-bar-brand">Decibal</div>

      <div className="top-bar-controls">
        <select
          className="sort-select"
          value={sortMode}
          onChange={(e) => onSortChange(e.target.value as SortMode)}
          title="Sort"
        >
          <option value="alphabetical">Alphabetical</option>
          <option value="added">Added Time</option>
          <option value="manual">Manual Order</option>
        </select>

        <input
          type="text"
          className="search-input"
          placeholder="Search songs, artist, album..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="top-bar-right">
        <button className="icon-button" onClick={onOpenSettings} title="Settings">
          ⚙️
        </button>
        <div className="profile-container">
          <button className="profile-badge" onClick={() => setMenuOpen(!menuOpen)}>
            {userName.charAt(0).toUpperCase()}
          </button>
          {menuOpen && (
            <div className="profile-menu">
              <button onClick={handleLogout}>Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}