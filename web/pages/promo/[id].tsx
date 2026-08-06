import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import Head from 'next/head'
import Script from 'next/script'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || ''

interface PromoDetails {
  title: string
  tags: string[]
  playerEmbedUrl: string
}

export default function PromoVideoPage() {
  const router = useRouter()
  const { id, detailsUrl } = router.query
  const [data, setData] = useState<PromoDetails | null>(null)
  const [error, setError] = useState<string | undefined>(undefined)

  useEffect(() => {
    if (!detailsUrl) return
    fetch(`${API_BASE}/promo/videos/details?url=${encodeURIComponent(String(detailsUrl))}`)
      .then((res) => res.json())
      .then((json) => {
        if (!json?.data?.playerEmbedUrl) throw new Error('Vídeo não disponível')
        setData(json.data)
      })
      .catch((e) => setError(String(e)))
  }, [detailsUrl])

  const containerId = `promo-player-${id}`
  // playerEmbedUrl comes with a literal "{CONTAINER}" placeholder that must
  // be swapped for the id of the div the player should mount into.
  const embedSrc = data?.playerEmbedUrl.replace('{CONTAINER}', containerId)

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <Head>
        <title>{data?.title ? `${data.title} — bateuma.online` : 'bateuma.online'}</title>
      </Head>

      {error && <pre className="debug-output">{error}</pre>}
      {!data && !error && <div className="loading-label">Carregando...</div>}

      {data && (
        <>
          <h1 style={{ fontSize: '1.2rem', marginBottom: 16 }}>{data.title}</h1>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div id={containerId} style={{ width: '100%', maxWidth: 800, aspectRatio: '16/9' }} />
          </div>
          {embedSrc && <Script id={`promo-player-script-${id}`} src={embedSrc} strategy="afterInteractive" />}
        </>
      )}
    </div>
  )
}
