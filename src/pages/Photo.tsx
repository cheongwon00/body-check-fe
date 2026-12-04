// 개별 평가: 목록에서 고른 사진 한 장을 평가한다.
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BackIcon } from '../components/Icons'
import ScoreButtons from '../components/ScoreButtons'
import { ApiError, errorMessage, fetchImageByNickname, rateImage } from '../lib/api'
import type { ImageItem } from '../lib/api'
import { updateFeedItem } from '../lib/feedCache'
import { scoreLabel } from '../lib/format'
import { getRatedScore, saveRatedScore } from '../lib/storage'
import { useTheme } from '../lib/theme'

export default function Photo() {
  const { nickname = '' } = useParams()
  // key: 다른 닉네임으로 넘어가면 화면을 새로 만들어 이전 사진의 상태가 남지 않게 한다.
  return <PhotoView key={nickname} nickname={nickname} />
}

function PhotoView({ nickname }: { nickname: string }) {
  const { text } = useTheme()

  const [image, setImage] = useState<ImageItem | null>(null)
  const [error, setError] = useState('')
  /** 내가 준 점수. 0 이면 "이미 평가했지만 점수는 모름"(다른 기기에서 평가한 경우) */
  const [myScore, setMyScore] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchImageByNickname(nickname)
      .then((result) => {
        if (cancelled) return
        setImage(result)
        setMyScore(getRatedScore(result.id))
      })
      .catch((e) => {
        if (!cancelled) setError(errorMessage(e))
      })
    return () => {
      cancelled = true
    }
  }, [nickname])

  const rate = async (score: number) => {
    if (!image || busy) return
    setBusy(true)
    setError('')
    try {
      const result = await rateImage(image.id, score)
      saveRatedScore(image.id, score)
      setMyScore(score)
      // 홈으로 돌아갔을 때도 바뀐 점수가 보이게 한다.
      updateFeedItem(image.id, result.avgScore, result.ratingCount)
      // 방금 준 점수가 반영된 평균과 평가 수로 바꿔 보여 준다.
      setImage({ ...image, avgScore: result.avgScore, ratingCount: result.ratingCount })
    } catch (e) {
      if (e instanceof ApiError && e.code === 'ALREADY_RATED') {
        setMyScore(0)
      } else {
        setError(errorMessage(e))
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rate-screen">
      {image ? (
        <img className="photo" src={image.imageUrl} alt={`${image.nickname} 님의 사진`} />
      ) : (
        <div className="rate-empty">{error || '불러오는 중…'}</div>
      )}

      <Link to="/" className="back chip-back">
        <BackIcon />
        목록
      </Link>
      {image && <div className="chip right">{scoreLabel(image.avgScore, image.ratingCount)} · {image.ratingCount}명 평가</div>}

      {image && (
        <div className="sheet">
          {myScore === null ? (
            <>
              <div className="sheet-head">{text.ask}</div>
              <ScoreButtons disabled={busy} onPick={rate} />
              {error && <div className="error">{error}</div>}
            </>
          ) : (
            <>
              <div className="sheet-head">{myScore > 0 ? `${myScore}점으로 평가했어요` : '이미 평가한 사진이에요'}</div>
              <div className="row-2">
                <Link to="/" className="btn btn-soft">
                  목록으로
                </Link>
                <Link to="/rate" className="btn btn-accent">
                  랜덤으로 더 평가하기
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
