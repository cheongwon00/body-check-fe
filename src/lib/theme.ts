// 테마 두 가지. 다크 모드를 켜면 상남자(macho), 끄면 공주님(princess) 디자인이다.
// 색과 글꼴은 styles.css 의 CSS 변수로 정해 두고,
// 문구처럼 CSS 로 못 바꾸는 것만 여기에 둔다. 테마를 실제로 바꾸는 일은 components/ThemeProvider 가 한다.
import { createContext, useContext } from 'react'

export type ThemeName = 'macho' | 'princess'

/** 서비스 이름. 화면과 랭킹 카드에 쓴다 */
export const SERVICE_NAME = '몸생몸사'

interface ThemeText {
  ask: string
  rankTitle: string
  slogan: string
}

export const THEME_TEXT: Record<ThemeName, ThemeText> = {
  macho: {
    ask: '이 몸, 몇 점이냐',
    rankTitle: '상남자 랭킹 TOP 20',
    slogan: 'NO PAIN · NO GAIN',
  },
  princess: {
    ask: '이 몸은 몇 점일까요?',
    rankTitle: '공주님 랭킹 TOP 20',
    slogan: '샤랄라 공주님 입장',
  },
}

/** 브라우저 주소창과 상태 표시줄의 색 */
export const BAR_COLOR: Record<ThemeName, string> = { macho: '#0B0B0B', princess: '#FFFFFF' }

export const THEME_STORAGE_KEY = 'bodycheck.theme'

export interface ThemeContextValue {
  theme: ThemeName
  /** 다크 모드가 켜져 있는가 (상남자 디자인) */
  isDark: boolean
  text: ThemeText
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('ThemeProvider 안에서만 쓸 수 있습니다.')
  return value
}
