// 모든 화면이 공유하는 틀: 위 막대(로고, 다크 모드 스위치) + 본문 + 아래 탭 4개
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { SERVICE_NAME, useTheme } from '../lib/theme'
import { REFRESH_HOME_EVENT } from '../lib/events'
import { MachoLogo, PrincessLogo, TabIcon } from './Icons'

const TABS = [
  { label: '홈', to: '/', d: 'M3 11l9-8 9 8M5 10v10h14V10' },
  { label: '평가', to: '/rate', d: 'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.3l-5.6 3 1.2-6.3L3 9.6l6.3-.8Z' },
  { label: '올리기', to: '/upload', d: 'M12 5v14M5 12h14' },
  { label: '랭킹', to: '/rank', d: 'M5 20V10M12 20V4M19 20v-7' },
]

export default function Layout() {
  const { theme, isDark, toggleTheme } = useTheme()
  const { pathname } = useLocation()

  // 사진이 화면을 꽉 채우는 화면(랜덤 평가, 개별 평가)은 본문 여백을 없앤다.
  const fullBleed = pathname === '/rate' || pathname.startsWith('/photo/')

  // 개별 평가(/photo/...)는 홈에서 들어가는 화면이라 홈 탭을 켜 둔다.
  const isActive = (to: string) =>
    to === '/' ? pathname === '/' || pathname.startsWith('/photo/') || pathname === '/inquiry' : pathname.startsWith(to)

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand" aria-label={`${SERVICE_NAME} 홈`}>
          {theme === 'macho' ? <MachoLogo /> : <PrincessLogo />}
          <span className="brand-name">{SERVICE_NAME}</span>
        </Link>
        {/* 켜면 상남자(어두운) 디자인, 끄면 공주님(밝은) 디자인.
            role="switch": 화면 읽기 프로그램이 "다크 모드, 켜짐/꺼짐"으로 읽어 준다 */}
        <button type="button" role="switch" aria-checked={isDark} className="mode-switch" onClick={toggleTheme}>
          다크 모드
          <span className="mode-track" />
        </button>
      </header>

      <main className={fullBleed ? 'body full' : pathname === '/' ? 'body plain' : 'body'}>
        <Outlet />
      </main>

      <nav className="tabbar">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={isActive(tab.to) ? 'tab active' : 'tab'}
            onClick={() => {
              // 이미 홈인데 홈 탭을 또 누르면 맨 위로 올라가 새로 불러온다.
              if (tab.to === '/' && pathname === '/') window.dispatchEvent(new Event(REFRESH_HOME_EVENT))
            }}
          >
            <TabIcon d={tab.d} />
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
