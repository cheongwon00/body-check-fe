// 백엔드 API 를 부르는 함수들. 화면은 fetch 를 직접 쓰지 않고 여기 있는 함수만 쓴다.
import { getRaterKey } from './raterKey'

// 백엔드 주소.
// - 개발(npm run dev): 내 컴퓨터의 Spring 서버
// - 운영(npm run build): 빈 값. 화면과 API 가 같은 도메인이라 "/api/..." 로 바로 부른다.
// VITE_API_BASE_URL 을 주면 그 값이 우선한다.
const BASE_URL = (
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? (import.meta.env.DEV ? 'http://localhost:8080' : '')
).replace(/\/$/, '')

// ---------- 응답 모양 (백엔드의 DTO 와 같다) ----------

export interface ImageItem {
  id: number
  nickname: string
  imageUrl: string
  avgScore: number
  ratingCount: number
  createdAt: string
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface RatingResult {
  imageId: number
  score: number
  avgScore: number
  ratingCount: number
}

export interface RankingItem {
  /** 평가가 5개 미만이라 순위가 없으면 null */
  rank: number | null
  id: number
  nickname: string
  imageUrl: string
  avgScore: number
  ratingCount: number
}

export interface RankingCard {
  rank: number | null
  nickname: string
  imageUrl: string
  avgScore: number
  ratingCount: number
  /** 점수 구간 번호 0~4. 기본 이미지를 고르는 데 쓴다 */
  tier: number
  tierName: string
  /** 기준 날짜 (예: 2026-12-03) */
  asOf: string
}

// ---------- 오류 ----------

/** 서버가 돌려준 오류. code 로 어떤 오류인지 구분하고, message 는 그대로 사용자에게 보여 줘도 된다. */
export class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

/** 화면에 보여 줄 문구로 바꾼다. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  return '알 수 없는 오류가 발생했어요.'
}

// ---------- 공통 요청 ----------

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('X-Rater-Key', getRaterKey())

  let response: Response
  try {
    response = await fetch(BASE_URL + path, { ...init, headers })
  } catch {
    throw new ApiError(0, 'NETWORK', '서버에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요.')
  }

  if (response.status === 204) {
    return undefined as T
  }

  let body: unknown = null
  try {
    body = await response.json()
  } catch {
    // 본문이 없거나 JSON 이 아닌 응답
  }

  if (!response.ok) {
    const error = body as { code?: string; message?: string } | null
    throw new ApiError(
      response.status,
      error?.code ?? 'UNKNOWN',
      error?.message ?? '요청을 처리하지 못했어요. 잠시 뒤 다시 시도해 주세요.',
    )
  }
  return body as T
}

function postJson<T>(path: string, data: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

// ---------- 사진 ----------

/** 최신순 목록 (한 페이지 6장). page 는 0부터. */
export function fetchImages(page: number): Promise<Page<ImageItem>> {
  return request(`/api/images?page=${page}`)
}

export function fetchImageByNickname(nickname: string): Promise<ImageItem> {
  return request(`/api/images/nickname/${encodeURIComponent(nickname)}`)
}

/** 랜덤 평가용 사진 한 장. 더 보여 줄 사진이 없으면 null. */
export async function fetchRandomImage(excludeIds: number[]): Promise<ImageItem | null> {
  const query = excludeIds.length > 0 ? `?exclude=${excludeIds.join(',')}` : ''
  const image = await request<ImageItem | undefined>(`/api/images/random${query}`)
  return image ?? null
}

export function uploadImage(file: Blob, nickname: string, password: string) {
  const form = new FormData()
  form.append('image', file, 'photo.jpg')
  form.append('nickname', nickname)
  form.append('password', password)
  // Content-Type 은 적지 않는다. 브라우저가 파일 경계값까지 넣어서 알아서 붙인다.
  return request<{ id: number; nickname: string; imageUrl: string }>('/api/images', { method: 'POST', body: form })
}

export function deleteImage(nickname: string, password: string): Promise<void> {
  return postJson('/api/images/delete', { nickname, password })
}

// ---------- 평가 ----------

export function rateImage(imageId: number, score: number): Promise<RatingResult> {
  return postJson(`/api/images/${imageId}/ratings`, { score })
}

// ---------- 랭킹 ----------

export function fetchRankings(): Promise<RankingItem[]> {
  return request('/api/rankings')
}

export function fetchRankingByNickname(nickname: string): Promise<RankingItem> {
  return request(`/api/rankings/nickname/${encodeURIComponent(nickname)}`)
}

export function fetchRankingCard(nickname: string, password: string): Promise<RankingCard> {
  return postJson('/api/rankings/card', { nickname, password })
}

// ---------- 문의 ----------

export function createInquiry(content: string): Promise<{ id: number }> {
  return postJson('/api/inquiries', { content })
}
