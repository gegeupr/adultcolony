export interface VideoItem {
  id: string
  title: string
  thumbnail?: string
  source?: string
  url?: string
  tags?: string[]
  // True if this item came from a site's own curated "gay" category/tag page
  // rather than a free-text search — the category already guarantees male-male
  // content, so callers can skip re-checking for a "gay" keyword in the title.
  confirmedGay?: boolean
  // True if this item came from a search scoped to a known muscular performer
  // (by name) — the body/muscle half is already guaranteed even if the title
  // itself doesn't restate "muscle"/"bodybuilder".
  confirmedBody?: boolean
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || ''

export interface TagJob {
  source: string
  // Full backend path + query string, e.g. '/xvideos/tag?slug=gay-black&page=1'
  path: string
  // Set when the tag/category itself is exclusively gay content (e.g. pornhub's
  // "gayporn" channel, xvideos' "gay-black" tag) — as opposed to a generic tag
  // like "muscle" that mixes straight and gay content.
  gayConfirmed?: boolean
  // Set when the job is scoped to a known muscular performer, guaranteeing the
  // body/muscle half regardless of what the title says.
  bodyConfirmed?: boolean
}

export interface SearchOptions {
  page?: number
  source?: string
  duration?: string
  perPage?: number
  sources?: string[]
  timeoutMs?: number
  concurrency?: number
  filter?: (item: VideoItem) => boolean
  // Curated category/tag pages (e.g. a site's native "gay" or "muscle" tag) fetched
  // alongside the free-text search terms — same site markup, much higher hit rate
  // since the site itself already curated it, instead of relying on keyword search.
  extraJobs?: TagJob[]
}

function mapItem(it: any, source?: string, confirmedGay?: boolean, confirmedBody?: boolean): VideoItem {
  return {
    id: it.id || it.viewkey || it.video_id || it.link,
    title: it.title,
    thumbnail: it.image || it.thumbnail,
    source,
    url: it.video || it.url,
    tags: it.tags || [],
    confirmedGay,
    confirmedBody,
  }
}

async function fetchJsonWithTimeout(url: string, timeoutMs: number): Promise<any | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) return null
    return await res.json()
  } catch (e) {
    return null
  } finally {
    clearTimeout(timer)
  }
}

// Runs async tasks with a concurrency cap so a large fan-out (many sources x many terms)
// doesn't queue behind the browser's per-host connection limit.
async function mapWithConcurrency<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let next = 0
  async function worker() {
    while (next < items.length) {
      const idx = next++
      results[idx] = await fn(items[idx])
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker())
  await Promise.all(workers)
  return results
}

export async function search(query: string, opts: SearchOptions = {}) {
  const params = new URLSearchParams()
  params.set('query', query)
  if (opts.page) params.set('page', String(opts.page))
  if (opts.duration) params.set('duration', opts.duration)
  // Prefer per-source endpoints (e.g. /pornhub/search). If source provided, call it directly.
  if (opts.source) {
    const res = await fetch(`${API_BASE}/${opts.source}/search?${params.toString()}`)
    const json = await res.json()
    const items = json.data || json.results || []
    return {
      results: items.map((it: any) => mapItem(it, opts.source)),
      pagination: json.pagination || json.data?.pagination || {}
    }
  }

  // Fallback: try a generic /search endpoint, otherwise try Pornhub as default source.
  try {
    const res = await fetch(`${API_BASE}/search?${params.toString()}`)
    if (res.ok) {
      const json = await res.json()
      const items = json.data || json.results || []
      return { results: items.map((it: any) => mapItem(it)), pagination: json.pagination || {} }
    }
  } catch (e) {
    // ignore
  }

  const res2 = await fetch(`${API_BASE}/pornhub/search?${params.toString()}`)
  const json2 = await res2.json()
  const items2 = json2.data || json2.results || []
  return { results: items2.map((it: any) => mapItem(it, 'pornhub')), pagination: json2.pagination || {} }
}

export const ALL_SOURCES = ['pornhub', 'xhamster', 'xvideos', 'xnxx', 'spankbang', 'eporner', 'xasiat', 'javgiga', 'javhdtoday', 'javtsunami', 'missav', 'hentaifox', 'hentaicity']

