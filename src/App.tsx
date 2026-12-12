import { Route, Routes } from 'react-router-dom'
import { PublicLayout } from './components/layout/PublicLayout'
import { MemberLayout } from './components/layout/MemberLayout'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { ScrollToTop } from './components/layout/ScrollToTop'
import LandingPage from './pages/public/LandingPage'
import { AboutPage, DisclaimerPage, GuidelinesPage, NotFoundPage, PrivacyPage } from './pages/public/StaticPages'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ArticlesPage from './pages/shared/ArticlesPage'
import ArticleDetailPage from './pages/shared/ArticleDetailPage'
import CommunityPage from './pages/shared/CommunityPage'
import ThreadDetailPage from './pages/shared/ThreadDetailPage'
import DashboardPage from './pages/member/DashboardPage'
import NewThreadPage from './pages/member/NewThreadPage'
import ChatPage from './pages/member/ChatPage'
import VideoPage from './pages/member/VideoPage'
import ProfilePage from './pages/member/ProfilePage'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="artikel" element={<ArticlesPage base="" />} />
          <Route path="artikel/:slug" element={<ArticleDetailPage base="" />} />
          <Route path="komunitas" element={<CommunityPage base="" />} />
          <Route path="komunitas/:id" element={<ThreadDetailPage base="" />} />
          <Route path="tentang" element={<AboutPage />} />
          <Route path="pedoman" element={<GuidelinesPage />} />
          <Route path="privasi" element={<PrivacyPage />} />
          <Route path="disclaimer" element={<DisclaimerPage />} />
        </Route>
        <Route path="login" element={<LoginPage />} />
        <Route path="daftar" element={<RegisterPage />} />
        <Route path="app" element={<ProtectedRoute />}>
          <Route element={<MemberLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="artikel" element={<ArticlesPage base="/app" />} />
            <Route path="artikel/:slug" element={<ArticleDetailPage base="/app" />} />
            <Route path="komunitas" element={<CommunityPage base="/app" />} />
            <Route path="komunitas/baru" element={<NewThreadPage />} />
            <Route path="komunitas/:id" element={<ThreadDetailPage base="/app" />} />
            <Route path="konsultasi/chat" element={<ChatPage />} />
            <Route path="konsultasi/video" element={<VideoPage />} />
            <Route path="profil" element={<ProfilePage />} />
          </Route>
        </Route>
        <Route element={<PublicLayout />}><Route path="*" element={<NotFoundPage />} /></Route>
      </Routes>
    </>
  )
}
