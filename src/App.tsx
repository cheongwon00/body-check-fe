// 주소와 화면을 잇는다.
import { Navigate, Route, Routes } from 'react-router-dom'
import AdminImages from './admin/AdminImages'
import AdminInquiries from './admin/AdminInquiries'
import AdminLayout from './admin/AdminLayout'
import AdminLogin from './admin/AdminLogin'
import Layout from './components/Layout'
import Card from './pages/Card'
import Home from './pages/Home'
import Inquiry from './pages/Inquiry'
import Photo from './pages/Photo'
import Profile from './pages/Profile'
import RandomRate from './pages/RandomRate'
import Rank from './pages/Rank'
import Upload from './pages/Upload'

export default function App() {
  return (
    <Routes>
      {/* 운영자 화면: 사용자 화면의 틀(아래 탭)을 쓰지 않는다. 메뉴에는 없고 주소를 직접 쳐서 들어온다. */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/images" replace />} />
        <Route path="images" element={<AdminImages />} />
        <Route path="inquiries" element={<AdminInquiries />} />
      </Route>

      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/photo/:nickname" element={<Photo />} />
        <Route path="/rate" element={<RandomRate />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/rank" element={<Rank />} />
        <Route path="/rank/:nickname" element={<Profile />} />
        <Route path="/rank/:nickname/card" element={<Card />} />
        <Route path="/inquiry" element={<Inquiry />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
