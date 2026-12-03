// 운영자 로그인 토큰 보관. 로그인하면 받은 토큰을 브라우저에 저장해 두고, 만료 시각이 지나면 없는 것으로 본다.

const STORAGE_KEY = 'bodycheck.adminToken'

interface SavedToken {
  accessToken: string
  /** 만료 시각 (ISO 문자열) */
  expiresAt: string
}

export function saveAdminToken(token: SavedToken) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(token))
  } catch {
    // 저장하지 못하면 새로고침할 때 다시 로그인해야 할 뿐이다.
  }
}

export function clearAdminToken() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // 지울 것이 없다.
  }
}

/** 아직 유효한 토큰을 돌려준다. 없거나 만료됐으면 null. */
export function getAdminToken(): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const saved = JSON.parse(raw) as SavedToken
    if (!saved.accessToken || new Date(saved.expiresAt).getTime() <= Date.now()) {
      clearAdminToken()
      return null
    }
    return saved.accessToken
  } catch {
    return null
  }
}
