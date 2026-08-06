import { useState, useEffect } from 'react'
import Head from 'next/head'
import api, { HEALTHY_SOURCES, TagJob, VideoItem } from '../lib/api'
import VideoCard from '../components/VideoCard'
import FeaturedVideos from '../components/FeaturedVideos'
import CamWidget from '../components/CamWidget'
import LiveModels from '../components/LiveModels'
import PromoVideos from '../components/PromoVideos'
import Pagination from '../components/Pagination'

// Short (<=3 word) queries hit far more results per source than one long AND-style phrase,
// since most tube search engines require every word in the query to match the title.
// More niche terms widen recall per source; the isGayVideo filter below still gates
// what actually makes it onto the site, so adding terms only ever adds candidates.
const SEARCH_TERMS = [
  'gay muscle', 'gay bodybuilder', 'black muscle gay', 'black bodybuilder gay',
  'military gay muscle', 'gay hunk', 'muscle daddy gay', 'gay muscle pornstar',
  'muscle cam gay', 'muscle anal gay', 'gay muscle masturbation', 'muscle bear gay',
  'gay jock muscle', 'gay wrestler muscle', 'bodybuilder solo gay', 'muscle solo gay',
  'muscle worship gay',
]
// Curated tag/category pages on sites that expose one — same listing markup as
// search, but already scoped to real gay/muscle content by the site itself, so
// the yield is much higher than a free-text query. Verified working by hand;
// xvideos "gay-hunks" 404s and was dropped.
// xvideos' "gay-*" tags are community-tagged and noisy in practice (spot-checked:
// gay-black, gay-anal, gay-hardcore etc. all mix in straight/female content despite
// the name) — so none of them are marked gayConfirmed; the normal GAY_TERMS+BODY_TERMS
// filter below still has to approve them, same as free-text search results. Only
// pornhub's /gayporn is an editorial channel, verified clean on inspection.
const TAG_JOBS: TagJob[] = [
  { source: 'xvideos', path: '/xvideos/tag?slug=muscle&page=1' },
  { source: 'xvideos', path: '/xvideos/tag?slug=muscle&page=2' },
  { source: 'xvideos', path: '/xvideos/tag?slug=military&page=1' },
  { source: 'xvideos', path: '/xvideos/tag?slug=gay-studs&page=1' },
  { source: 'xvideos', path: '/xvideos/tag?slug=gay-black&page=1' },
  { source: 'xvideos', path: '/xvideos/tag?slug=gay-orgy&page=1' },
  { source: 'xvideos', path: '/xvideos/tag?slug=gay-interracial&page=1' },
  { source: 'pornhub', path: '/pornhub/tag?slug=gayporn', gayConfirmed: true },
  // Eporner's /cat/gay/ is a real editorial category (verified clean on inspection),
  // not a community tag — same trust level as pornhub's channel.
  { source: 'eporner', path: '/eporner/tag?slug=gay&page=1', gayConfirmed: true },
  { source: 'eporner', path: '/eporner/tag?slug=gay&page=2', gayConfirmed: true },
  // xvideos' /c/Gay_muscles-129 is a real editorial channel (not a community tag) —
  // manually spot-checked across pages, every sampled title is on-target gay muscle
  // content, so both signals are confirmed. ~296 pages (~8k videos) exist; only a
  // handful are pulled per load to keep the fan-out size reasonable.
  ...Array.from({ length: 6 }, (_, i) => ({
    source: 'xvideos',
    path: `/xvideos/category?id=Gay_muscles-129&page=${i + 1}`,
    gayConfirmed: true,
    bodyConfirmed: true,
  })),
  // Eporner's /tag/muscle-gay/ is a dedicated editorial tag combining both —
  // spot-checked, every title is on-target (e.g. "Muscle Bottom Takes Huge BBC").
  // ~6,346 videos in this tag alone.
  { source: 'eporner', path: '/eporner/tag2?slug=muscle-gay&page=1', gayConfirmed: true, bodyConfirmed: true },
  { source: 'eporner', path: '/eporner/tag2?slug=muscle-gay&page=2', gayConfirmed: true, bodyConfirmed: true },
  { source: 'eporner', path: '/eporner/tag2?slug=muscle-gay&page=3', gayConfirmed: true, bodyConfirmed: true },
  // Pornhub's /gay/video/search scopes the query to the Gay section only, so
  // "gay" itself is guaranteed — but not every hit is muscle-specific, so the
  // body/muscle check still applies (not bodyConfirmed).
  { source: 'pornhub', path: '/pornhub/gay-search?query=muscle&page=1', gayConfirmed: true },
  { source: 'pornhub', path: '/pornhub/gay-search?query=bodybuilder&page=1', gayConfirmed: true },
  { source: 'pornhub', path: '/pornhub/gay-search?query=military&page=1', gayConfirmed: true },
  // xHamster's /gay/categories/<slug> pages: "muscular" and "military" were
  // spot-checked and are consistently on-target (both confirmed). "bodybuilders"
  // was noisier on inspection (mixed in some ambiguous/off-topic titles), so it's
  // only trusted for the gay half — the body/muscle keyword check still applies.
  // ~2,652 pages exist for "muscular" alone; only a handful pulled per load.
  ...Array.from({ length: 8 }, (_, i) => ({
    source: 'xhamster',
    path: `/xhamster/category?slug=muscular&page=${i + 1}`,
    gayConfirmed: true,
    bodyConfirmed: true,
  })),
  { source: 'xhamster', path: '/xhamster/category?slug=military&page=1', gayConfirmed: true, bodyConfirmed: true },
  { source: 'xhamster', path: '/xhamster/category?slug=military&page=2', gayConfirmed: true, bodyConfirmed: true },
  { source: 'xhamster', path: '/xhamster/category?slug=bodybuilders&page=1', gayConfirmed: true },
]

