import type { Song } from '../../../shared/types'

export function searchSongs(songs: Song[], query: string): Song[] {
  if (!query.trim()) return songs
  const lowerQuery = query.toLowerCase().trim()

  return songs.filter((song) => {
    const fileName = song.file_name.toLowerCase()
    const artist = (song.artist ?? '').toLowerCase()
    const album = (song.album ?? '').toLowerCase()
    return fileName.includes(lowerQuery) || artist.includes(lowerQuery) || album.includes(lowerQuery)
  })
}