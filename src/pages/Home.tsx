// 홈: 공지, 슬로건, 최신순 사진 목록(6장씩), 페이지 이동
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CloseIcon } from '../components/Icons'
import { errorMessage, fetchImages } from '../lib/api'
import type { ImageItem, Page } from '../lib/api'
import { scoreLabel } from '../lib/format'
import { closeNotice, isNoticeClosed } from '../lib/storage'
import { useTheme } from '../lib/theme'

/** 페이지 번호 버튼은 현재 페이지 주변으로 최대 5개만 보여 준다. */
function pageNumbers(current: number, total: number): number[] {
  const size = Math.min(5, total)
  const start = Math.max(0, Math.min(current - 2, total - size))
  return Array.from({ length: size }, (_, i) => start + i)
}

export default function Home() {
  const { text } = useTheme()
  const [params, setParams] = useSearchParams()
  // 주소에는 1부터(?page=2), 서버에는 0부터 보낸다.
  const page = Math.max(0, Number(params.get('page') ?? '1') - 1 || 0)

  const [data, setData] = useState<Page<ImageItem> | null>(null)
  const [error, setError] = useState('')
  const [showNotice, setShowNotice] = useState(() => !isNoticeClosed())

  useEffect(() => {
    let cancelled = false
    fetchImages(page)
      .then((result) => {
        if (cancelled) return
        setData(result)
        setError('')
      })
      .catch((e) => {
        if (!cancelled) setError(errorMessage(e))
      })
    // 응답이 오기 전에 다른 페이지로 넘어갔으면 늦게 온 응답은 버린다.
    return () => {
      cancelled = true
    }
  }, [page])

  const goPage = (next: number) => setParams(next === 0 ? {} : { page: String(next + 1) })
  const totalPages = data?.totalPages ?? 0

  return (
    <div className="stack">
      {showNotice && (
        <div className="card notice">
          <div className="notice-badge">공지</div>
          <div style={{ flex: 1, fontSize: 14, fontWeight: 700 }}>얼굴이 보이는 사진은 삭제돼요</div>
          <button
            type="button"
            className="icon-btn"
            aria-label="공지 닫기"
            onClick={() => {
              closeNotice()
              setShowNotice(false)
            }}
          >
            <CloseIcon />
          </button>
        </div>
      )}

      <div className="card hero">
        <div className="hero-band" />
        <div className="slogan">{text.slogan}</div>
      </div>

      <div className="section-head">
        <div className="section-title">사진 목록</div>
        <div className="small muted">눌러서 평가하기</div>
      </div>

      {error && <div className="status">{error}</div>}
      {!error && !data && <div className="status">불러오는 중…</div>}
      {data && data.content.length === 0 && (
        <div className="status">아직 올라온 사진이 없어요. 첫 번째로 올려 보세요.</div>
      )}

      {data && data.content.length > 0 && (
        <div className="feed">
          {data.content.map((image) => (
            <Link key={image.id} to={`/photo/${encodeURIComponent(image.nickname)}`} className="card feed-item">
              <div className="feed-photo">
                <img className="photo" src={image.imageUrl} alt={`${image.nickname} 님의 사진`} loading="lazy" />
              </div>
              <div className="feed-meta">
                <div style={{ fontSize: 18, fontWeight: 700 }}>{scoreLabel(image.avgScore, image.ratingCount)}</div>
                <div className="small muted">{image.ratingCount}명 평가</div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pager">
          <button type="button" className="pager-btn" disabled={page === 0} onClick={() => goPage(page - 1)}>
            이전
          </button>
          {pageNumbers(page, totalPages).map((n) => (
            <button
              key={n}
              type="button"
              className={n === page ? 'pager-num active' : 'pager-num'}
              aria-current={n === page ? 'page' : undefined}
              onClick={() => goPage(n)}
            >
              {n + 1}
            </button>
          ))}
          <button type="button" className="pager-btn" disabled={page >= totalPages - 1} onClick={() => goPage(page + 1)}>
            다음
          </button>
        </div>
      )}

      <Link to="/inquiry" className="footer-link">
        문의하기
      </Link>
    </div>
  )
}
