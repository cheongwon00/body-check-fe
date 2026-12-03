// 운영자 목록 화면(사진, 문의)이 함께 쓰는 "불러오기" 처리.
// 상태나 페이지가 바뀌면 다시 불러오고, 로그인이 풀렸으면(401) 로그인 화면으로 보낸다.
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError, errorMessage } from '../lib/api'
import type { Page } from '../lib/api'

export function useAdminList<T>(load: () => Promise<Page<T>>) {
  const navigate = useNavigate()
  const [data, setData] = useState<Page<T> | null>(null)
  const [error, setError] = useState('')
  // 값을 올리면 목록을 다시 불러온다 (상태를 바꾼 뒤에 쓴다).
  const [reloadCount, setReloadCount] = useState(0)

  /** 오류를 처리한다. 로그인이 풀린 경우에는 로그인 화면으로 보내고 true 를 돌려준다. */
  const handleError = useCallback(
    (e: unknown): boolean => {
      if (e instanceof ApiError && e.status === 401) {
        navigate('/admin/login', { replace: true })
        return true
      }
      setError(errorMessage(e))
      return false
    },
    [navigate],
  )

  useEffect(() => {
    let cancelled = false
    load()
      .then((result) => {
        if (cancelled) return
        setData(result)
        setError('')
      })
      .catch((e) => {
        if (!cancelled) handleError(e)
      })
    return () => {
      cancelled = true
    }
  }, [load, reloadCount, handleError])

  const reload = useCallback(() => setReloadCount((count) => count + 1), [])

  return { data, error, setError, reload, handleError }
}
