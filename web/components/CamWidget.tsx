import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'

export default function CamWidget() {
  const ref = useRef<HTMLDivElement>(null)
  const [shouldLoad, setShouldLoad] = useState(false)

  // This widget's script is a full third-party ad embed (video player, live
  // signaling, its own tracking) — loading it right after the page becomes
  // interactive made it compete with the gallery's own ~33-request fetch for
  // the same main thread, causing a visible stutter before the first videos
  // appeared. The widget sits below the gallery in the layout anyway, so
  // deferring its script until it's actually about to scroll into view costs
  // nothing visually and frees the main thread during the critical load.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad(true)
          observer.disconnect()
        }
      },
      { rootMargin: '400px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="cam-widget-section" ref={ref}>
      {/* The affiliate cam widget mounts its own live (auto-playing) player into this div. */}
      <div
        data-awe-container-id="player_container"
        style={{ display: 'inline-block', width: '100%', maxWidth: 550, height: 309 }}
      />
      {/* Not pinned to a specific performer — a preferredPerformers value only
          shows anything while that person is actually live, which left the
          widget empty when they weren't online. This always shows whoever's
          available right now. */}
      {shouldLoad && (
        <Script
          id="awe-cam-widget"
          src="https://edwmcr.com/embed/tbplyrrnd/?psid=jalendarius85&pstool=421_3&sexualOrientation=gay&forcedPerformers[]=&tags=&primaryColor=E60F0F&labelColor=212121&campaign_id=135886&site=cmb&accessKey=50f59eed286a9af1054e9a6098061ccc&ms_notrack=1&c=player_container"
          strategy="afterInteractive"
        />
      )}
    </section>
  )
}