// NOTE: searching by pornstar name was tried and dropped — pornhub/xhamster/xvideos'
// search boxes do fuzzy/tokenized matching, not exact-name matching, so a query
// like "Dato Foland" returned pages of completely unrelated straight content with
// no shared words at all. Marking those as confirmed would have bypassed both
// safety filters and let that content onto the site. Left unimplemented until a
// reliable way to look up a performer's actual channel/model page is found.

const GAY_TERMS = ['gay', 'm4m', 'man on man', 'bareback', 'twink', 'muscle daddy']
const BODY_TERMS = ['muscle', 'muscular', 'bodybuilder', 'bodybuilding', 'military', 'soldier', 'buff', 'stud', 'hunk', 'ripped', 'beefy', 'jock']
const NEGATIVE_TERMS = ['wife', 'husband', 'couple', 'girlfriend', 'daughter', 'female', 'woman', 'lady', 'teen', 'girl', 'babe', 'amateur', 'mom', 'school', 'college', 'bride', 'step', 'pregnant']

function ResultList({ items, error }: { items: VideoItem[]; error?: string }) {
  if (error) {
    return <pre className="debug-output">{error}</pre>
  }
  if (!items || items.length === 0) return null

  return (
    <div className="grid-videos">
      {items.map((v) => (
        <VideoCard key={`${v.source}-${v.id}`} video={v} />
      ))}
    </div>
  )
}

const PER_PAGE = 16

function isGayVideo(item: VideoItem) {
  const title = (item.title || '').toLowerCase()
  const tags = ((item.tags || []) as string[]).join(' ').toLowerCase()
  const text = `${title} ${tags}`
  // Items from a site's own gay-only category already guarantee the "male-male"
  // half — many such titles don't restate "gay", so re-requiring the keyword
  // would wrongly drop content the site itself already curated as gay.
  const hasGaySignal = item.confirmedGay || GAY_TERMS.some((term) => text.includes(term))
  const hasBodySignal = item.confirmedBody || BODY_TERMS.some((term) => text.includes(term))
  const negative = NEGATIVE_TERMS.some((term) => text.includes(term))
  // Require both a "male-male" signal and a "muscular/military" signal so generic
  // gay clips (no body focus) and generic bodybuilder clips (not gay) are excluded.
  return hasGaySignal && hasBodySignal && !negative
}

export default function Home() {
  // "loading" only covers the first batch (curated categories) — that's what
  // blocks the initial view. "loadingMore" covers the remaining free-text
  // search batches trickling in afterward in the background; the grid is
  // already usable while that continues.
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | undefined>(undefined)
  // Full deduped + filtered pool, grown batch by batch. "Anterior"/"Próxima"
  // just slice this array client-side — no network round trip, so paging is
  // instant and the page count always matches what's actually on the grid.
  const [pool, setPool] = useState<VideoItem[]>([])
  const [uiPage, setUiPage] = useState(1)

  async function loadPool(terms: string[]) {
    setLoading(true)
    setLoadingMore(true)
    setError(undefined)
    let firstBatchArrived = false
    try {
      await api.searchAllProgressive(terms, {
        sources: HEALTHY_SOURCES,
        filter: isGayVideo,
        extraJobs: TAG_JOBS,
        onBatch: (partial) => {
          setPool(partial)
          if (!firstBatchArrived) {
            firstBatchArrived = true
            setLoading(false)
          }
        },
      })
    } catch (err) {
      setError(String(err))
      setPool([])
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  useEffect(() => { loadPool(SEARCH_TERMS) }, [])

  const totalPages = Math.max(1, Math.ceil(pool.length / PER_PAGE))
  const pageItems = pool.slice((uiPage - 1) * PER_PAGE, uiPage * PER_PAGE)

  function goToPage(p: number) {
    setUiPage(p)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="page-shell">
      <Head>
        <title>bateuma.online — Muscle Gay</title>
      </Head>

      <main className="container">
        <FeaturedVideos />

        {loading && <div className="loading-label">Carregando...</div>}

        <ResultList items={pageItems} error={error} />

        {/* Only the *first* batch (curated categories) blocks "loading" — but on
            a slow/high-latency connection that batch can itself come back with
            zero results while later batches are still in flight. Wait for
            loadingMore too, or this message flashes "not found" while the
            page is still actively fetching more content in the background. */}
        {!loading && !loadingMore && pool.length === 0 && !error && (
          <p className="subtitle">Nenhum vídeo encontrado agora — tente novamente em alguns minutos.</p>
        )}

        {!loading && loadingMore && (
          <p className="loading-more-label">Carregando mais vídeos em segundo plano…</p>
        )}

        <Pagination page={uiPage} totalPages={totalPages} disabled={loading} onChange={goToPage} />

        <CamWidget />
      </main>

      <footer className="site-footer">
        <PromoVideos />
        <LiveModels />
      </footer>
    </div>
  )
}
