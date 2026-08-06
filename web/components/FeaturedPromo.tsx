import Script from 'next/script'

// Faphouse blocks being framed on other sites (x-frame-options: SAMEORIGIN +
// CSP frame-ancestors 'self'), so the featured video can't autoplay inline —
// only a proper embed code from Faphouse's affiliate program could do that.
// This links out instead, using the real thumbnail/title pulled from the
// video's own og:image/og:title so it still reads as a genuine "destaque".
const FEATURED_VIDEO_URL = 'https://pt.faphouse.com/videos/x1aG0c#dmVwPUNyZWF0b3IgcGFnZQ=='
const FEATURED_VIDEO_TITLE = 'Musculoso fisiculturista punheta'
const FEATURED_VIDEO_THUMB =
  'https://ic-nss.flixcdn.com/a/Y2YyOTcwYTliYTlkYTRhODg1YjQ0NWYxZjg1Y2RjZjE/jpeg%2Cs%28w%3A1200%2Ch%3A630%29/xc/x1/x1aG0c/frame/original/6.jpg'
const MODEL_PROFILE_URL = 'https://pt.faphouse.com/gay/models/musclelovexx'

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
        <a href={FEATURED_VIDEO_URL} target="_blank" rel="noopener noreferrer" className="promo-card promo-video">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={FEATURED_VIDEO_THUMB} alt={FEATURED_VIDEO_TITLE} className="promo-video-thumb" />
          <span className="promo-badge">▶ Destaque</span>
          <span className="promo-video-title">{FEATURED_VIDEO_TITLE}</span>
        </a>

        <a href={MODEL_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="promo-card promo-model">
          Ver perfil completo de MuscleLoveXX →
        </a>
      </div>
    </section>
  )
}
