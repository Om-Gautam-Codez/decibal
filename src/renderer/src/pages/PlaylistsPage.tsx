import { useState, useMemo } from 'react'
import { usePlaylists } from '../hooks/usePlaylists'
import { usePlayer } from '../stores/player.store'
import { useLibrary } from '../hooks/useLibrary'
import { PlaylistModal } from '../components/PlaylistModal'
import { AddSongsToPlaylistModal } from '../components/AddSongsToPlaylistModal'
import type { Song } from '../../../shared/types'

interface PlaylistsPageProps {
  userId: string
}

export function PlaylistsPage({ userId }: PlaylistsPageProps) {
  const {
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
  } = usePlaylists(userId)

  const { songs: librarySongs } = useLibrary(userId)
  const { setQueueAndPlay, currentSong } = usePlayer()

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showRenameModal, setShowRenameModal] = useState(false)
  const [showAddSongsModal, setShowAddSongsModal] = useState(false)
  const [playlistToDelete, setPlaylistToDelete] = useState<string | null>(null)
  const [searchWithin, setSearchWithin] = useState('')

  const filteredPlaylistSongs = useMemo(() => {
    if (!selectedPlaylist) return []
    if (!searchWithin.trim()) return selectedPlaylist.songs
    const lower = searchWithin.toLowerCase()
    return selectedPlaylist.songs.filter(
      (s) =>
        s.file_name.toLowerCase().includes(lower) ||
        (s.artist ?? '').toLowerCase().includes(lower) ||
        (s.album ?? '').toLowerCase().includes(lower)
    )
  }, [selectedPlaylist, searchWithin])

  const handlePlayPlaylist = () => {
    if (filteredPlaylistSongs.length > 0) {
      setQueueAndPlay(filteredPlaylistSongs, 0)
    }
  }

  const handlePlaySong = (song: Song, index: number) => {
    setQueueAndPlay(filteredPlaylistSongs, index)
  }

  const handleCreatePlaylist = async (name: string) => {
    await createPlaylist(name)
    setShowCreateModal(false)
  }

  const handleRenamePlaylist = async (newName: string) => {
    if (selectedPlaylistId) {
      await renamePlaylist(selectedPlaylistId, newName)
    }
    setShowRenameModal(false)
  }

  const handleDeletePlaylist = async () => {
    if (playlistToDelete) {
      await deletePlaylist(playlistToDelete)
    }
    setPlaylistToDelete(null)
  }

  const handleAddSongs = async (selectedSongIds: string[]) => {
    if (selectedPlaylistId) {
      for (const songId of selectedSongIds) {
        await addSongToPlaylist(selectedPlaylistId, songId)
      }
      setShowAddSongsModal(false)
    }
  }

  const handleRemoveSong = async (songId: string) => {
    if (selectedPlaylistId) {
      await removeSongFromPlaylist(selectedPlaylistId, songId)
    }
  }

  const handleReorder = async (songIdsInOrder: string[]) => {
    if (selectedPlaylistId) {
      await reorderPlaylistSongs(selectedPlaylistId, songIdsInOrder)
    }
  }

  return (
    <div className="playlists-page">
      <div className="playlists-layout">
        <div className="playlists-sidebar">
          <div className="playlists-header">
            <h3>Playlists</h3>
            <button className="add-playlist-btn" onClick={() => setShowCreateModal(true)}>+</button>
          </div>
          {playlists.length === 0 ? (
            <div className="empty-text">No playlists yet</div>
          ) : (
            <ul className="playlist-list">
              {playlists.map((p) => (
                <li
                  key={p.id}
                  className={`playlist-item ${selectedPlaylistId === p.id ? 'selected' : ''}`}
                  onClick={() => setSelectedPlaylistId(p.id)}
                >
                  <span className="playlist-name">{p.name}</span>
                  {selectedPlaylistId === p.id && (
                    <span className="playlist-count">{selectedPlaylist?.songs.length ?? 0}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="playlist-content">
          {isLoading ? (
            <div className="loading-text">Loading playlists...</div>
          ) : error ? (
            <div className="error-text">{error}</div>
          ) : selectedPlaylist ? (
            <>
              <div className="playlist-detail-header">
                <h3>{selectedPlaylist.name}</h3>
                <div className="playlist-actions">
                  <button onClick={handlePlayPlaylist}>Play</button>
                  <button onClick={() => setShowRenameModal(true)}>Rename</button>
                  <button onClick={() => setPlaylistToDelete(selectedPlaylist.id)}>Delete</button>
                  <button onClick={() => setShowAddSongsModal(true)}>Add Songs</button>
                  <input
                    type="text"
                    placeholder="Search within playlist..."
                    value={searchWithin}
                    onChange={(e) => setSearchWithin(e.target.value)}
                    className="playlist-search"
                  />
                </div>
              </div>

              {filteredPlaylistSongs.length === 0 ? (
                <div className="empty-text">No songs in this playlist yet</div>
              ) : (
                <div className="playlist-songs">
                  {filteredPlaylistSongs.map((song, idx) => (
                    <div
                      key={song.id}
                      className={`song-item ${currentSong?.id === song.id ? 'playing' : ''}`}
                      onClick={() => handlePlaySong(song, idx)}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', idx.toString())}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault()
                        const from = Number(e.dataTransfer.getData('text/plain'))
                        const to = idx
                        if (from !== to) {
                          const newOrder = [...filteredPlaylistSongs]
                          const [moved] = newOrder.splice(from, 1)
                          newOrder.splice(to, 0, moved)
                          handleReorder(newOrder.map(s => s.id))
                        }
                      }}
                    >
                      <div className="song-name">{song.file_name}</div>
                      <button
                        className="remove-song-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRemoveSong(song.id)
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="empty-text">Select a playlist</div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <PlaylistModal
          title="Create Playlist"
          initialName=""
          onSubmit={handleCreatePlaylist}
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {showRenameModal && selectedPlaylist && (
        <PlaylistModal
          title="Rename Playlist"
          initialName={selectedPlaylist.name}
          onSubmit={handleRenamePlaylist}
          onClose={() => setShowRenameModal(false)}
        />
      )}

      {showAddSongsModal && selectedPlaylistId && (
        <AddSongsToPlaylistModal
          librarySongs={librarySongs}
          alreadyAddedSongIds={new Set(selectedPlaylist?.songs.map(s => s.id) ?? [])}
          onAddSongs={handleAddSongs}
          onClose={() => setShowAddSongsModal(false)}
        />
      )}

      {playlistToDelete && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Delete this playlist?</h3>
            <div className="modal-actions">
              <button className="btn btn-danger" onClick={handleDeletePlaylist}>Delete</button>
              <button className="btn btn-secondary" onClick={() => setPlaylistToDelete(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}