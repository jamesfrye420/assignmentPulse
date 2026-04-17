import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { LayoutDashboard, Upload, Film, Shield, LogOut, Menu, X, Clapperboard } from 'lucide-react';
import { useState } from 'react';

const routeMeta = {
  '/dashboard': {
    title: 'Dashboard',
    subtitle: 'Monitor recent uploads and live processing state.',
  },
  '/upload': {
    title: 'Upload',
    subtitle: 'Send new videos into the moderation pipeline.',
  },
  '/videos': {
    title: 'Video Library',
    subtitle: 'Browse, filter, and manage your video catalog.',
  },
  '/admin': {
    title: 'Admin Panel',
    subtitle: 'Manage users and review organization-wide activity.',
  },
};

const Layout = () => {
  const { user, logout, canUpload, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    ...(canUpload ? [{ to: '/upload', icon: Upload, label: 'Upload' }] : []),
    { to: '/videos', icon: Film, label: 'Video Library' },
    ...(isAdmin ? [{ to: '/admin', icon: Shield, label: 'Admin Panel' }] : []),
  ];

  const activeRoute = Object.keys(routeMeta).find((path) => location.pathname.startsWith(path)) || '/dashboard';
  const headerMeta = routeMeta[activeRoute];
  const linkClass = ({ isActive }) => `app-navlink${isActive ? ' app-navlink--active' : ''}`;

  return (
    <div className="app-shell">
      <aside className="app-rail" data-open={sidebarOpen}>
        <div className="app-rail__header">
          <div className="app-brand">
            <div className="app-brand__mark">
              <Clapperboard size={20} />
            </div>
            <div className="app-brand__text">
              <span className="app-brand__eyebrow">Control Room</span>
              <span className="app-brand__title">VideoVault</span>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="ui-icon-button lg:hidden" aria-label="Close navigation">
            <X size={20} />
          </button>
        </div>

        <nav className="app-rail__nav">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass} onClick={() => setSidebarOpen(false)}>
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="app-rail__footer">
          <div className="app-usercard">
            <div className="app-usercard__meta">
              <div className="app-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
              <div>
                <div className="app-usercard__name">{user?.name}</div>
                <div className="app-usercard__email">{user?.email}</div>
              </div>
            </div>
            <div>
              <span className="ui-badge ui-badge--accent">{user?.role}</span>
            </div>
          </div>
          <button onClick={handleLogout} className="ui-button--danger mt-4 w-full">
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="app-overlay lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="app-frame">
        <header className="app-header">
          <div className="app-header__group">
            <button onClick={() => setSidebarOpen(true)} className="ui-icon-button lg:hidden" aria-label="Open navigation">
              <Menu size={20} />
            </button>
            <div>
              <div className="app-header__title">{headerMeta.title}</div>
              <div className="app-header__subtitle">{headerMeta.subtitle}</div>
            </div>
          </div>
          <div className="app-header__group">
            <span className="ui-badge">{canUpload ? 'Upload enabled' : 'Viewer access'}</span>
            <span className="ui-badge">{isAdmin ? 'Admin controls' : 'Workspace'}</span>
          </div>
        </header>

        <main className="app-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
