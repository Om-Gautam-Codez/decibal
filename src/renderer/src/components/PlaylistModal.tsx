import { useState } from 'react'
import { Input } from './common/Input'
import { Button } from './common/Button'

interface PlaylistModalProps {
  title: string
  initialName: string
  onSubmit: (name: string) => Promise<void>
  onClose: () => void
}

export function PlaylistModal({ title, initialName, onSubmit, onClose }: PlaylistModalProps) {
  const [name, setName] = useState(initialName)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    await onSubmit(name.trim())
    setBusy(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <form onSubmit={handleSubmit}>
          <Input
            label="Playlist Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter playlist name"
            autoFocus
          />
          <div className="modal-actions" style={{ marginTop: '16px' }}>
            <Button type="submit" disabled={busy || !name.trim()}>
              Save
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}