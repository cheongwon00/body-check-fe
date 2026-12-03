// 운영자: 사진 목록과 처리 (승인, 승인 취소, 삭제)
import { useCallback, useState } from 'react'
import Pager from '../components/Pager'
import { formatDateTime, scoreLabel } from '../lib/format'
import { changeImageStatus, fetchAdminImages } from './adminApi'
import type { AdminImage, ImageStatus } from './adminApi'
import { useAdminList } from './useAdminList'

const FILTERS: { status: ImageStatus; label: string }[] = [
  { status: 'PENDING', label: '미처리' },
  { status: 'APPROVED', label: '승인' },
  { status: 'DELETED', label: '삭제' },
]

export default function AdminImages() {
  const [status, setStatus] = useState<ImageStatus>('PENDING')
  const [page, setPage] = useState(0)
  /** 처리 중인 사진 번호 (버튼을 두 번 누르지 못하게) */
  const [busyId, setBusyId] = useState<number | null>(null)
  /** "삭제"를 한 번 눌러 확인을 기다리는 사진 번호 */
  const [confirmId, setConfirmId] = useState<number | null>(null)

  const load = useCallback(() => fetchAdminImages(status, page), [status, page])
  const { data, error, setError, reload, handleError } = useAdminList<AdminImage>(load)

  const changeFilter = (next: ImageStatus) => {
    setStatus(next)
    setPage(0)
    setConfirmId(null)
  }

  const change = async (image: AdminImage, next: ImageStatus) => {
    if (busyId !== null) return
    setBusyId(image.id)
    setError('')
    try {
      await changeImageStatus(image.id, next)
      setConfirmId(null)
      // 상태가 바뀐 사진은 지금 보고 있는 목록에서 빠지므로 다시 불러온다.
      // 마지막 페이지의 마지막 한 장을 처리했으면 앞 페이지로 간다.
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
        {data && <div className="small muted">모두 {data.totalElements}장 · 먼저 올라온 순</div>}
      </div>

      {error && <div className="error">{error}</div>}
      {!error && !data && <div className="status">불러오는 중…</div>}
      {data && data.content.length === 0 && <div className="status">해당하는 사진이 없어요.</div>}

      {data && data.content.length > 0 && (
        <div className="admin-grid">
          {data.content.map((image) => (
            <div key={image.id} className="card admin-item">
              <div className="admin-photo">
                {image.status === 'DELETED' ? (
                  // 삭제하면 사진 파일도 지워지므로 보여 줄 것이 없다.
                  '삭제된 사진'
                ) : (
                  <a href={image.imageUrl} target="_blank" rel="noreferrer" style={{ display: 'block', width: '100%', height: '100%' }}>
                    <img className="photo" src={image.imageUrl} alt={`${image.nickname} 님의 사진`} loading="lazy" />
                  </a>
                )}
              </div>
              <div className="admin-meta">
                <strong>{image.nickname}</strong>
                <span>
                  {scoreLabel(image.avgScore, image.ratingCount)} · {image.ratingCount}명 평가
                </span>
                <span>올림 {formatDateTime(image.createdAt)}</span>
                {image.reviewedAt && (
                  <span>
                    처리 {formatDateTime(image.reviewedAt)} · {image.reviewedBy}
                  </span>
                )}
              </div>

              {image.status !== 'DELETED' &&
                (confirmId === image.id ? (
                  <div className="admin-actions">
                    <button type="button" className="btn btn-soft" disabled={busyId !== null} onClick={() => setConfirmId(null)}>
                      취소
                    </button>
                    <button type="button" className="btn btn-danger" disabled={busyId !== null} onClick={() => change(image, 'DELETED')}>
                      정말 삭제
                    </button>
                  </div>
                ) : (
                  <div className="admin-actions">
                    <button type="button" className="btn btn-soft" disabled={busyId !== null} onClick={() => setConfirmId(image.id)}>
                      삭제
                    </button>
                    {image.status === 'PENDING' ? (
                      <button type="button" className="btn btn-accent" disabled={busyId !== null} onClick={() => change(image, 'APPROVED')}>
                        승인
                      </button>
                    ) : (
                      <button type="button" className="btn btn-soft" disabled={busyId !== null} onClick={() => change(image, 'PENDING')}>
                        승인 취소
                      </button>
                    )}
                  </div>
                ))}
              {confirmId === image.id && <div className="small muted">삭제하면 사진 파일까지 지워져 되돌릴 수 없어요.</div>}
            </div>
          ))}
        </div>
      )}

      <Pager page={page} totalPages={data?.totalPages ?? 0} onChange={setPage} />
    </div>
  )
}
