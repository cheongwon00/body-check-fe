// 프로필: 닉네임으로 찾은 사진의 점수, 순위, 평가자 수. 여기서 사진을 지우거나 랭킹 카드를 만든다.
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BackIcon } from '../components/Icons'
import { deleteImage, errorMessage, fetchRankingByNickname } from '../lib/api'
import type { RankingItem } from '../lib/api'
import { formatScore, rankLabel } from '../lib/format'
import { getMyNickname, saveMyNickname } from '../lib/storage'

export default function Profile() {
  const { nickname = '' } = useParams()
  // key: 다른 닉네임으로 넘어가면 화면을 새로 만들어 이전 사진의 상태가 남지 않게 한다.
  return <ProfileView key={nickname} nickname={nickname} />
}

function ProfileView({ nickname }: { nickname: string }) {
  const [item, setItem] = useState<RankingItem | null>(null)
  const [error, setError] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleted, setDeleted] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchRankingByNickname(nickname)
      .then((result) => {
        if (!cancelled) setItem(result)
      })
      .catch((e) => {
        if (!cancelled) setError(errorMessage(e))
      })
    return () => {
      cancelled = true
    }
  }, [nickname])

  const confirmDelete = async (event: FormEvent) => {
    event.preventDefault()
    if (!item || busy || !password) return
    setBusy(true)
    setDeleteError('')
    try {
      await deleteImage(item.nickname, password)
      if (getMyNickname() === item.nickname) saveMyNickname(null)
      setDeleted(true)
      setDeleteOpen(false)
    } catch (e) {
      setDeleteError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack">
      <Link to="/rank" className="back">
        <BackIcon />
        랭킹
      </Link>

      {error && <div className="status">{error}</div>}
      {!error && !item && <div className="status">불러오는 중…</div>}

      {item && (
        <>
          <div className="card" style={{ padding: '18px 18px 8px' }}>
            <div className="profile-top">
              <div className="profile-photo">
                {!deleted && <img className="photo" src={item.imageUrl} alt={`${item.nickname} 님의 사진`} />}
              </div>
              <div className="stack" style={{ gap: 4 }}>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{item.nickname}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <div className="big-score">{formatScore(item.avgScore, item.ratingCount)}</div>
                  <div className="muted" style={{ fontSize: 14 }}>
                    / 5점
                  </div>
                </div>
              </div>
            </div>
            <div className="stat-row">
              <span className="muted">랭킹</span>
              <strong>{rankLabel(item.rank)}</strong>
            </div>
            <div className="stat-row">
              <span className="muted">평가자</span>
              <strong>{item.ratingCount}명</strong>
            </div>
          </div>

          {item.rank === null && !deleted && (
            <div className="small muted" style={{ padding: '0 4px' }}>
              평가를 5개 이상 받으면 순위가 매겨져요.
            </div>
          )}

          {deleted ? (
            <div className="card" style={{ padding: '16px 18px', fontSize: 15, fontWeight: 700 }}>
              사진이 삭제됐어요.
            </div>
          ) : (
            <>
              <div className="row-2">
                <button type="button" className="btn btn-soft" onClick={() => setDeleteOpen((open) => !open)}>
                  사진 삭제
                </button>
                <Link to={`/rank/${encodeURIComponent(item.nickname)}/card`} className="btn btn-accent">
                  랭킹 카드 만들기
                </Link>
              </div>

              {deleteOpen && (
                <form className="card pad stack" style={{ gap: 10 }} onSubmit={confirmDelete}>
                  <label className="field">
                    올릴 때 정한 비밀번호
                    <input
                      className="input"
                      type="password"
                      value={password}
                      autoComplete="off"
                      placeholder="비밀번호"
                      onChange={(event) => {
                        setPassword(event.target.value)
                        setDeleteError('')
                      }}
                    />
                  </label>
                  {deleteError && <div className="error">{deleteError}</div>}
                  <div className="small muted">삭제하면 되돌릴 수 없고, 같은 닉네임은 다시 쓸 수 없어요.</div>
                  <button type="submit" className="btn btn-strong" style={{ height: 50 }} disabled={busy || !password}>
                    {busy ? '삭제하는 중…' : '삭제 확인'}
                  </button>
                </form>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
