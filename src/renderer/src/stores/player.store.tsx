import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import type { Song, PlaybackMode } from '../../../shared/types'
import { audioEngine } from '../lib/audio-engine'

interface PlayerContextType {
  queue: Song[]
  currentIndex: number
  currentSong: Song | null
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  playbackMode: PlaybackMode
  setQueueAndPlay: (songs: Song[], index: number) => void
  togglePlay: () => void
  play: () => void
  pause: () => void
  next: () => void
  previous: () => void
  seek: (time: number) => void
  setVolume: (volume: number) => void
  setPlaybackMode: (mode: PlaybackMode) => void
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined)

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<Song[]>([])
  const [currentIndex, setCurrentIndex] = useState<number>(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(1)
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>('loop') // default loop

  const queueRef = useRef(queue)
  const currentIndexRef = useRef(currentIndex)
  const playbackModeRef = useRef(playbackMode)

  useEffect(() => {
    queueRef.current = queue
    currentIndexRef.current = currentIndex
    playbackModeRef.current = playbackMode
  }, [queue, currentIndex, playbackMode])

  const playSongAt = useCallback((index: number) => {
    const q = queueRef.current
    if (index < 0 || index >= q.length) return
    const song = q[index]
    audioEngine.load(`decibal-file://song/${song.id}`)
    audioEngine.play()
    setCurrentIndex(index)
    setIsPlaying(true)
    setCurrentTime(0)
    setDuration(song.duration_seconds ?? 0)
  }, [])

  const goToNext = useCallback(() => {
    const q = queueRef.current
    if (q.length === 0) return
    const idx = currentIndexRef.current
    const mode = playbackModeRef.current

    if (mode === 'shuffle') {
      let nextIndex = idx
      if (q.length > 1) {
        do {
          nextIndex = Math.floor(Math.random() * q.length)
        } while (nextIndex === idx)
      } else {
        nextIndex = 0
      }
      playSongAt(nextIndex)
      return
    }

    const nextIndex = idx + 1
    if (nextIndex >= q.length) {
      if (mode === 'loop') {
        playSongAt(0)
      } else {
        // Normal, all, loop-one: stop at end
        audioEngine.pause()
        setIsPlaying(false)
        setCurrentIndex(q.length - 1)
      }
    } else {
      playSongAt(nextIndex)
    }
  }, [playSongAt])

  const goToPrevious = useCallback(() => {
    const q = queueRef.current
    if (q.length === 0) return
    const idx = currentIndexRef.current
    const mode = playbackModeRef.current

    if (mode === 'shuffle') {
      let prevIndex = idx
      if (q.length > 1) {
        do {
          prevIndex = Math.floor(Math.random() * q.length)
        } while (prevIndex === idx)
      } else {
        prevIndex = 0
      }
      playSongAt(prevIndex)
      return
    }

    const prevIndex = idx - 1
    if (prevIndex < 0) {
      if (mode === 'loop') {
        playSongAt(q.length - 1)
      } else {
        audioEngine.pause()
        setIsPlaying(false)
        setCurrentIndex(0)
      }
    } else {
      playSongAt(prevIndex)
    }
  }, [playSongAt])

  const setQueueAndPlay = useCallback((songs: Song[], index: number) => {
    if (songs.length === 0 || index < 0 || index >= songs.length) return
    setQueue(songs)
    setCurrentIndex(index)
    const song = songs[index]
    audioEngine.load(`decibal-file://song/${song.id}`)
    audioEngine.play()
    setIsPlaying(true)
    setCurrentTime(0)
    setDuration(song.duration_seconds ?? 0)
  }, [])

  const togglePlay = useCallback(() => {
    if (currentIndex === -1 || queueRef.current.length === 0) return
    if (isPlaying) {
      audioEngine.pause()
      setIsPlaying(false)
    } else {
      audioEngine.play()
      setIsPlaying(true)
    }
  }, [isPlaying])

  const play = useCallback(() => {
    if (currentIndex !== -1) {
      audioEngine.play()
      setIsPlaying(true)
    }
  }, [currentIndex])

  const pause = useCallback(() => {
    audioEngine.pause()
    setIsPlaying(false)
  }, [])

  const seek = useCallback((time: number) => {
    audioEngine.seek(time)
    setCurrentTime(time)
  }, [])

  const setVolume = useCallback((vol: number) => {
    audioEngine.setVolume(vol)
    setVolumeState(vol)
  }, [])

  // Wire audio engine events
  useEffect(() => {
    audioEngine.onTimeUpdate = (time) => setCurrentTime(time)
    audioEngine.onDurationChange = (dur) => setDuration(dur)
    audioEngine.onEnded = () => {
      const mode = playbackModeRef.current
      if (mode === 'loop-one') {
        playSongAt(currentIndexRef.current)
      } else if (mode === 'shuffle') {
        goToNext()
      } else if (mode === 'all' || mode === 'loop') {
        goToNext()
      } else if (mode === 'normal') {
        audioEngine.pause()
        setIsPlaying(false)
      }
    }
    return () => {
      audioEngine.onTimeUpdate = undefined
      audioEngine.onDurationChange = undefined
      audioEngine.onEnded = undefined
    }
  }, [goToNext, playSongAt])

  const currentSong = currentIndex >= 0 && currentIndex < queue.length ? queue[currentIndex] : null

  const contextValue: PlayerContextType = {
    queue,
    currentIndex,
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    playbackMode,
    setQueueAndPlay,
    togglePlay,
    play,
    pause,
    next: goToNext,
    previous: goToPrevious,
    seek,
    setVolume,
    setPlaybackMode
  }

  return <PlayerContext.Provider value={contextValue}>{children}</PlayerContext.Provider>
}

export function usePlayer() {
  const context = useContext(PlayerContext)
  if (!context) {
    throw new Error('usePlayer must be used within PlayerProvider')
  }
  return context
}