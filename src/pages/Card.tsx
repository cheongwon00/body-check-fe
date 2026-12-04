// 랭킹 카드: 비밀번호로 본인 확인 → 카드 그리기 → 이미지로 저장하거나 공유
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BackIcon } from '../components/Icons'
import { errorMessage, fetchRankingCard } from '../lib/api'
import type { RankingCard } from '../lib/api'
import { canvasToPng, drawCard } from '../lib/drawCard'
import { SERVICE_NAME, useTheme } from '../lib/theme'

export default function Card() {
  const { nickname = '' } = useParams()
  const { theme } = useTheme()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [password, setPassword] = useState('')
  const [card, setCard] = useState<RankingCard | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [usePhoto, setUsePhoto] = useState(true)
  const [ready, setReady] = useState(false)
  const [message, setMessage] = useState('')

  const confirm = async (event: FormEvent) => {
    event.preventDefault()
    if (busy || !password) return
    setBusy(true)
    setError('')
    try {
      setCard(await fetchRankingCard(nickname, password))
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  // 값, 사진 선택, 테마가 바뀔 때마다 카드를 다시 그린다.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!card || !canvas) return
    let cancelled = false
    setReady(false)
    drawCard(canvas, card, { usePhoto })
      .then(() => {
        if (!cancelled) setReady(true)
      })
      .catch(() => {
        if (cancelled) return
        if (usePhoto) {
          // 본인 사진을 불러오지 못하면 기본 이미지로 바꿔서라도 카드를 만들 수 있게 한다.
          setMessage('사진을 불러오지 못해 기본 이미지로 바꿨어요.')
          setUsePhoto(false)
        } else {
          setMessage('카드를 그리지 못했어요. 잠시 뒤 다시 시도해 주세요.')
        }
      })
    return () => {
      cancelled = true
    }
  }, [card, usePhoto, theme])

  const fileName = `${SERVICE_NAME}-${nickname}.png`

  const download = (blob: Blob) => {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.click()
    // 내려받기가 시작된 뒤에 임시 주소를 지운다.
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const save = async () => {
    if (!canvasRef.current || !ready) return
    try {
      download(await canvasToPng(canvasRef.current))
      setMessage('이미지로 저장했어요.')
    } catch {
      setMessage('저장하지 못했어요. 기본 이미지로 바꿔서 다시 시도해 주세요.')
    }
  }

  const share = async () => {
    if (!canvasRef.current || !ready) return
    try {
      const blob = await canvasToPng(canvasRef.current)
      const file = new File([blob], fileName, { type: 'image/png' })
      // 공유 창(인스타그램 등을 고르는 창)은 주로 모바일 브라우저에서만 된다.
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `${SERVICE_NAME} 랭킹 카드` })
        setMessage('')
      } else {
        download(blob)
        setMessage('이 브라우저는 바로 공유할 수 없어 이미지로 저장했어요. 인스타그램에서 저장된 이미지를 올려 주세요.')
      }
    } catch (e) {
      // 공유 창을 그냥 닫은 경우는 오류로 보지 않는다.
      if (e instanceof DOMException && e.name === 'AbortError') return
      setMessage('공유하지 못했어요. 저장을 눌러 이미지로 받아 주세요.')
    }
  }

  return (
    <div className="stack" style={{ alignItems: 'center' }}>
      <Link to={`/rank/${encodeURIComponent(nickname)}`} className="back">
        <BackIcon />
        뒤로
      </Link>

      {!card ? (
        <form className="card pad stack" style={{ width: '100%' }} onSubmit={confirm}>
          <div className="step-title">랭킹 카드 만들기</div>
          <div className="small muted">{nickname} 님의 사진을 올릴 때 정한 비밀번호를 입력해 주세요. 본인만 카드를 만들 수 있어요.</div>
          <label className="field">
            비밀번호
            <input
              className="input"
              type="password"
              value={password}
              autoComplete="off"
              placeholder="비밀번호"
              onChange={(event) => {
                setPassword(event.target.value)
                setError('')
              }}
            />
          </label>
          {error && <div className="error">{error}</div>}
          <button type="submit" className="btn btn-accent" disabled={busy || !password}>
            {busy ? '확인하는 중…' : '카드 만들기'}
          </button>
        </form>
      ) : (
        <>
          <canvas ref={canvasRef} className="card-preview" aria-label={`${card.nickname} 님의 랭킹 카드`} />

          <div className="seg">
            <button type="button" className={usePhoto ? 'active' : ''} onClick={() => setUsePhoto(true)}>
              사진 포함
            </button>
            <button type="button" className={usePhoto ? '' : 'active'} onClick={() => setUsePhoto(false)}>
              기본 이미지
            </button>
          </div>

          <div className="row-2" style={{ width: '100%' }}>
            <button type="button" className="btn btn-soft" disabled={!ready} onClick={save}>
              저장
            </button>
            <button type="button" className="btn btn-accent" disabled={!ready} onClick={share}>
              인스타에 공유
            </button>
          </div>

          {message && <div className="toast">{message}</div>}
        </>
      )}
    </div>
  )
}
