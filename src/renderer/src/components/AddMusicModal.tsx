import { useState } from 'react'
import { Button } from './common/Button'

interface AddMusicModalProps {
  onSelectFiles: () => Promise<unknown>
  onSelectFolder: () => Promise<unknown>
  onClose: () => void
}

export function AddMusicModal({ onSelectFiles, onSelectFolder, onClose }: AddMusicModalProps) {
  const [busy, setBusy] = useState(false)

  const handleFiles = async () => {
    setBusy(true)
    await onSelectFiles()
    setBusy(false)
    onClose()
  }

  const handleFolder = async () => {
    setBusy(true)
    await onSelectFolder()
    setBusy(false)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Add Music</h3>
        <p className="modal-hint">Choose how you want to import your music.</p>
        <div className="modal-actions column">
          <Button onClick={handleFiles} disabled={busy}>
            Select Songs
          </Button>
          <Button onClick={handleFolder} disabled={busy} variant="secondary">
            Select Music Folder
          </Button>
          <Button onClick={onClose} variant="secondary" disabled={busy}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  )
}