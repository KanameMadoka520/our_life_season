import { useEffect, useRef, useState } from 'react'

interface Props {
  children: React.ReactNode
  /** 交错延迟，如 '80ms' */
  delay?: string
}

/** 滚动进场：进入视口时 fade + 轻微上移（reduced-motion 时由 CSS 直接显示） */
export default function Reveal({ children, delay }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.1 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={`reveal${shown ? ' reveal-in' : ''}`} style={delay ? { transitionDelay: delay } : undefined}>
      {children}
    </div>
  )
}
