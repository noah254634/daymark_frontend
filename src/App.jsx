import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './features/auth/context/AuthContext';
import ProtectedRoute from './features/auth/components/ProtectedRoute';
import Masthead from './components/layout/Masthead';
import Navbar from './components/layout/Navbar';
import Ticker from './components/layout/Ticker';
import Footer from './components/layout/Footer';

const LoginForm = lazy(() => import('./features/auth/components/LoginForm'));
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'));
const HomePage = lazy(() => import('./pages/public/HomePage'));
const ArticlePage = lazy(() => import('./pages/public/ArticlePage'));
const AuthorPage = lazy(() => import('./pages/public/AuthorPage'));
const CategoryPage = lazy(() => import('./pages/public/CategoryPage'));
const SearchPage = lazy(() => import('./pages/public/SearchPage'));
const EditorialInfoPage = lazy(() => import('./pages/public/EditorialInfoPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const EditorPage = lazy(() => import('./pages/admin/EditorPage'));
const MediaLibraryPage = lazy(() => import('./pages/admin/MediaLibraryPage'));
const ModerationPage = lazy(() => import('./pages/admin/ModerationPage'));
const UsersPage = lazy(() => import('./pages/admin/UsersPage'));
const SubscribersPage = lazy(() => import('./pages/admin/SubscribersPage'));

function RouteLoader({ children }) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-10" role="status">
          Loading page...
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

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
            <Route index element={<RouteLoader><HomePage /></RouteLoader>} />
            <Route path="article/:slug" element={<RouteLoader><ArticlePage /></RouteLoader>} />
            <Route path="author/:slug" element={<RouteLoader><AuthorPage /></RouteLoader>} />
            <Route path="category/:slug" element={<RouteLoader><CategoryPage /></RouteLoader>} />
            <Route path="search" element={<RouteLoader><SearchPage /></RouteLoader>} />
            <Route path="about" element={<RouteLoader><EditorialInfoPage pageKey="about" /></RouteLoader>} />
            <Route path="editorial-policy" element={<RouteLoader><EditorialInfoPage pageKey="editorial-policy" /></RouteLoader>} />
            <Route path="contact" element={<RouteLoader><EditorialInfoPage pageKey="contact" /></RouteLoader>} />
            <Route path="*" element={<RouteLoader><NotFoundPage /></RouteLoader>} />
          </Route>

          <Route path="newsroom/login" element={<RouteLoader><LoginForm /></RouteLoader>} />
          <Route
            element={
              <ProtectedRoute
                roles={['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'JOURNALIST']}
              />
            }
          >
            <Route path="newsroom" element={<RouteLoader><AdminLayout /></RouteLoader>}>
              <Route index element={<RouteLoader><DashboardPage /></RouteLoader>} />
              <Route path="editor" element={<RouteLoader><EditorPage /></RouteLoader>} />
              <Route element={<ProtectedRoute roles={['SUPER_ADMIN', 'ADMIN', 'JOURNALIST']} />}>
                <Route path="media" element={<RouteLoader><MediaLibraryPage /></RouteLoader>} />
              </Route>
              <Route element={<ProtectedRoute roles={['SUPER_ADMIN', 'ADMIN']} />}>
                <Route path="moderation" element={<RouteLoader><ModerationPage /></RouteLoader>} />
                <Route path="subscribers" element={<RouteLoader><SubscribersPage /></RouteLoader>} />
              </Route>
              <Route element={<ProtectedRoute roles={['SUPER_ADMIN', 'ADMIN']} />}>
                <Route path="users" element={<RouteLoader><UsersPage /></RouteLoader>} />
              </Route>
            </Route>
          </Route>
          <Route path="login" element={<Navigate to="/newsroom/login" replace />} />
          <Route path="admin/*" element={<Navigate to="/newsroom" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}