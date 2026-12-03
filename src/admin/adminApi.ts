// 운영자 API 호출. 로그인으로 받은 토큰을 Authorization 헤더에 실어 보낸다.
import { ApiError, request } from '../lib/api'
import type { Page } from '../lib/api'
import { clearAdminToken, getAdminToken } from './adminAuth'

export type ImageStatus = 'PENDING' | 'APPROVED' | 'DELETED'
export type InquiryStatus = 'PENDING' | 'DONE'

export interface AdminImage {
  id: number
  nickname: string
  imageUrl: string
  status: ImageStatus
  avgScore: number
  ratingCount: number
  createdAt: string
  reviewedAt: string | null
  /** 처리한 운영자의 아이디 */
  reviewedBy: string | null
}

export interface AdminInquiry {
  id: number
  content: string
  status: InquiryStatus
  createdAt: string
  processedAt: string | null
  processedBy: string | null
}

export interface LoginResult {
  accessToken: string
  tokenType: string
  expiresAt: string
}

export function adminLogin(loginId: string, password: string): Promise<LoginResult> {
  return request('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId, password }),
  })
}

/** 토큰을 붙여 요청한다. 서버가 401(토큰 없음, 만료, 잘못됨)을 주면 저장된 토큰을 지운다. */
async function adminRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getAdminToken()
  if (!token) {
    throw new ApiError(401, 'UNAUTHORIZED', '로그인이 필요합니다.')
  }
  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${token}`)
  try {
    return await request<T>(path, { ...init, headers })
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) clearAdminToken()
    throw e
  }
}

function patchStatus<T>(path: string, status: string): Promise<T> {
  return adminRequest<T>(path, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
}

/** 상태별 사진 목록 (먼저 올라온 순, 한 페이지 20장). page 는 0부터. */
export function fetchAdminImages(status: ImageStatus, page: number): Promise<Page<AdminImage>> {
  return adminRequest(`/api/admin/images?status=${status}&page=${page}`)
}

/** 사진 상태 변경: 승인(APPROVED), 승인 취소(PENDING), 삭제(DELETED). 삭제는 되돌릴 수 없다. */
export function changeImageStatus(imageId: number, status: ImageStatus): Promise<AdminImage> {
  return patchStatus(`/api/admin/images/${imageId}/status`, status)
}

/** 상태별 문의 목록 (먼저 들어온 순, 한 페이지 20개). */
export function fetchAdminInquiries(status: InquiryStatus, page: number): Promise<Page<AdminInquiry>> {
  return adminRequest(`/api/admin/inquiries?status=${status}&page=${page}`)
}

export function changeInquiryStatus(inquiryId: number, status: InquiryStatus): Promise<AdminInquiry> {
  return patchStatus(`/api/admin/inquiries/${inquiryId}/status`, status)
}
