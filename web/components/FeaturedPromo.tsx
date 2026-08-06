import Script from 'next/script'

// Faphouse blocks being framed on other sites (x-frame-options: SAMEORIGIN +
// CSP frame-ancestors 'self'), so these can't autoplay inline — only a proper
// embed code from Faphouse's affiliate program could do that. These link out
// instead, using each video's own og:image/og:title so they still read as a
// genuine "destaque".
const FEATURED_VIDEOS = [
  {
    url: 'https://pt.faphouse.com/videos/x1aG0c#dmVwPUNyZWF0b3IgcGFnZQ==',
    title: 'Musculoso fisiculturista punheta',
    thumb:
      'https://ic-nss.flixcdn.com/a/Y2YyOTcwYTliYTlkYTRhODg1YjQ0NWYxZjg1Y2RjZjE/jpeg%2Cs%28w%3A1200%2Ch%3A630%29/xc/x1/x1aG0c/frame/original/6.jpg',
  },
  {
    url: 'https://pt.faphouse.com/videos/muscley-tastes-great-cock-X1041C',
    title: 'Musculoso prova grande pau desfrutando',
    thumb:
      'https://ic-nss.flixcdn.com/a/MDZkYTZlOTBhNDBjNGMyYTI0MzVjMjcwZDI4ODg5OWE/jpeg%2Cs%28w%3A1200%2Ch%3A630%29/xc/X1/X1041C/frame/original/25.jpg',
  },
]

export default function FeaturedPromo() {
  return (
    <section className="promo-featured">
      <div className="promo-cam">
        {/* The affiliate cam widget mounts its own live (auto-playing) player into this div. */}
        <div
          data-awe-container-id="player_container"
          style={{ display: 'inline-block', width: '100%', maxWidth: 550, height: 309 }}
        />
        <Script
          id="awe-cam-widget"
          src="https://edwmcr.com/embed/tbplyrrnd/?psid=jalendarius85&pstool=421_3&sexualOrientation=gay&forcedPerformers[]=&tags=&primaryColor=C33737&labelColor=212121&campaign_id=135886&site=cmb&accessKey=50f59eed286a9af1054e9a6098061ccc&ms_notrack=1&c=player_container"
          strategy="afterInteractive"
        />
      </div>

      <div className="promo-side">
        {FEATURED_VIDEOS.map((v) => (
          <a key={v.url} href={v.url} target="_blank" rel="noopener noreferrer" className="promo-card promo-video">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={v.thumb} alt={v.title} className="promo-video-thumb" />
            <span className="promo-badge">▶ Destaque</span>
            <span className="promo-video-title">{v.title}</span>
          </a>
        ))}
      </div>
    </section>
  )
}