// xnxx (network/DNS failures), spankbang and hentaifox (blocked with HTTP 403 by
// their anti-bot protection) currently never return data — every request to them
// burns its full timeout for nothing. Skip them by default until their scrapers
// are fixed, so search time isn't wasted waiting on sources that can't respond.
export const HEALTHY_SOURCES = ALL_SOURCES.filter((s) => !['xnxx', 'spankbang', 'hentaifox'].includes(s))

export async function searchAll(queryOrTerms: string | string[], opts: SearchOptions = {}) {
  const sources = opts.sources || ALL_SOURCES
  const terms = Array.isArray(queryOrTerms) ? queryOrTerms : [queryOrTerms]
  const page = opts.page || 1
  const perPage = opts.perPage || 20
  const timeoutMs = opts.timeoutMs || 9000
  const concurrency = opts.concurrency || 6

  const jobs: { source: string; url: string; gayConfirmed?: boolean; bodyConfirmed?: boolean }[] = []
  for (const s of sources) {
    for (const t of terms) {
      jobs.push({ source: s, url: `${API_BASE}/${s}/search?query=${encodeURIComponent(t)}&page=${page}` })
    }
  }
  for (const extra of opts.extraJobs || []) {
    jobs.push({ source: extra.source, url: `${API_BASE}${extra.path}`, gayConfirmed: extra.gayConfirmed, bodyConfirmed: extra.bodyConfirmed })
  }

  const responses = await mapWithConcurrency(jobs, concurrency, async (job) => {
    const json = await fetchJsonWithTimeout(job.url, timeoutMs)
    return { job, json }
  })

  const seen = new Map<string, VideoItem>()
  for (const { job, json } of responses) {
    if (!json) continue
    const data = json.data || json.results || []
    for (const raw of data) {
      const mapped = mapItem(raw, job.source, job.gayConfirmed, job.bodyConfirmed)
      const key = `${mapped.source}:${mapped.id}`
      if (!mapped.id) continue
      const existing = seen.get(key)
      if (existing) {
        // A duplicate found via a confirmed category/performer page upgrades
        // the existing entry, even if it was first seen via free-text search.
        if (mapped.confirmedGay) existing.confirmedGay = true
        if (mapped.confirmedBody) existing.confirmedBody = true
        continue
      }
      seen.set(key, mapped)
    }
  }
  let items: VideoItem[] = Array.from(seen.values())

  // Filter BEFORE paginating — otherwise pagination counts (and slices) the raw
  // unfiltered pool, so a page can come back nearly empty even though the filtered
  // pool has plenty of matches elsewhere in it.
  if (opts.filter) items = items.filter(opts.filter)

  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / perPage))
  const start = (page - 1) * perPage
  const paged = items.slice(start, start + perPage)
  return { results: paged, pagination: { page, per_page: perPage, total, total_pages: totalPages } }
}

export interface ProgressiveSearchOptions extends SearchOptions {
  // Called after each batch resolves with the filtered pool accumulated so
  // far, so a caller can render results as they arrive instead of waiting
  // for the entire ~200-request fan-out to finish.
  onBatch?: (partial: VideoItem[]) => void
}

interface Job {
  source: string
  url: string
  gayConfirmed?: boolean
  bodyConfirmed?: boolean
}

function chunkJobs(arr: Job[], size: number): Job[][] {
  const out: Job[][] = []
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))
  return out
}

