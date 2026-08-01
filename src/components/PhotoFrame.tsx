import { useCallback, useEffect, useRef, useState } from 'react'
import type { Photo } from '../types/moment'
import { stableRange } from '../utils/random'
import PhotoLightbox from './PhotoLightbox'

interface Props {
  photos: Photo[]
  /** 用于稳定伪随机的种子前缀（一般为节点 id） */
  seed: string
}

interface Layout {
  /** 容器内百分比坐标 */
  x: number
  y: number
  /** 旋转角度 */
  r: number
  z: number
}

const DRAG_THRESHOLD = 6 // px：小于此位移视为点击

/**
 * 相框：限定区域内散落叠放的相纸。
 * 可拖拽整理（限制在容器内），点击看大图。
 * 初始位置与角度由 id 稳定派生——刷新不会乱跳。
 * V2：按张数分版式——1 张单幅居中 / 2 张成双 / 3–5 张散落 / 6+ 加深展台。
 */
export default function PhotoFrame({ photos, seed }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const count = photos.length
  const mode = count === 1 ? 'single' : count === 2 ? 'duo' : count >= 6 ? 'many' : 'scatter'
  const zTop = useRef(count)
  const [layouts, setLayouts] = useState<Record<string, Layout>>(() =>
    Object.fromEntries(
      photos.map((p, i) => {
        // 单幅 / 成双：以固定位为中心小抖，主次分明
        const base =
          mode === 'single'
            ? { x: 27, y: 7 }
            : mode === 'duo'
              ? i === 0
                ? { x: 7, y: 12 }
                : { x: 51, y: 16 }
              : null
        return [
          p.id,
          {
            x: base ? base.x + stableRange(`${seed}/${p.id}/x`, -3, 3) : stableRange(`${seed}/${p.id}/x`, 4, 58),
            y: base ? base.y + stableRange(`${seed}/${p.id}/y`, -3, 3) : stableRange(`${seed}/${p.id}/y`, 6, 46),
            r: stableRange(`${seed}/${p.id}/r`, -7, 7),
            z: i + 1,
          },
        ]
      }),
    ),
  )
  const [lightbox, setLightbox] = useState<Photo | null>(null)
  const drag = useRef<{ id: string; startX: number; startY: number; baseX: number; baseY: number; moved: boolean } | null>(null)

  const onPointerDown = useCallback(
    (e: React.PointerEvent, photo: Photo) => {
      const frame = frameRef.current
      if (!frame) return
      e.preventDefault()
      ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
      const l = layouts[photo.id]
      drag.current = { id: photo.id, startX: e.clientX, startY: e.clientY, baseX: l.x, baseY: l.y, moved: false }
      // 拿起的相纸置顶
      zTop.current += 1
      setLayouts((prev) => ({ ...prev, [photo.id]: { ...prev[photo.id], z: zTop.current } }))
    },
    [layouts],
  )

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = drag.current
      const frame = frameRef.current
      if (!d || !frame) return
      const dx = e.clientX - d.startX
      const dy = e.clientY - d.startY
      if (Math.abs(dx) + Math.abs(dy) > DRAG_THRESHOLD) d.moved = true
      if (!d.moved) return
      const rect = frame.getBoundingClientRect()
      // 相纸约占容器 36% 宽，限制在容器内
      const x = Math.min(64, Math.max(0, d.baseX + (dx / rect.width) * 100))
      const y = Math.min(62, Math.max(0, d.baseY + (dy / rect.height) * 100))
      setLayouts((prev) => ({ ...prev, [d.id]: { ...prev[d.id], x, y } }))
    }
    const onUp = (e: PointerEvent) => {
      const d = drag.current
      drag.current = null
      if (d && !d.moved) {
        const photo = photos.find((p) => p.id === d.id)
        if (photo) setLightbox(photo)
      }
      void e
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [photos])

  if (photos.length === 0) return null

  return (
    <>
      <div
        ref={frameRef}
        className={`photo-frame photo-frame--${mode} relative mt-5 overflow-hidden rounded-xl border border-thread/60`}
        aria-label="相框：散落着这个节点的相纸，可拖拽整理、点击放大"
      >
        {photos.map((p) => {
          const l = layouts[p.id]
          return (
            <figure
              key={p.id}
              onPointerDown={(e) => onPointerDown(e, p)}
              className="photo-drag absolute rounded-[3px] bg-white p-1.5 pb-5 shadow-photo select-none hover:shadow-photo-lift"
              style={{
                left: `${l.x}%`,
                top: `${l.y}%`,
                transform: `rotate(${l.r}deg)`,
                zIndex: l.z,
              }}
            >
              <img
                src={p.src}
                alt={p.alt}
                draggable={false}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-[2px] object-cover"
              />
              {p.caption && (
                <figcaption className="absolute inset-x-0 bottom-0.5 truncate text-center font-display text-[11px] text-ink-soft italic">
                  {p.caption}
                </figcaption>
              )}
            </figure>
          )
        })}
        <span className="pointer-events-none absolute right-3 bottom-2 text-[10px] tracking-wider text-ink-soft/50">
          拖一拖 · 点一点
        </span>
      </div>
      {lightbox && <PhotoLightbox photo={lightbox} onClose={() => setLightbox(null)} />}
    </>
  )
}
