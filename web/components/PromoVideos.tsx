import { useEffect, useState } from 'react'
import Link from 'next/link'

interface PromoVideo {
  id: string
  title: string
  duration: number
  thumbImage: string
  detailsUrl: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || ''

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function PromoVideos() {
  const [videos, setVideos] = useState<PromoVideo[]>([])

  useEffect(() => {
    fetch(`${API_BASE}/promo/videos`)
      .then((res) => res.json())
      .then((json) => setVideos(json?.data?.videos || []))
      .catch(() => setVideos([]))
  }, [])

  if (videos.length === 0) return null

  return (
    <section className="promo-videos-section">
      <h2 className="promo-videos-title">Vídeos recomendados</h2>
      <div className="grid-videos">
        {videos.map((v) => (
          <Link
            key={v.id}
            href={`/promo/${v.id}?detailsUrl=${encodeURIComponent(v.detailsUrl)}`}
            className="card promo-thumb-card"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https:${v.thumbImage}`} alt={v.title} className="thumb" loading="lazy" />
            <span className="promo-thumb-duration">{formatDuration(v.duration)}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
