// 랭킹 카드 그리기. 인스타 스토리 크기(1080x1920)의 캔버스에 직접 그린다.
// 서버는 값만 내려 주고, 그림은 여기(브라우저)에서 만든다.
import type { RankingCard } from './api'
import { formatScore, rankLabel } from './format'
import { SERVICE_NAME } from './theme'

export const CARD_WIDTH = 1080
export const CARD_HEIGHT = 1920

interface DrawOptions {
  /** true: 본인 사진, false: 점수 구간별 기본 이미지 */
  usePhoto: boolean
}

/** styles.css 에 정해 둔 지금 테마의 값을 읽는다. */
function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

function loadImage(url: string, crossOrigin: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    // 다른 주소(사진 저장소)의 그림을 캔버스에 그린 뒤 저장하려면 이 설정과 서버의 CORS 허용이 모두 필요하다.
    if (crossOrigin) image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('IMAGE_LOAD_FAILED'))
    image.src = url
  })
}

function roundedRect(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  context.beginPath()
  context.roundRect(x, y, w, h, r)
}

/** 영역을 빈틈없이 채우도록 그림의 가운데를 잘라 그린다 (CSS 의 object-fit: cover). */
function drawCover(context: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
  const sourceW = w / scale
  const sourceH = h / scale
  context.drawImage(image, (image.naturalWidth - sourceW) / 2, (image.naturalHeight - sourceH) / 2, sourceW, sourceH, x, y, w, h)
}

/** 글자가 칸을 넘치면 맞을 때까지 글자 크기를 줄인다. */
function fitFont(context: CanvasRenderingContext2D, text: string, weight: string, size: number, family: string, maxWidth: number) {
  let current = size
  do {
    context.font = `${weight} ${current}px ${family}`
    if (context.measureText(text).width <= maxWidth) break
    current -= 4
  } while (current > 24)
}

/**
 * 카드를 그린다. 본인 사진을 불러오지 못하면 Error('IMAGE_LOAD_FAILED') 를 던진다.
 */
