// 테마(상남자 / 공주님). 색과 글꼴은 styles.css 의 CSS 변수로 정해 두고,
// 문구처럼 CSS 로 못 바꾸는 것만 여기에 둔다. 테마를 실제로 바꾸는 일은 components/ThemeProvider 가 한다.
import { createContext, useContext } from 'react'

export type ThemeName = 'macho' | 'princess'

interface ThemeText {
  switchLabel: string
  ask: string
  rankTitle: string
  slogan: string
}

export const THEME_TEXT: Record<ThemeName, ThemeText> = {
  macho: {
    switchLabel: '공주님 모드',
    ask: '이 몸, 몇 점이냐',
    rankTitle: '상남자 랭킹 TOP 20',
    slogan: 'NO PAIN · NO GAIN',
  },
  princess: {
    switchLabel: '상남자 모드',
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
  text: ThemeText
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('ThemeProvider 안에서만 쓸 수 있습니다.')
  return value
}
