// 운영자 로그인
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { errorMessage } from '../lib/api'
import { adminLogin } from './adminApi'
import { getAdminToken, saveAdminToken } from './adminAuth'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // 이미 로그인돼 있으면 바로 목록으로 보낸다.
  if (getAdminToken()) {
    return <Navigate to="/admin/images" replace />
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy || !loginId.trim() || !password) return
    setBusy(true)
    setError('')
    try {
      const result = await adminLogin(loginId.trim(), password)
      saveAdminToken({ accessToken: result.accessToken, expiresAt: result.expiresAt })
      navigate('/admin/images', { replace: true })
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin">
      <main className="admin-body">
        <form className="card pad stack login-box" onSubmit={submit}>
          <div className="step-title">몸생몸사 운영자 로그인</div>
          <label className="field">
            아이디
            <input
              className="input"
              type="text"
              value={loginId}
              autoComplete="username"
              autoCapitalize="none"
              onChange={(event) => setLoginId(event.target.value)}
            />
          </label>
          <label className="field">
            비밀번호
            <input
              className="input"
              type="password"
              value={password}
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error && <div className="error">{error}</div>}
          <button type="submit" className="btn btn-accent" disabled={busy || !loginId.trim() || !password}>
            {busy ? '확인하는 중…' : '로그인'}
          </button>
        </form>
      </main>
    </div>
  )
}
