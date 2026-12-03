// 문의 남기기. 답변은 하지 않으므로 연락처를 받지 않는다.
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { BackIcon } from '../components/Icons'
import { createInquiry, errorMessage } from '../lib/api'

const MAX_LENGTH = 1000

export default function Inquiry() {
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy || !content.trim()) return
    setBusy(true)
    setError('')
    try {
      await createInquiry(content)
      setDone(true)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack">
      <Link to="/" className="back">
        <BackIcon />
        홈
      </Link>
      <h1 className="page-title">문의하기</h1>

      {done ? (
        <div className="card stack" style={{ padding: '20px 18px' }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent-text)' }}>접수됐어요</div>
          <div style={{ fontSize: 14 }}>운영자가 확인하고 처리할게요. 따로 답변은 드리지 않아요.</div>
          <Link to="/" className="btn btn-accent" style={{ height: 52 }}>
            홈으로
          </Link>
        </div>
      ) : (
        <form className="card pad stack" onSubmit={submit}>
          <label className="field">
            문의 내용
            <textarea
              className="input"
              value={content}
              maxLength={MAX_LENGTH}
              placeholder="불편한 점이나 지워야 할 사진을 알려 주세요. 사진에 대한 문의면 닉네임을 같이 적어 주세요."
              onChange={(event) => setContent(event.target.value)}
            />
          </label>
          <div className="small muted" style={{ textAlign: 'right' }}>
            {content.length} / {MAX_LENGTH}
          </div>
          <div className="small muted">답변은 드리지 않아요. 연락처는 적지 않아도 돼요.</div>
          {error && <div className="error">{error}</div>}
          <button type="submit" className="btn btn-accent" disabled={busy || !content.trim()}>
            {busy ? '보내는 중…' : '보내기'}
          </button>
        </form>
      )}
    </div>
  )
}
