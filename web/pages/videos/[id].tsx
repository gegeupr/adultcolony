import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import api from '../../lib/api'

export default function VideoPage() {
  const router = useRouter()
  const { id } = router.query
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    if (!id) return
    const raw = String(id)
    let source: string | undefined = undefined
    let vid = raw
    if (raw.includes('--')) {
      const parts = raw.split('--')
      source = parts[0]
      vid = parts.slice(1).join('--')
    }

    api.getById(vid, source).then(setData).catch((e) => setData({ error: String(e) }))
  }, [id])

  if (!data) return <div style={{ padding: 24 }}>Carregando...</div>

  if (data.error) return <pre style={{ padding: 24 }}>{JSON.stringify(data, null, 2)}</pre>
  // determine playable source or embed
  const streamUrl = data.streams?.[0]?.url || data.url || data.video
  // xvideos' embed path is "/embedframe/", not "/embed/" — matching only the
  // literal "/embed/" substring missed it and fell through to the poster-only
  // branch even though a perfectly good embeddable URL was right there.
  const embedUrl = (data.assets && data.assets.find((a: string) => /\/embed(frame)?\//.test(a))) || undefined
  const poster = data.image || data.thumbnail

  const isDirectVideo = (u?: string) => {
    if (!u) return false
    return u.match(/\.(mp4|webm|m3u8)(\?|$)/i) !== null
  }

  return (
    <div style={{ padding: 12, display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 900 }}>
        {isDirectVideo(streamUrl) ? (
          <video src={streamUrl} controls poster={poster} style={{ width: '100%' }} />
        ) : embedUrl ? (
          <iframe src={embedUrl} width="100%" height={520} frameBorder={0} allowFullScreen allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" />
        ) : streamUrl ? (
          <iframe src={streamUrl} width="100%" height={520} frameBorder={0} allowFullScreen allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" />
        ) : (
          poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={poster} alt={data.title} style={{ width: '100%' }} />
          ) : (
            <p style={{ color: 'var(--muted)' }}>URL do vídeo não disponível.</p>
          )
        )}
      </div>
    </div>
  )
}
