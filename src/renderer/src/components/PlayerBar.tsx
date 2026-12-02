import { usePlayer } from '../stores/player.store'
import { formatTime } from '../lib/format'
import { PlaybackModeMenu } from './PlaybackModeMenu'

export function PlayerBar() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    playbackMode,
    togglePlay,
    next,
    previous,
    seek,
    setVolume,
    setPlaybackMode
  } = usePlayer()

  if (!currentSong) return null

  return (
    <div className="player-bar">
      <div className="player-info">
        <div className="player-song-name">{currentSong.file_name}</div>
        <div className="player-artist">{currentSong.artist ?? 'Unknown Artist'}</div>
      </div>

      <div className="player-controls">
        <button onClick={previous} className="player-btn" title="Previous">
          ⏮
        </button>
        <button onClick={togglePlay} className="player-btn main" title={isPlaying ? 'Pause' : 'Play'}>
          {isPlaying ? '⏸' : '▶'}
        </button>
        <button onClick={next} className="player-btn" title="Next">
          ⏭
        </button>
        <PlaybackModeMenu currentMode={playbackMode} onModeChange={setPlaybackMode} />
      </div>

      <div className="player-progress">
        <span className="time">{formatTime(currentTime)}</span>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={currentTime}
          onChange={(e) => seek(Number(e.target.value))}
          className="seek-bar"
        />
        <span className="time">{formatTime(duration)}</span>
      </div>

      <div className="player-volume">
        <span>🔊</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="volume-slider"
        />
      </div>
    </div>
  )
}