import { trackEvent } from '../lib/gtag'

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

export default function FeaturedVideos() {
  return (
    <section className="promo-videos">
      {FEATURED_VIDEOS.map((v) => (
        <a
          key={v.url}
          href={v.url}
          target="_blank"
          rel="noopener noreferrer"
          className="promo-card promo-video"
          onClick={() => trackEvent('click_featured_video', { video_title: v.title })}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={v.thumb} alt={v.title} className="promo-video-thumb" />
          <span className="promo-badge">▶ Destaque</span>
          <span className="promo-video-title">{v.title}</span>
        </a>
      ))}
    </section>
  )
}
