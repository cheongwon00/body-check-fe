// 브라우저에 남겨 두는 작은 편의 정보들. 저장소를 못 쓰는 환경에서도 화면이 깨지지 않게 모두 try/catch 로 감싼다.

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 저장하지 못해도 기능에는 지장이 없다.
  }
}

const RATED_KEY = 'bodycheck.rated'
const MY_NICKNAME_KEY = 'bodycheck.myNickname'
const NOTICE_KEY = 'bodycheck.noticeClosed'

/** 내가 준 점수 (사진 번호 → 점수). 이미 평가한 사진을 다시 열었을 때 알려 주는 데 쓴다. */
export function getRatedScore(imageId: number): number | null {
  const rated = read<Record<string, number>>(RATED_KEY, {})
  return rated[String(imageId)] ?? null
}

export function saveRatedScore(imageId: number, score: number) {
  const rated = read<Record<string, number>>(RATED_KEY, {})
  rated[String(imageId)] = score
  write(RATED_KEY, rated)
}

/** 내가 올린 사진의 닉네임. "내 점수 찾기"에서 바로 이동하는 데 쓴다. */
export function getMyNickname(): string | null {
  return read<string | null>(MY_NICKNAME_KEY, null)
}

export function saveMyNickname(nickname: string | null) {
  write(MY_NICKNAME_KEY, nickname)
}

export function isNoticeClosed(): boolean {
  return read<boolean>(NOTICE_KEY, false)
}

export function closeNotice() {
  write(NOTICE_KEY, true)
}