export async function searchAllProgressive(queryOrTerms: string | string[], opts: ProgressiveSearchOptions = {}) {
  const sources = opts.sources || ALL_SOURCES
  const terms = Array.isArray(queryOrTerms) ? queryOrTerms : [queryOrTerms]
  const page = opts.page || 1
  // Higher-latency connections (mobile data especially) need more headroom
  // than a home broadband test — 9s was cutting off requests that would have
  // otherwise succeeded, sometimes leaving the whole first batch empty.
  const timeoutMs = opts.timeoutMs || 15000
  // The backend now caps its own outbound fetches to the scraped sites at 6
  // concurrent (see OUTBOUND_CONCURRENCY server-side) — sending more than that
  // from here just makes requests queue behind each other on the server
  // instead of failing outright, so matching it here avoids paying for
  // connections that sit idle waiting their turn.
  const concurrency = opts.concurrency || 6

  const extraJobs: Job[] = (opts.extraJobs || []).map((extra) => ({
    source: extra.source,
    url: `${API_BASE}${extra.path}`,
    gayConfirmed: extra.gayConfirmed,
    bodyConfirmed: extra.bodyConfirmed,
  }))
  const termJobs: Job[] = []
  for (const s of sources) {
    for (const t of terms) {
      termJobs.push({ source: s, url: `${API_BASE}/${s}/search?query=${encodeURIComponent(t)}&page=${page}` })
    }
  }

  // Curated category/tag jobs go first — same underlying data as free-text
  // search, but already scoped by the site itself, so they resolve to real
  // matches far more often (verified: they account for most of the final
  // pool). Surfacing that batch the moment it's ready gets videos on screen
  // in seconds instead of making the visitor wait for the whole fan-out —
  // the free-text terms make up most of the ~200 requests but comparatively
  // little of the yield — to finish before seeing anything.
  const batches: Job[][] = [extraJobs, ...chunkJobs(termJobs, 40)].filter((b) => b.length > 0)

  const seen = new Map<string, VideoItem>()

  function currentFiltered(): VideoItem[] {
    let items = Array.from(seen.values())
    if (opts.filter) items = items.filter(opts.filter)
    return items
  }

  for (const batch of batches) {
    const responses = await mapWithConcurrency(batch, concurrency, async (job) => ({
      job,
      json: await fetchJsonWithTimeout(job.url, timeoutMs),
    }))
    for (const { job, json } of responses) {
      if (!json) continue
      const data = json.data || json.results || []
      for (const raw of data) {
        const mapped = mapItem(raw, job.source, job.gayConfirmed, job.bodyConfirmed)
        if (!mapped.id) continue
        const key = `${mapped.source}:${mapped.id}`
        const existing = seen.get(key)
        if (existing) {
          if (mapped.confirmedGay) existing.confirmedGay = true
          if (mapped.confirmedBody) existing.confirmedBody = true
          continue
        }
        seen.set(key, mapped)
      }
    }
    opts.onBatch?.(currentFiltered())
  }

  return { results: currentFiltered() }
}

export async function random(source?: string) {
  if (source) {
    const res = await fetch(`${API_BASE}/${source}/random`)
    const json = await res.json()
    return json.data || json || {}
  }

  try {
    const res = await fetch(`${API_BASE}/random`)
    if (res.ok) {
      const json = await res.json()
      return json.data || json || {}
    }
  } catch (e) {}

  const res2 = await fetch(`${API_BASE}/pornhub/random`)
  const json2 = await res2.json()
  return json2.data || json2 || {}
}

export async function getById(id: string, source?: string) {
  // Prefer source-specific get: /<source>/get?id=...
  if (source) {
    const res = await fetch(`${API_BASE}/${source}/get?id=${encodeURIComponent(id)}`)
    const json = await res.json()
    // normalize detail: prefer json.data
    return Object.assign({}, json.data || json, { source: json.source, assets: json.assets })
  }

  // Try generic /video/:id
  try {
    const res = await fetch(`${API_BASE}/video/${encodeURIComponent(id)}`)
    if (res.ok) {
      const json = await res.json()
      return Object.assign({}, json.data || json, { source: json.source, assets: json.assets })
    }
  } catch (e) {}

  // Fallback: try common sources in order
  const common = ['pornhub','xhamster','xvideos','xnxx','spankbang']
  for (const s of common) {
    try {
      const res = await fetch(`${API_BASE}/${s}/get?id=${encodeURIComponent(id)}`)
      if (res.ok) {
        const json = await res.json()
        return Object.assign({}, json.data || json, { source: json.source, assets: json.assets })
      }
    } catch (e) {}
  }

  throw new Error('Video not found')
}

const api = { search, random, getById, searchAll, searchAllProgressive }
export default api
