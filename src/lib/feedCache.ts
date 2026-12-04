// 홈 목록의 기억. 사진을 눌러 평가하고 돌아왔을 때 처음부터 다시 불러오지 않고,
// 보던 자리(불러온 사진들과 스크롤 위치)로 돌아가게 해 준다.
import type { ImageItem } from './api'

/** 이 시간이 지난 기억은 버리고 새로 불러온다 (점수와 새 사진이 너무 오래된 채로 남지 않게) */
const MAX_AGE_MS = 5 * 60 * 1000

export interface FeedState {
  items: ImageItem[]
  /** 다음에 불러올 페이지 (0부터) */
  nextPage: number
  /** 마지막 페이지까지 다 불러왔는가 */
  done: boolean
}

let saved: (FeedState & { scrollTop: number; savedAt: number }) | null = null

export function loadFeed(): (FeedState & { scrollTop: number }) | null {
  if (!saved || Date.now() - saved.savedAt > MAX_AGE_MS) {
    saved = null
    return null
  }
  return saved
}

export function saveFeed(state: FeedState) {
  saved = { ...state, scrollTop: saved?.scrollTop ?? 0, savedAt: saved?.savedAt ?? Date.now() }
}

export function saveFeedScroll(scrollTop: number) {
  if (saved) saved.scrollTop = scrollTop
}

export function clearFeed() {
  saved = null
}

/** 방금 평가한 사진의 점수를 목록의 기억에도 반영한다. */
export function updateFeedItem(imageId: number, avgScore: number, ratingCount: number) {
  if (!saved) return
  saved.items = saved.items.map((item) => (item.id === imageId ? { ...item, avgScore, ratingCount } : item))
}
