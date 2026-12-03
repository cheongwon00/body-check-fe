// 올리기: 사진 고르기 → 자르기 → 닉네임과 비밀번호 → 올리기
import { useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Cropper from '../components/Cropper'
import type { CropperHandle } from '../components/Cropper'
import { PlusIcon } from '../components/Icons'
import { errorMessage, uploadImage } from '../lib/api'
import { saveMyNickname } from '../lib/storage'

// 서버와 같은 규칙. 서버에 보내기 전에 먼저 걸러서 바로 알려 준다 (서버도 다시 검사한다).
const NICKNAME_RULE = /^[가-힣a-zA-Z0-9_]{2,20}$/
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export default function Upload() {
  const fileInput = useRef<HTMLInputElement>(null)
  const cropper = useRef<CropperHandle>(null)

  const [file, setFile] = useState<File | null>(null)
  const [nickname, setNickname] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [doneNickname, setDoneNickname] = useState('')

  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0]
    // 같은 파일을 다시 골라도 반응하도록 입력값을 비운다.
    event.target.value = ''
    if (!picked) return
    if (!ALLOWED_TYPES.includes(picked.type)) {
      setError('JPEG, PNG, WebP 사진만 올릴 수 있어요.')
      return
    }
    setError('')
    setFile(picked)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return
    const trimmed = nickname.trim()
    if (!file) return setError('사진을 선택해 주세요.')
    if (!NICKNAME_RULE.test(trimmed)) return setError('닉네임은 한글, 영문, 숫자, 밑줄(_)로 2~20자여야 해요.')
    if (password.length < 4 || password.length > 50) return setError('비밀번호는 4~50자여야 해요.')

    setBusy(true)
    setError('')
    try {
      const cropped = await cropper.current!.toBlob()
      const result = await uploadImage(cropped, trimmed, password)
      saveMyNickname(result.nickname)
      setDoneNickname(result.nickname)
    } catch (e) {
      // 서버 오류(ApiError)와 사진 자르기 오류 모두 message 에 보여 줄 문구가 들어 있다.
      setError(e instanceof Error ? e.message : errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  if (doneNickname) {
    return (
      <div className="stack">
        <h1 className="page-title">내 사진 올리기</h1>
        <div className="card stack" style={{ padding: '20px 18px' }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent-text)' }}>올라갔어요</div>
          <div style={{ fontSize: 14 }}>
            {doneNickname} 님의 사진이 평가 목록에 들어갔어요. 점수는 랭킹에서 닉네임으로 찾을 수 있어요.
          </div>
          <div className="row-half">
            <Link to={`/rank/${encodeURIComponent(doneNickname)}`} className="btn btn-soft" style={{ height: 52 }}>
              내 점수 찾기
            </Link>
            <Link to="/rate" className="btn btn-accent" style={{ height: 52, fontSize: 'inherit' }}>
              평가하러 가기
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <form className="stack" onSubmit={submit}>
      <h1 className="page-title">내 사진 올리기</h1>

      <div className="card pad stack">
        <div className="step-head">
          <div className="step-title">1. 사진</div>
          <div className="small muted">얼굴이 안 나온 몸 사진 1장</div>
        </div>
        <input ref={fileInput} type="file" accept={ALLOWED_TYPES.join(',')} hidden onChange={onPick} />
        {file ? (
          <>
            <div style={{ position: 'relative' }}>
              {/* key: 다른 사진을 고르면 자르기 상태(위치, 확대)를 처음으로 되돌린다 */}
              <Cropper key={`${file.name}-${file.lastModified}-${file.size}`} ref={cropper} file={file} />
              <button type="button" className="pill cropper-reset" onClick={() => fileInput.current?.click()}>
                다시 선택
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="pick" onClick={() => fileInput.current?.click()}>
            <PlusIcon />
            눌러서 사진 선택
          </button>
        )}
      </div>

      <div className="card pad stack">
        <div className="step-head">
          <div className="step-title">2. 닉네임과 비밀번호</div>
          <div className="small muted">가입 없음</div>
        </div>
        <label className="field">
          닉네임
          <input
            className="input"
            type="text"
            value={nickname}
            maxLength={20}
            autoComplete="off"
            placeholder="랭킹에 표시될 이름"
            onChange={(event) => setNickname(event.target.value)}
          />
        </label>
        <label className="field">
          비밀번호
          <input
            className="input"
            type="password"
            value={password}
            maxLength={50}
            autoComplete="new-password"
            placeholder="나중에 사진 삭제할 때 필요"
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <div className="small muted">비밀번호는 다시 찾을 수 없어요. 잊으면 사진을 직접 지울 수 없어요.</div>
      </div>

      {error && <div className="error">{error}</div>}
      <button type="submit" className="btn btn-accent" style={{ height: 56, fontSize: 17 }} disabled={busy}>
        {busy ? '올리는 중…' : '올리기'}
      </button>
    </form>
  )
}
