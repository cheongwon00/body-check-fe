// 주소와 화면을 잇는다.
import { Navigate, Route, Routes } from 'react-router-dom'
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
