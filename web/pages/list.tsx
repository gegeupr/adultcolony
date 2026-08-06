import { useState, useEffect } from 'react'
import VideoCard from '../components/VideoCard'
import api from '../lib/api'

export default function ListPage() {
  const [q, setQ] = useState('muscular')
  const [source, setSource] = useState('')
  const [duration, setDuration] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [data, setData] = useState<any>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)

  async function doSearch(p = 1) {
    setLoading(true)
    try {
      const res = await api.search(q, { page: p, source: source || undefined, duration: duration || undefined })
      // apply persistent tag filters
      const filtered = filterResults(res)
      setData(filtered)
      setPage(p)
    } catch (err) {
      setData({ error: String(err) })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    try {
      const raw = localStorage.getItem('gayFilters')
      if (raw) setSelectedTags(JSON.parse(raw))
    } catch (e) {}
  }, [])

  function filterResults(res: any) {
    if (!selectedTags || selectedTags.length === 0) return res
    const items = (res.results || []).filter((it: any) => {
      const lowerTags = (it.tags || []).map((t: string) => t.toLowerCase())
      const title = (it.title || '').toLowerCase()
      return selectedTags.some(st => lowerTags.includes(st.toLowerCase()) || title.includes(st.toLowerCase()))
    })
    return { ...res, results: items }
  }

  const currentPage = data?.page ?? data?.current_page ?? data?.pagination?.page ?? page
  const totalPages = data?.total_pages ?? data?.totalPages ?? data?.pagination?.total_pages ?? undefined
  const perPage = data?.per_page ?? data?.perPage ?? data?.pagination?.per_page ?? 20

  return (
    <div className="container">
      <h1 style={{ marginBottom: 12 }}>Explorar — Homens Fortes</h1>
      <div style={{ marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} style={{ padding: 8, width: '40%' }} />
        <input value={source} onChange={(e) => setSource(e.target.value)} placeholder="Fonte (ex: pornhub)" style={{ padding: 8, width: '18%' }} />
        <select value={duration} onChange={(e) => setDuration(e.target.value)} style={{ padding: 8 }}>
          <option value="">Duração</option>
          <option value="short">Curto &lt; 5m</option>
          <option value="medium">Médio 5-20m</option>
          <option value="long">Longo &gt; 20m</option>
        </select>
        <button onClick={() => doSearch(1)} className="btn">Buscar</button>
      </div>

      {loading && <div>Carregando...</div>}

      {data && Array.isArray(data.results) ? (
        <div>
          <div className="grid-videos">
            {data.results.map((v: any) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>

          <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => doSearch(Math.max(1, (currentPage || 1) - 1))} className="btn-ghost" disabled={(currentPage || 1) <= 1}>Anterior</button>
            <span style={{ color: 'var(--muted)' }}>Página {(currentPage || page)}{totalPages ? ` de ${totalPages}` : ''}</span>
            <button onClick={() => doSearch((currentPage || page) + 1)} className="btn-ghost" disabled={totalPages ? (currentPage || 1) >= totalPages : (data.results.length < perPage)}>Próxima</button>
          </div>
        </div>
      ) : (
        <pre>{JSON.stringify(data, null, 2)}</pre>
      )}
    </div>
  )
}
