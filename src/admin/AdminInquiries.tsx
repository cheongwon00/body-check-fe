// 운영자: 문의 목록과 처리 상태 변경
import { useCallback, useState } from 'react'
import Pager from '../components/Pager'
import { formatDateTime } from '../lib/format'
import { changeInquiryStatus, fetchAdminInquiries } from './adminApi'
import type { AdminInquiry, InquiryStatus } from './adminApi'
import { useAdminList } from './useAdminList'

const FILTERS: { status: InquiryStatus; label: string }[] = [
  { status: 'PENDING', label: '미처리' },
  { status: 'DONE', label: '처리 완료' },
]

export default function AdminInquiries() {
  const [status, setStatus] = useState<InquiryStatus>('PENDING')
  const [page, setPage] = useState(0)
  const [busyId, setBusyId] = useState<number | null>(null)

  const load = useCallback(() => fetchAdminInquiries(status, page), [status, page])
  const { data, error, setError, reload, handleError } = useAdminList<AdminInquiry>(load)

  const changeFilter = (next: InquiryStatus) => {
    setStatus(next)
    setPage(0)
  }

  const change = async (inquiry: AdminInquiry, next: InquiryStatus) => {
    if (busyId !== null) return
    setBusyId(inquiry.id)
    setError('')
    try {
      await changeInquiryStatus(inquiry.id, next)
      if (data && data.content.length === 1 && page > 0) setPage(page - 1)
      else reload()
    } catch (e) {
      handleError(e)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="stack">
      <div className="admin-head">
        <div className="filter">
          {FILTERS.map((filter) => (
            <button
              key={filter.status}
              type="button"
              className={filter.status === status ? 'active' : ''}
              onClick={() => changeFilter(filter.status)}
            >
              {filter.label}
            </button>
          ))}
        </div>
        {data && <div className="small muted">모두 {data.totalElements}개 · 먼저 들어온 순</div>}
      </div>

      {error && <div className="error">{error}</div>}
      {!error && !data && <div className="status">불러오는 중…</div>}
      {data && data.content.length === 0 && <div className="status">해당하는 문의가 없어요.</div>}

      {data?.content.map((inquiry) => (
        <div key={inquiry.id} className="card inquiry">
          <pre className="inquiry-content">{inquiry.content}</pre>
          <div className="inquiry-foot">
            <div>
              #{inquiry.id} · 접수 {formatDateTime(inquiry.createdAt)}
              {inquiry.processedAt && (
                <>
                  <br />
                  처리 {formatDateTime(inquiry.processedAt)} · {inquiry.processedBy}
                </>
              )}
            </div>
            {inquiry.status === 'PENDING' ? (
              <button type="button" className="btn btn-accent" disabled={busyId !== null} onClick={() => change(inquiry, 'DONE')}>
                처리 완료
              </button>
            ) : (
              <button type="button" className="btn btn-soft" disabled={busyId !== null} onClick={() => change(inquiry, 'PENDING')}>
                미처리로
              </button>
            )}
          </div>
        </div>
      ))}

      <Pager page={page} totalPages={data?.totalPages ?? 0} onChange={setPage} />
    </div>
  )
}
