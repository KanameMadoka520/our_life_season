import { useEffect } from 'react'
import type { Photo } from '../types/moment'

interface Props {
  photo: Photo
  onClose: () => void
}

/** 大图 Lightbox：Esc / 点击遮罩关闭 */
export default function PhotoLightbox({ photo, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.alt}
      onClick={onClose}
      className="lightbox-scrim fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-[2px]"
    >
      <figure
        onClick={(e) => e.stopPropagation()}
        className="max-w-3xl rounded-md bg-white p-3 pb-10 shadow-photo-lift"
      >
        <img src={photo.src} alt={photo.alt} className="max-h-[70vh] w-full rounded-[2px] object-contain" />
        <figcaption className="mt-3 flex items-baseline justify-between gap-6 px-1">
          <span className="text-sm text-ink">{photo.alt}</span>
          {photo.caption && <span className="font-display text-sm text-ink-soft italic">{photo.caption}</span>}
        </figcaption>
      </figure>
      <button
        onClick={onClose}
        aria-label="关闭"
        className="absolute top-5 right-6 text-2xl text-paper/80 transition-colors hover:text-paper"
      >
        ×
      </button>
    </div>
  )
}
