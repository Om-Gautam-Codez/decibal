import { useState, useMemo, useRef } from 'react'
import { useLibrary } from '../hooks/useLibrary'
import { usePlayer } from '../stores/player.store'
import { AddMusicModal } from '../components/AddMusicModal'
import { SongList } from '../components/SongList'
import type { Song, SortMode } from '../../../shared/types'
import { sortSongs } from '../lib/sort'
import { searchSongs } from '../lib/search'

interface HomePageProps {
  userId: string
  userName: string
  searchQuery: string
  sortMode: SortMode
}

export function HomePage({ userId, userName, searchQuery, sortMode }: HomePageProps) {
  const [showAddMusic, setShowAddMusic] = useState(false)
  const { songs, isLoading, error, importFiles, importFolder, updateManualOrder, refreshAvailability } = useLibrary(userId)
  const { setQueueAndPlay, currentSong } = usePlayer()
  const dragSourceIndex = useRef<number | null>(null)

  // Filter and sort songs
  const displayedSongs = useMemo(() => {
    const filtered = searchSongs(songs, searchQuery)
    return sortSongs(filtered, sortMode)
  }, [songs, searchQuery, sortMode])

  // Filter out missing songs for playback queue
  const playableSongs = useMemo(() => displayedSongs.filter((s) => s.status === 'available'), [displayedSongs])

  const handlePlaySong = (song: Song) => {
    const fullSorted = sortSongs(songs.filter(s => s.status === 'available'), sortMode)
    const index = fullSorted.findIndex((s) => s.id === song.id)
    if (index !== -1) {
      setQueueAndPlay(fullSorted, index)
    }
  }

  const handleDragStart = (index: number) => {
    dragSourceIndex.current = index
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (dragSourceIndex.current === null || dragSourceIndex.current === index) return
    dragSourceIndex.current = index
  }

  const handleDrop = async () => {
    if (dragSourceIndex.current === null) return
    const newOrderIds = displayedSongs.map((s) => s.id)
    await updateManualOrder(newOrderIds)
    dragSourceIndex.current = null
  }

  const handleRefreshAvailability = async () => {
    await refreshAvailability()
  }

  return (
    <div className="home-page">
      <div className="home-header">
        <div>
          <h2>Welcome, {userName}</h2>
          <p className="home-subtitle">Your local music library</p>
        </div>
        <div className="home-header-actions">
          <button className="refresh-btn" onClick={handleRefreshAvailability} title="Refresh availability">
            ⟳
          </button>
          <button className="add-music-btn" onClick={() => setShowAddMusic(true)}>
            + Add Music
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-text">Loading your music library...</div>
      ) : error ? (
        <div className="error-text">{error}</div>
      ) : (
        <SongList
          songs={displayedSongs}
          currentSongId={currentSong?.id}
          onPlaySong={handlePlaySong}
          draggable={sortMode === 'manual'}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        />
      )}

      {showAddMusic && (
        <AddMusicModal
          onSelectFiles={importFiles}
          onSelectFolder={importFolder}
          onClose={() => setShowAddMusic(false)}
        />
      )}
    </div>
  )
}