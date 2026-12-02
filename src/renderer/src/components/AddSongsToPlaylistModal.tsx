import { useState } from 'react'
import type { Song } from '../../../shared/types'
import { Button } from './common/Button'

interface AddSongsToPlaylistModalProps {
  librarySongs: Song[]
  alreadyAddedSongIds: Set<string>
  onAddSongs: (songIds: string[]) => Promise<void>
  onClose: () => void
}

export function AddSongsToPlaylistModal({ librarySongs, alreadyAddedSongIds, onAddSongs, onClose }: AddSongsToPlaylistModalProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)

  const availableSongs = librarySongs.filter((s) => !alreadyAddedSongIds.has(s.id))

  const filtered = search.trim()
    ? availableSongs.filter(
        (s) =>
          s.file_name.toLowerCase().includes(search.toLowerCase()) ||
          (s.artist ?? '').toLowerCase().includes(search.toLowerCase()) ||
          (s.album ?? '').toLowerCase().includes(search.toLowerCase())
      )
    : availableSongs

  const toggleSelect = (songId: string) => {
    const newSet = new Set(selectedIds)
    if (newSet.has(songId)) {
      newSet.delete(songId)
    } else {
      newSet.add(songId)
    }
    setSelectedIds(newSet)
  }

  const handleAdd = async () => {
    if (selectedIds.size === 0) return
    setBusy(true)
    await onAddSongs([...selectedIds])
    setBusy(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Add Songs to Playlist</h3>
        <input
          type="text"
          placeholder="Search songs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
          style={{ marginBottom: '12px' }}
        />
        <div className="song-select-list">
          {filtered.length === 0 ? (
            <div className="empty-text">No available songs</div>
          ) : (
            filtered.map((song) => (
              <label key={song.id} className="song-select-item">
                <input
                  type="checkbox"
                  checked={selectedIds.has(song.id)}
                  onChange={() => toggleSelect(song.id)}
                />
                <span className="song-name">{song.file_name}</span>
              </label>
            ))
          )}
        </div>
        <div className="modal-actions" style={{ marginTop: '16px' }}>
          <Button onClick={handleAdd} disabled={busy || selectedIds.size === 0}>
            Add Selected
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  )
}