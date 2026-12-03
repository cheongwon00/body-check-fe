// 랜덤 평가: 아직 평가하지 않은 사진이 한 장씩 나온다. 점수를 주거나 넘기면 다음 사진으로 간다.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ScoreButtons from '../components/ScoreButtons'
import { ApiError, errorMessage, fetchRandomImage, rateImage } from '../lib/api'
import type { ImageItem } from '../lib/api'
import { saveRatedScore } from '../lib/storage'
import { useTheme } from '../lib/theme'

/** 서버가 받는 제외 번호의 최대 개수 */
const MAX_EXCLUDE = 50

type Status = 'loading' | 'ready' | 'empty' | 'error'

export default function RandomRate() {
  const { text } = useTheme()

  const [image, setImage] = useState<ImageItem | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [count, setCount] = useState(0)
  const [last, setLast] = useState(0)
  const [skippedCount, setSkippedCount] = useState(0)

  // 넘긴 사진 번호들. 다음 사진을 고를 때 서버에 "이건 빼 달라"고 보낸다.
  // 화면을 다시 그릴 필요가 없는 값이라 state 대신 ref 에 둔다.
  const skipped = useRef<number[]>([])
  // 가장 최근 요청만 화면에 반영하기 위한 번호
  const requestNo = useRef(0)

  // 서버에서 다음 사진을 받아 온다.
  const fetchNext = useCallback(async () => {
    const current = ++requestNo.current
    try {
      const next = await fetchRandomImage(skipped.current.slice(-MAX_EXCLUDE))
      if (current !== requestNo.current) return
      setImage(next)
      setStatus(next ? 'ready' : 'empty')
    } catch (e) {
      if (current !== requestNo.current) return
      setError(errorMessage(e))
      setStatus('error')
    }
  }, [])

  // 화면에 들어오면 첫 사진을 받는다 (처음 상태가 이미 '불러오는 중'이다).
  useEffect(() => {
    void fetchNext()
  }, [fetchNext])

  const loadNext = () => {
    setStatus('loading')
    setError('')
    return fetchNext()
  }

  const rate = async (score: number) => {
    if (!image || busy) return
    setBusy(true)
    try {
      await rateImage(image.id, score)
      saveRatedScore(image.id, score)
      setCount((c) => c + 1)
      setLast(score)
    } catch (e) {
      // 이미 평가한 사진이면 그냥 다음으로 넘어간다. 그 밖의 오류는 알려 주고 멈춘다.
      if (!(e instanceof ApiError && e.code === 'ALREADY_RATED')) {
        setError(errorMessage(e))
        setBusy(false)
        return
      }
    }
    setBusy(false)
    await loadNext()
  }

  const skip = () => {
    if (!image || busy) return
    skipped.current.push(image.id)
    setSkippedCount(skipped.current.length)
    void loadNext()
  }

  const startOver = () => {
    skipped.current = []
    setSkippedCount(0)
    void loadNext()
  }

  return (
    <div className="rate-screen">
      {image && status !== 'empty' ? (
        <img className="photo" src={image.imageUrl} alt="평가할 몸 사진" style={{ opacity: status === 'loading' ? 0.5 : 1 }} />
      ) : (
        <div className="rate-empty" style={{ paddingBottom: 0 }}>
          {status === 'loading' && '불러오는 중…'}
          {status === 'error' && (
            <>
              <div>{error}</div>
              <button type="button" className="btn btn-accent" onClick={() => void loadNext()}>
                다시 시도
              </button>
            </>
          )}
          {status === 'empty' && (
            <>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--fg)' }}>더 보여 줄 사진이 없어요</div>
              <div>새 사진이 올라오면 여기에 나와요.</div>
              {skippedCount > 0 && (
                <button type="button" className="btn btn-accent" onClick={startOver}>
                  넘긴 사진 다시 보기
                </button>
              )}
              <Link to="/upload" className="btn btn-soft">
                내 사진 올리기
              </Link>
            </>
          )}
        </div>
      )}

      {count > 0 && (
        <div className="chip right">
          방금 {last}점 · {count}장 평가
        </div>
      )}

      {image && status !== 'empty' && (
        <div className="sheet">
          <div className="sheet-head">
            <span>{text.ask}</span>
            <button type="button" className="pill" disabled={busy || status === 'loading'} onClick={skip}>
              넘기기
            </button>
          </div>
          <ScoreButtons disabled={busy || status === 'loading'} onPick={rate} />
          {status === 'ready' && error && <div className="error">{error}</div>}
        </div>
      )}
    </div>
  )
}
