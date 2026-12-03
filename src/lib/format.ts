/** 평균 점수 표시. 평가가 없으면 점수 대신 "평가 전". */
export function formatScore(avgScore: number, ratingCount: number): string {
  return ratingCount > 0 ? avgScore.toFixed(2) : '-'
}

export function scoreLabel(avgScore: number, ratingCount: number): string {
  return ratingCount > 0 ? `${avgScore.toFixed(2)}점` : '평가 전'
}

/** 순위 표시. 평가가 5개 미만이면 순위가 없다. */
export function rankLabel(rank: number | null): string {
  return rank === null ? '집계중' : `${rank}위`
}

/** 서버가 준 일시("2026-12-03T17:27:22")를 "12.03 17:27" 로 줄여 보여 준다. */
export function formatDateTime(value: string | null): string {
  if (!value) return '-'
  const match = value.match(/^\d{4}-(\d{2})-(\d{2})T(\d{2}):(\d{2})/)
  return match ? `${match[1]}.${match[2]} ${match[3]}:${match[4]}` : value
}
