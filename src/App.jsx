import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './features/auth/context/AuthContext';
import ProtectedRoute from './features/auth/components/ProtectedRoute';
import LoginForm from './features/auth/components/LoginForm';
import Masthead from './components/layout/Masthead';
import Navbar from './components/layout/Navbar';
import Ticker from './components/layout/Ticker';
import Footer from './components/layout/Footer';
import AdminLayout from './components/layout/AdminLayout';
import HomePage from './pages/public/HomePage';
import ArticlePage from './pages/public/ArticlePage';
import AuthorPage from './pages/public/AuthorPage';
import CategoryPage from './pages/public/CategoryPage';
import SearchPage from './pages/public/SearchPage';
import DashboardPage from './pages/admin/DashboardPage';
import EditorPage from './pages/admin/EditorPage';
import MediaLibraryPage from './pages/admin/MediaLibraryPage';
import ModerationPage from './pages/admin/ModerationPage';
import UsersPage from './pages/admin/UsersPage';

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Ticker />
      <Masthead />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="article/:slug" element={<ArticlePage />} />
            <Route path="author/:slug" element={<AuthorPage />} />
            <Route path="category/:slug" element={<CategoryPage />} />
            <Route path="search" element={<SearchPage />} />
          </Route>

          <Route path="newsroom/login" element={<LoginForm />} />
          <Route
            element={
              <ProtectedRoute
                roles={['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'JOURNALIST']}
              />
            }
          >
            <Route path="newsroom" element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="editor" element={<EditorPage />} />
              <Route path="media" element={<MediaLibraryPage />} />
              <Route path="moderation" element={<ModerationPage />} />
              <Route element={<ProtectedRoute roles={['SUPER_ADMIN', 'ADMIN']} />}>
                <Route path="users" element={<UsersPage />} />
              </Route>
            </Route>
          </Route>
          <Route path="login" element={<Navigate to="/newsroom/login" replace />} />
          <Route path="admin/*" element={<Navigate to="/newsroom" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}