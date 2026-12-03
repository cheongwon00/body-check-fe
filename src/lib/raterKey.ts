// 브라우저 식별값. 로그인이 없어서 "누가 평가했는지"와 "오늘 방문자 수"를 이 값으로 구분한다.
// 처음 접속할 때 한 번 만들어 저장해 두고, 모든 API 요청의 X-Rater-Key 헤더로 보낸다.

const STORAGE_KEY = 'bodycheck.raterKey'

let cached: string | null = null

function createUuid(): string {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  // randomUUID 가 없는 환경(http 로 접속한 구형 브라우저 등)을 위한 대체 구현
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function getRaterKey(): string {
  if (cached) return cached
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      cached = saved
      return saved
    }
    const created = createUuid()
    localStorage.setItem(STORAGE_KEY, created)
    cached = created
    return created
  } catch {
    // 저장소를 쓸 수 없으면(사생활 보호 모드 등) 이번 접속 동안만 쓰는 값을 만든다.
    cached = createUuid()
    return cached
  }
}
