// 홈: 최신 사진을 두 줄로 크게 보여 주는 갤러리. 아래로 내리면 다음 사진을 이어서 불러온다.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CloseIcon, StarIcon } from '../components/Icons'
import { errorMessage, fetchImages } from '../lib/api'
import { REFRESH_HOME_EVENT } from '../lib/events'
import { clearFeed, loadFeed, saveFeed, saveFeedScroll } from '../lib/feedCache'
import type { FeedState } from '../lib/feedCache'
import { closeNotice, isNoticeClosed } from '../lib/storage'

const EMPTY: FeedState = { items: [], nextPage: 0, done: false }

export default function Home() {
  // 방금 보던 목록이 남아 있으면 그대로 이어서 보여 준다.
  const [feed, setFeed] = useState<FeedState>(() => loadFeed() ?? EMPTY)
  const [error, setError] = useState('')
  const [showNotice, setShowNotice] = useState(() => !isNoticeClosed())

  const rootRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  // 화면을 다시 그릴 필요가 없는 값들은 ref 에 둔다.
  const feedRef = useRef(feed)
  const loadingRef = useRef(false)
  /** 새로고침하면 올라가는 번호. 새로고침 전에 보낸 요청의 응답을 버리는 데 쓴다 */
  const generationRef = useRef(0)

  const applyFeed = useCallback((next: FeedState) => {
    feedRef.current = next
    saveFeed(next)
    setFeed(next)
  }, [])

  /** 다음 페이지를 불러와 목록 뒤에 붙인다. */
  const loadMore = useCallback(async () => {
    const current = feedRef.current
    if (loadingRef.current || current.done) return
    loadingRef.current = true
    const generation = generationRef.current
    try {
      const page = await fetchImages(current.nextPage)
      if (generation !== generationRef.current) return
      // 그 사이 새 사진이 올라오면 페이지가 한 칸씩 밀려 같은 사진이 또 올 수 있다. 이미 있는 사진은 뺀다.
      const known = new Set(current.items.map((item) => item.id))
      applyFeed({
        items: [...current.items, ...page.content.filter((item) => !known.has(item.id))],
        nextPage: page.page + 1,
        done: page.page + 1 >= page.totalPages,
      })
      setError('')
    } catch (e) {
      if (generation === generationRef.current) setError(errorMessage(e))
    } finally {
      if (generation === generationRef.current) loadingRef.current = false
    }
  }, [applyFeed])

  // 목록 끝의 표시가 화면에 들어오면 다음 페이지를 불러온다 (처음 들어왔을 때도 이걸로 시작된다).
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || feed.done || error) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadMore()
      },
      // 스크롤되는 영역(.body)을 기준으로, 끝에 닿기 조금 전에 미리 불러온다.
      { root: sentinel.closest('.body'), rootMargin: '600px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [feed, error, loadMore])

  // 돌아왔을 때 보던 자리로 스크롤을 되돌리고, 스크롤할 때마다 위치를 기억해 둔다.
  useLayoutEffect(() => {
    const scroller = rootRef.current?.closest('.body')
    if (!scroller) return
    scroller.scrollTop = loadFeed()?.scrollTop ?? 0
    const onScroll = () => saveFeedScroll(scroller.scrollTop)
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => scroller.removeEventListener('scroll', onScroll)
  }, [])

  // 홈 탭을 다시 누르면 맨 위로 올라가 처음부터 새로 불러온다.
  useEffect(() => {
    const refresh = () => {
      generationRef.current++
      loadingRef.current = false
      clearFeed()
      rootRef.current?.closest('.body')?.scrollTo({ top: 0 })
      setError('')
      applyFeed(EMPTY)
    }
    window.addEventListener(REFRESH_HOME_EVENT, refresh)
    return () => window.removeEventListener(REFRESH_HOME_EVENT, refresh)
  }, [applyFeed])

  const isEmpty = feed.done && feed.items.length === 0

  return (
    <div ref={rootRef} className="home">
      {showNotice && (
        <div className="notice-line">
          <span>얼굴이 보이는 사진은 삭제돼요</span>
          <button
            type="button"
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

      <div className="home-head">
        <h1 className="home-title">최신 사진</h1>
        <span className="small muted">사진을 누르면 평가할 수 있어요</span>
      </div>

      {isEmpty ? (
        <div className="home-empty">
          <div style={{ fontSize: 17, fontWeight: 700 }}>아직 올라온 사진이 없어요</div>
          <div className="muted" style={{ fontSize: 14 }}>
            첫 번째로 올려 보세요.
          </div>
          <Link to="/upload" className="btn btn-accent" style={{ height: 48, padding: '0 22px' }}>
            내 사진 올리기
          </Link>
        </div>
      ) : (
        <div className="gallery">
          {feed.items.map((image) => (
            <Link key={image.id} to={`/photo/${encodeURIComponent(image.nickname)}`} className="tile">
              <img className="photo" src={image.imageUrl} alt={`${image.nickname} 님의 사진`} loading="lazy" />
              <div className="tile-info">
                {image.ratingCount > 0 ? (
                  <>
                    <span className="tile-score">
                      <StarIcon />
                      {image.avgScore.toFixed(2)}
                    </span>
                    <span>{image.ratingCount}명</span>
                  </>
                ) : (
                  <span className="tile-new">첫 평가를 기다려요</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      {error ? (
        <div className="home-end">
          <div>{error}</div>
          <button
            type="button"
            className="pill"
            onClick={() => {
              setError('')
              void loadMore()
            }}
          >
            다시 시도
          </button>
        </div>
      ) : (
        !feed.done && (
          <div ref={sentinelRef} className="home-end">
            불러오는 중…
          </div>
        )
      )}

      {feed.done && !isEmpty && (
        <div className="home-end">
          <div>마지막 사진이에요</div>
          <Link to="/inquiry" className="footer-link">
            문의하기
          </Link>
        </div>
      )}
      {isEmpty && (
        <Link to="/inquiry" className="footer-link">
          문의하기
        </Link>
      )}
    </div>
  )
}
