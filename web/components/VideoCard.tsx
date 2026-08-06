import Link from 'next/link'
import { VideoItem } from '../lib/api'

export default function VideoCard({ video }: { video: VideoItem }) {
  return (
    <Link href={`/videos/${encodeURIComponent((video.source || 'unknown') + '--' + video.id)}`} className="card">
      {video.thumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="thumb" src={video.thumbnail} alt={video.title} loading="lazy" />
      ) : (
        <div className="thumb thumb-empty" />
      )}
    </Link>
  )
}
