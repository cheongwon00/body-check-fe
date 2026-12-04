// 테마를 기억하고 바꾼다. <html data-theme="..."> 값을 바꾸면 styles.css 의 색 변수가 통째로 바뀐다.
import { useLayoutEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { BAR_COLOR, THEME_STORAGE_KEY, THEME_TEXT, ThemeContext } from '../lib/theme'
import type { ThemeContextValue, ThemeName } from '../lib/theme'

function loadTheme(): ThemeName {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'princess' ? 'princess' : 'macho'
  } catch {
    return 'macho'
  }
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeName>(loadTheme)

  // useLayoutEffect: 화면을 그리기 전에, 그리고 하위 화면의 useEffect 보다 먼저 실행된다.
  // 랭킹 카드가 바뀐 테마의 색을 읽어서 그리려면 이 순서가 필요하다.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLOR[theme])
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // 저장하지 못하면 다음에 기본 테마로 열릴 뿐이다.
    }
  }, [theme])

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isDark: theme === 'macho',
      text: THEME_TEXT[theme],
      toggleTheme: () => setTheme((current) => (current === 'macho' ? 'princess' : 'macho')),
    }),
    [theme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
