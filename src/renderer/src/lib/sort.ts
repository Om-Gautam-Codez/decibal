import type { Song, SortMode } from '../../../shared/types'

export function sortSongs(songs: Song[], mode: SortMode): Song[] {
  const copy = [...songs]

  switch (mode) {
    case 'alphabetical':
      return copy.sort((a, b) => a.file_name.localeCompare(b.file_name, undefined, { sensitivity: 'base' }))
    case 'added':
      return copy.sort((a, b) => a.import_order - b.import_order)
    case 'manual':
      // Sort by manual_order if set, fallback to import_order
      return copy.sort((a, b) => {
        const aOrder = a.manual_order ?? a.import_order
        const bOrder = b.manual_order ?? b.import_order
        return aOrder - bOrder
      })
    default:
      return copy
  }
}