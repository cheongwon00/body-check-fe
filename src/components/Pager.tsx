// 페이지 이동 버튼 (이전, 번호, 다음). 홈과 운영자 목록이 함께 쓴다.

interface Props {
  /** 현재 페이지 (0부터) */
  page: number
  totalPages: number
  onChange: (page: number) => void
}

/** 번호 버튼은 현재 페이지 주변으로 최대 5개만 보여 준다. */
function pageNumbers(current: number, total: number): number[] {
  const size = Math.min(5, total)
  const start = Math.max(0, Math.min(current - 2, total - size))
  return Array.from({ length: size }, (_, i) => start + i)
}

export default function Pager({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null
  return (
    <div className="pager">
      <button type="button" className="pager-btn" disabled={page === 0} onClick={() => onChange(page - 1)}>
        이전
      </button>
      {pageNumbers(page, totalPages).map((n) => (
        <button
          key={n}
          type="button"
          className={n === page ? 'pager-num active' : 'pager-num'}
          aria-current={n === page ? 'page' : undefined}
          onClick={() => onChange(n)}
        >
          {n + 1}
        </button>
      ))}
      <button type="button" className="pager-btn" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>
        다음
      </button>
    </div>
  )
}
