// 랭킹: TOP 20 목록과 닉네임 검색
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronIcon } from '../components/Icons'
import { ApiError, errorMessage, fetchRankingByNickname, fetchRankings } from '../lib/api'
import type { RankingItem } from '../lib/api'
import { formatScore } from '../lib/format'
import { getMyNickname } from '../lib/storage'
import { useTheme } from '../lib/theme'

export default function Rank() {
  const { text } = useTheme()
  const navigate = useNavigate()

  const [ranks, setRanks] = useState<RankingItem[] | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [searchError, setSearchError] = useState('')
  const [searching, setSearching] = useState(false)
  const myNickname = getMyNickname()

  useEffect(() => {
    let cancelled = false
    fetchRankings()
      .then((result) => {
        if (!cancelled) setRanks(result)
      })
      .catch((e) => {
        if (!cancelled) setError(errorMessage(e))
      })
    return () => {
      cancelled = true
    }
  }, [])

  // 입력하는 동안에는 TOP 20 안에서 걸러 보여 주고,
  // 검색 버튼을 누르면 TOP 20 밖의 사진도 닉네임으로 찾아 이동한다.
  const keyword = query.trim()
  const shown = (ranks ?? []).filter((item) => !keyword || item.nickname.includes(keyword))

  const search = async (event: FormEvent) => {
    event.preventDefault()
    if (!keyword || searching) return
    setSearching(true)
    setSearchError('')
    try {
      const found = await fetchRankingByNickname(keyword)
      navigate(`/rank/${encodeURIComponent(found.nickname)}`)
    } catch (e) {
      setSearchError(e instanceof ApiError && e.code === 'IMAGE_NOT_FOUND' ? '그런 닉네임이 없어요.' : errorMessage(e))
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="stack">
      <h1 className="page-title">{text.rankTitle}</h1>

      <form className="search" onSubmit={search}>
        <input
          className="input"
          type="text"
          aria-label="닉네임 검색"
          placeholder="닉네임 검색"
          value={query}
          maxLength={20}
          onChange={(event) => {
            setQuery(event.target.value)
            setSearchError('')
          }}
        />
        <button type="submit" className="btn btn-accent" style={{ height: 50 }} disabled={!keyword || searching}>
          찾기
        </button>
      </form>
      {searchError && <div className="error">{searchError}</div>}

      {myNickname && (
        <Link to={`/rank/${encodeURIComponent(myNickname)}`} className="pill" style={{ alignSelf: 'flex-start' }}>
          내 사진 보기 ({myNickname})
        </Link>
      )}

      {error && <div className="status">{error}</div>}
      {!error && !ranks && <div className="status">불러오는 중…</div>}
      {ranks && ranks.length === 0 && (
        <div className="status">아직 랭킹이 없어요. 평가를 5개 이상 받은 사진부터 순위가 매겨져요.</div>
      )}

      {ranks && ranks.length > 0 && (
        <div className="card rank-list">
          {shown.length === 0 && (
            <div className="muted" style={{ padding: '18px 0', fontSize: 14 }}>
              TOP 20 안에는 없어요. 찾기를 누르면 전체에서 찾아요.
            </div>
          )}
          {shown.map((item) => (
            <Link key={item.id} to={`/rank/${encodeURIComponent(item.nickname)}`} className="rank-row">
              <div className={item.rank !== null && item.rank <= 3 ? 'rank-no top' : 'rank-no'}>{item.rank}</div>
              <div className="rank-thumb">
                <img className="photo" src={item.imageUrl} alt="" loading="lazy" />
              </div>
              <div className="rank-name">
                <span>{item.nickname}</span>
                <span className="small muted" style={{ fontWeight: 400 }}>
                  {item.ratingCount}명 평가
                </span>
              </div>
              <div className="rank-score">{formatScore(item.avgScore, item.ratingCount)}점</div>
              <ChevronIcon />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
