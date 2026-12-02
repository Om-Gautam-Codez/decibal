import { stat } from 'fs/promises'

export interface MusicMetadata {
  file_size: number
  duration_seconds: number | null
  artist: string | null
  album: string | null
}

export async function extractMetadata(filePath: string): Promise<MusicMetadata> {
  try {
    const fileStats = await stat(filePath)

    // Dynamic import to avoid static type resolution issues
    const musicMetadata: any = await import('music-metadata')
    const metadata = await musicMetadata.parseFile(filePath, { duration: true })

    return {
      file_size: fileStats.size,
      duration_seconds: metadata.format.duration ?? null,
      artist: metadata.common.artist ?? null,
      album: metadata.common.album ?? null
    }
  } catch (error) {
    // If metadata extraction fails, return basic info
    const fileStats = await stat(filePath).catch(() => null)
    return {
      file_size: fileStats?.size ?? 0,
      duration_seconds: null,
      artist: null,
      album: null
    }
  }
}