export async function drawCard(canvas: HTMLCanvasElement, card: RankingCard, options: DrawOptions): Promise<void> {
  const bg = cssVar('--card-bg')
  const fg = cssVar('--fg')
  const accent = cssVar('--accent-text')
  const muted = cssVar('--muted')
  const line = cssVar('--div')
  const head = cssVar('--head')
  const body = "'Noto Sans KR', sans-serif"
  const isMacho = document.documentElement.dataset.theme !== 'princess'

  // 그림과 글꼴을 먼저 준비한다 (글꼴이 늦게 오면 기본 글꼴로 그려진다).
  // 본인 사진 주소 끝에 ?cors=1 을 붙인다.
  // 같은 사진을 화면의 <img> 가 먼저 받아 두면, 브라우저가 그때 저장해 둔 응답(CORS 허용 표시가 없음)을
  // 다시 써서 캔버스에 그릴 수 없게 되는 경우가 있다. 주소를 다르게 해서 새로 받게 한다.
  const imageUrl = options.usePhoto
    ? card.imageUrl + (card.imageUrl.includes('?') ? '&' : '?') + 'cors=1'
    : `/tiers/tier${card.tier}.svg`
  const [image] = await Promise.all([
    loadImage(imageUrl, options.usePhoto),
    document.fonts.load(`72px ${head}`, `${SERVICE_NAME} 랭킹 카드 0123456789`).catch(() => undefined),
    document.fonts.load(`700 64px ${body}`, card.nickname).catch(() => undefined),
  ])

  canvas.width = CARD_WIDTH
  canvas.height = CARD_HEIGHT
  const context = canvas.getContext('2d')
  if (!context) throw new Error('CANVAS_UNSUPPORTED')

  // 배경
  context.fillStyle = bg
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
  if (isMacho) {
    // 상남자: 옅은 격자 무늬
    context.strokeStyle = 'rgba(255, 255, 255, 0.045)'
    context.lineWidth = 5
    for (let offset = -CARD_HEIGHT; offset < CARD_WIDTH + CARD_HEIGHT; offset += 40) {
      context.beginPath()
      context.moveTo(offset, 0)
      context.lineTo(offset + CARD_HEIGHT, CARD_HEIGHT)
      context.moveTo(offset, 0)
      context.lineTo(offset - CARD_HEIGHT, CARD_HEIGHT)
      context.stroke()
    }
  } else {
    // 공주님: 분홍에서 보라로 넘어가는 그라데이션
    const gradient = context.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT)
    gradient.addColorStop(0, '#FFF7FB')
    gradient.addColorStop(0.6, '#FFE3EF')
    gradient.addColorStop(1, '#F3DDFF')
    context.fillStyle = gradient
    context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
  }

  // 테두리
  context.strokeStyle = accent
  context.lineWidth = 14
  roundedRect(context, 27, 27, CARD_WIDTH - 54, CARD_HEIGHT - 54, 56)
  context.stroke()

  const left = 90
  const right = CARD_WIDTH - 90
  const width = right - left

  // 제목과 구간 이름
  context.textBaseline = 'alphabetic'
  context.textAlign = 'left'
  context.fillStyle = accent
  context.font = `72px ${head}`
  context.fillText(`${SERVICE_NAME} 랭킹 카드`, left, 180)

  context.font = `700 40px ${body}`
  const tierWidth = context.measureText(card.tierName).width + 56
  context.fillStyle = accent
  roundedRect(context, right - tierWidth, 118, tierWidth, 76, 24)
  context.fill()
  context.fillStyle = cssVar('--on-accent')
  context.textAlign = 'center'
  context.fillText(card.tierName, right - tierWidth / 2, 171)

  // 사진 또는 기본 이미지
  const photoY = 240
  const photoH = 1020
  context.save()
  roundedRect(context, left, photoY, width, photoH, 44)
  context.clip()
  context.fillStyle = '#0B0B0B'
  context.fillRect(left, photoY, width, photoH)
  if (options.usePhoto) {
    drawCover(context, image, left, photoY, width, photoH)
  } else {
    // 기본 이미지는 정사각형이라 자르지 않고 가운데에 놓는다.
    const size = Math.min(width, photoH)
    context.drawImage(image, left + (width - size) / 2, photoY + (photoH - size) / 2, size, size)
  }
  context.restore()

  // 닉네임
  context.textAlign = 'left'
  context.fillStyle = fg
  fitFont(context, card.nickname, '700', 68, body, width)
  context.fillText(card.nickname, left, 1380)

  // 점수와 순위
  const score = formatScore(card.avgScore, card.ratingCount)
  context.fillStyle = accent
  context.font = `200px ${head}`
  context.fillText(score, left, 1590)
  const scoreWidth = context.measureText(score).width
  context.fillStyle = fg
  context.font = `700 56px ${body}`
  context.fillText(`/ 5 · ${rankLabel(card.rank)}`, left + scoreWidth + 28, 1590)

  // 평가자 수
  context.fillStyle = muted
  context.font = `400 46px ${body}`
  context.fillText(`${card.ratingCount}명이 평가함`, left, 1672)

  // 아래쪽: 기준 날짜와 서비스 주소
  context.strokeStyle = line
  context.lineWidth = 3
  context.beginPath()
  context.moveTo(left, 1740)
  context.lineTo(right, 1740)
  context.stroke()

  const serviceUrl = ((import.meta.env.VITE_SERVICE_URL as string | undefined) || window.location.host).replace(/^https?:\/\//, '')
  context.font = `400 38px ${body}`
  context.fillStyle = muted
  context.fillText(`${card.asOf.replaceAll('-', '.')} 기준`, left, 1810)
  context.textAlign = 'right'
  context.fillStyle = fg
  context.font = `700 38px ${body}`
  context.fillText(`${SERVICE_NAME} · ${serviceUrl}`, right, 1810)
}

/** 캔버스를 PNG 파일로 만든다. */
export function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('CANVAS_EXPORT_FAILED'))), 'image/png')
  })
}
