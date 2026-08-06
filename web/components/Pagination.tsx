interface PaginationProps {
  page: number
  totalPages: number
  disabled?: boolean
  onChange: (page: number) => void
}

export default function Pagination({ page, totalPages, disabled, onChange }: PaginationProps) {
  const windowSize = 2
  const start = Math.max(1, page - windowSize)
  const end = Math.min(totalPages, page + windowSize)
  const pages: number[] = []
  for (let p = start; p <= end; p++) pages.push(p)

  return (
    <div className="pager-row">
      <button className="btn-ghost" disabled={disabled || page <= 1} onClick={() => onChange(1)}>
        « Primeira
      </button>
      <button className="btn-ghost" disabled={disabled || page <= 1} onClick={() => onChange(page - 1)}>
        Anterior
      </button>

      {start > 1 && <span className="pager-ellipsis">…</span>}
      {pages.map((p) => (
        <button
          key={p}
          className={`btn-ghost pager-num${p === page ? ' active' : ''}`}
          disabled={disabled}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
      {end < totalPages && <span className="pager-ellipsis">…</span>}

      <button className="btn-ghost" disabled={disabled || page >= totalPages} onClick={() => onChange(page + 1)}>
        Próxima
      </button>
      <button className="btn-ghost" disabled={disabled || page >= totalPages} onClick={() => onChange(totalPages)}>
        Última »
      </button>
    </div>
  )
}
