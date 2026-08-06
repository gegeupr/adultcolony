import Script from 'next/script'

export default function CamWidget() {
  return (
    <section className="cam-widget-section">
      {/* The affiliate cam widget mounts its own live (auto-playing) player into this div. */}
      <div
        data-awe-container-id="player_container"
        style={{ display: 'inline-block', width: '100%', maxWidth: 550, height: 309 }}
      />
      {/* Not pinned to a specific performer — a preferredPerformers value only
          shows anything while that person is actually live, which left the
          widget empty when they weren't online. This always shows whoever's
          available right now. */}
      <Script
        id="awe-cam-widget"
        src="https://edwmcr.com/embed/tbplyrrnd/?psid=jalendarius85&pstool=421_3&sexualOrientation=gay&forcedPerformers[]=&tags=&primaryColor=E60F0F&labelColor=212121&campaign_id=135886&site=cmb&accessKey=50f59eed286a9af1054e9a6098061ccc&ms_notrack=1&c=player_container"
        strategy="afterInteractive"
      />
    </section>
  )
}
