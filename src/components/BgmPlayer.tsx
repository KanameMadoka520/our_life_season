import { useEffect, useRef, useState } from 'react'

const SRC = '/audio/bgm-lime-pv.mp3'
const STORE_KEY = 'ols-bgm-on'

/**
 * 站内 BGM：「直到大地变成一颗酸橙」PV曲（无人声）。
 * 默认关闭；用户打开后记住偏好。
 * 浏览器要求手势后才能出声：若偏好为开但自动播放被拦，
 * 则在下次点击/按键时补播。
 */
export default function BgmPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const wantedRef = useRef(false)

  useEffect(() => {
    const audio = new Audio(SRC)
    audio.loop = true
    audio.volume = 0.45
    audio.preload = 'none'
    audioRef.current = audio
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)

    // 偏好为开：尝试播放，被拦则等第一次手势
    wantedRef.current = localStorage.getItem(STORE_KEY) === '1'
    if (wantedRef.current) {
      audio.play().catch(() => {
        const resume = () => {
          if (wantedRef.current) audioRef.current?.play().catch(() => {})
          window.removeEventListener('pointerdown', resume)
          window.removeEventListener('keydown', resume)
        }
        window.addEventListener('pointerdown', resume)
        window.addEventListener('keydown', resume)
      })
    }

    return () => {
      audio.pause()
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audioRef.current = null
    }
  }, [])

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
      wantedRef.current = false
      localStorage.setItem(STORE_KEY, '0')
    } else {
      wantedRef.current = true
      localStorage.setItem(STORE_KEY, '1')
      audio.play().catch(() => {})
    }
  }

  return (
    <button
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? '关闭背景音乐' : '打开背景音乐'}
      title="BGM：「直到大地变成一颗酸橙」PV曲（无人声）"
      className="fixed right-6 bottom-6 z-40 flex items-center gap-2 rounded-full border border-thread bg-paper/90 py-2 pr-4 pl-3 text-xs text-ink-soft shadow-[0_4px_16px_rgb(58_54_48/0.15)] backdrop-blur-sm transition-colors hover:border-ink-soft hover:text-ink"
    >
      <span
        aria-hidden="true"
        className={`bgm-note text-sm leading-none ${playing ? 'bgm-note-on' : ''}`}
      >
        {playing ? '♪' : '♩'}
      </span>
      <span className="flex flex-col items-start leading-tight">
        <span>{playing ? '「直到大地变成一颗酸橙」PV曲' : '打开背景音乐'}</span>
        <span className="text-[10px] text-ink-soft/70">
          {playing ? '无人声 · 播放中' : '「直到大地变成一颗酸橙」PV曲 · 无人声'}
        </span>
      </span>
    </button>
  )
}
