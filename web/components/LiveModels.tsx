import { useEffect, useState } from 'react'
import { trackEvent } from '../lib/gtag'

interface LiveModel {
  uniqueModelId: string
  displayName: string
  chatRoomUrl: string
  roomTopic: string | null
  profilePictureUrl: { size320x180: string }
}

const FEED_URL =
  'https://atwmcd.com/api/model/feed?siteId=cmb&psId=jalendarius85&psTool=213_1&psProgram=revs&campaignId=135886&category=gay&limit=10&imageSizes=320x180&imageType=ex&showOffline=0&onlyFreeStatus=1&extendedDetails=0&responseFormat=json&performerId=&subAffId=&accessKey=0b133681992e3bcc39eab54dee7754ee&legacyRedirect=1&customOrder=most_popular'

export default function LiveModels() {
  const [models, setModels] = useState<LiveModel[]>([])

  useEffect(() => {
    fetch(FEED_URL)
      .then((res) => res.json())
      .then((json) => setModels(json?.data?.models || []))
      .catch(() => setModels([]))
  }, [])

  if (models.length === 0) return null

  return (
    <section className="live-models">
      <h2 className="live-models-title">Modelos ao vivo agora</h2>
      <div className="live-models-row">
        {models.map((m) => (
          <a
            key={m.uniqueModelId}
            href={m.chatRoomUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="live-model-card"
            onClick={() => trackEvent('click_live_model', { model_name: m.displayName })}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.profilePictureUrl.size320x180} alt={m.displayName} className="live-model-thumb" />
            <span className="live-model-live-dot">● LIVE</span>
            <span className="live-model-name">{m.displayName}</span>
          </a>
        ))}
      </div>
    </section>
  )
}
