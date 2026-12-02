import { useState } from 'react'
import type { PlaybackMode } from '../../../shared/types'

interface PlaybackModeMenuProps {
  currentMode: PlaybackMode
  onModeChange: (mode: PlaybackMode) => void
}

const modes: { value: PlaybackMode; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'all', label: 'Play All' },
  { value: 'loop', label: 'Loop' },
  { value: 'loop-one', label: 'Loop One' },
  { value: 'shuffle', label: 'Shuffle' }
]

export function PlaybackModeMenu({ currentMode, onModeChange }: PlaybackModeMenuProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="playback-mode-menu">
      <button className="player-btn" onClick={() => setOpen(!open)} title="Playback Mode">
        ⋯
      </button>
      {open && (
        <div className="playback-mode-dropdown">
          {modes.map((mode) => (
            <button
              key={mode.value}
              className={`playback-mode-option ${currentMode === mode.value ? 'active' : ''}`}
              onClick={() => {
                onModeChange(mode.value)
                setOpen(false)
              }}
            >
              {mode.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}