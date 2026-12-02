import type { Song } from '../../../shared/types'

interface SongListProps {
  songs: Song[]
  currentSongId?: string
  onPlaySong: (song: Song) => void
  draggable?: boolean
  onDragStart?: (index: number) => void
  onDragOver?: (e: React.DragEvent, index: number) => void
  onDrop?: (e: React.DragEvent) => void
}

export function SongList({
  songs,
  currentSongId,
  onPlaySong,
  draggable,
  onDragStart,
  onDragOver,
  onDrop
}: SongListProps) {
  if (songs.length === 0) {
    return <div className="empty-library">No songs imported yet. Click "+ Add Music" to get started.</div>
  }

  return (
    <div className="song-list">
      {songs.map((song, index) => {
        const isPlaying = currentSongId === song.id
        const isMissing = song.status === 'missing'
        return (
          <div
            key={song.id}
            className={`song-item ${isPlaying ? 'playing' : ''} ${isMissing ? 'missing' : ''}`}
            onClick={() => {
              if (!isMissing) onPlaySong(song)
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !isMissing) {
                onPlaySong(song)
              }
            }}
            draggable={draggable && !isMissing}
            onDragStart={() => onDragStart?.(index)}
            onDragOver={(e) => onDragOver?.(e, index)}
            onDrop={(e) => onDrop?.(e)}
          >
            <div className="song-name">{song.file_name}</div>
            <div className="song-meta">
              {song.artist && <span>{song.artist}</span>}
              {song.album && <span className="song-album">{song.album}</span>}
              {song.duration_seconds && (
                <span>
                  {Math.floor(song.duration_seconds / 60)}:
                  {String(Math.floor(song.duration_seconds % 60)).padStart(2, '0')}
                </span>
              )}
              {isMissing && <span className="missing-label">File missing</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}