import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext';
import SEOHead from '../SEOHead';
import {
  LayoutDashboard,
  FileText,
  Image,
  MessageSquare,
  Users,
  Mail,
  LogOut,
  ChevronRight,
  Newspaper,
  Menu,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/newsroom', label: 'Dashboard', icon: <LayoutDashboard size={18} />, end: true },
  { to: '/newsroom/editor', label: 'Article Editor', icon: <FileText size={18} /> },
  { to: '/newsroom/media', label: 'Media Library', icon: <Image size={18} />, hideForEditor: true },
  { to: '/newsroom/moderation', label: 'Moderation', icon: <MessageSquare size={18} />, adminOnly: true },
  { to: '/newsroom/subscribers', label: 'Subscribers', icon: <Mail size={18} />, adminOnly: true },
  { to: '/newsroom/users', label: 'Users', icon: <Users size={18} />, adminOnly: true },
];

export default function AdminLayout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const visibleNav = NAV_ITEMS.filter((item) =>
    (!item.adminOnly || isAdmin) &&
    (!item.hideForEditor || user?.role !== 'EDITOR')
  );

  return (
    <>
      <SEOHead
        title="Newsroom CMS | Daymark"
        description="Daymark editorial newsroom workspace."
        url={null}
        robots="noindex,nofollow"
      />
      <div className="flex min-h-screen bg-gray-50">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 bg-[var(--color-ink)] text-white flex-col">
        {/* Brand */}
        <div className="px-6 py-5 border-b border-white/10">
          <NavLink to="/" className="font-serif text-xl font-bold tracking-tight">
            DAYMARK
          </NavLink>
          <p className="text-xs text-white/40 mt-0.5 uppercase tracking-wider">Newsroom</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {visibleNav.map(({ to, label, icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 px-3 py-2.5 rounded-xs text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[var(--color-savanna)] text-white'
                    : 'text-white/70 hover:bg-white/10 hover:text-white',
                ].join(' ')
              }
            >
              {icon}
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User info + logout */}
        <div className="px-4 py-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-[var(--color-savanna)] flex items-center justify-center text-xs font-bold uppercase">
              {user?.name?.[0]}{user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {user?.name || `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim()}
              </p>
              <p className="text-xs text-white/40 truncate">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded-xs transition-colors"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile sidebar */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative h-full w-[min(18rem,85vw)] bg-[var(--color-ink)] text-white flex flex-col shadow-xl">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <NavLink
                  to="/"
                  className="font-serif text-xl font-bold tracking-tight"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  DAYMARK
                </NavLink>
                <p className="text-xs text-white/40 mt-0.5 uppercase tracking-wider">Newsroom</p>
              </div>
              <button
                type="button"
                aria-label="Close navigation"
                className="p-2 text-white/70 hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {visibleNav.map(({ to, label, icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    [
                      'flex items-center gap-3 px-3 py-3 rounded-xs text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-[var(--color-savanna)] text-white'
                        : 'text-white/70 hover:bg-white/10 hover:text-white',
                    ].join(' ')
                  }
                >
                  {icon}
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="px-4 py-4 border-t border-white/10">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-[var(--color-savanna)] flex items-center justify-center text-xs font-bold uppercase">
                  {user?.name?.[0]}{user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {user?.name || `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim()}
                  </p>
                  <p className="text-xs text-white/40 truncate">{user?.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded-xs transition-colors"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 w-full">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center px-3 sm:px-6 gap-2 text-sm text-gray-500 shrink-0">
          <button
            type="button"
            aria-label="Open navigation"
            className="md:hidden p-2 -ml-2 text-[var(--color-ink)]"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={21} />
          </button>
          <Newspaper size={16} className="hidden sm:block" />
          <ChevronRight size={14} className="hidden sm:block" />
          <span className="text-[var(--color-ink)] font-medium truncate">Newsroom CMS</span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
    </>
  );
}
