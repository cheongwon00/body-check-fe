// 운영자 화면의 틀. 로그인하지 않았으면 로그인 화면으로 보낸다.
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { clearAdminToken, getAdminToken } from './adminAuth'

export default function AdminLayout() {
  const navigate = useNavigate()

  if (!getAdminToken()) {
    return <Navigate to="/admin/login" replace />
  }

  const logout = () => {
    // 서버는 로그인 상태를 기억하지 않으므로, 토큰을 버리는 것이 곧 로그아웃이다.
    clearAdminToken()
    navigate('/admin/login', { replace: true })
  }

  const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'admin-nav active' : 'admin-nav')

  return (
    <div className="admin">
      <header className="admin-bar">
        <div className="admin-title">몸생몸사 운영자</div>
        <NavLink to="/admin/images" className={navClass}>
          사진
        </NavLink>
        <NavLink to="/admin/inquiries" className={navClass}>
          문의
        </NavLink>
        <button type="button" className="pill" onClick={logout}>
          로그아웃
        </button>
      </header>
      <main className="admin-body">
        <Outlet />
      </main>
    </div>
  )
}
