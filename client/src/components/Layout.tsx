import { useState, useEffect, useRef, createContext, useContext } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '@/lib/axios';
import { Link, useLocation, Outlet } from 'react-router-dom';
import {
  Bell, LayoutDashboard, Users, Building, Handshake, BarChart3,
  CalendarCheck, Settings, Menu, X, CheckCheck, ChevronLeft,
  ChevronRight as ChevronRightIcon, Search, LogOut, User, ChevronDown
} from 'lucide-react';

const SidebarContext = createContext({ collapsed: false, setCollapsed: (_: boolean) => {} });
export const useSidebar = () => useContext(SidebarContext);

interface Notification {
  id: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed }}>
      <div className="flex h-screen overflow-hidden bg-[#f0f2f5]">
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <TopBar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="page-enter">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </SidebarContext.Provider>
  );
}

/* ─────────────────── SIDEBAR ─────────────────── */
function Sidebar({
  collapsed, setCollapsed, mobileOpen, setMobileOpen
}: {
  collapsed: boolean; setCollapsed: (v: boolean) => void;
  mobileOpen: boolean; setMobileOpen: (v: boolean) => void;
}) {
  const { user } = useAuth();
  const location = useLocation();

  const isAdmin = user?.role === 'ADMIN';
  const isManager = user?.role === 'MANAGER' || isAdmin;

  const links = [
    { href: isAdmin ? '/admin' : isManager ? '/manager' : '/agent', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { href: '/leads', label: 'Leads', icon: Users, show: true },
    { href: '/properties', label: 'Properties', icon: Building, show: true },
    { href: '/deals', label: 'Deals', icon: Handshake, show: true },
    { href: '/follow-ups', label: 'Follow-ups', icon: CalendarCheck, show: true },
    { href: '/reports', label: 'Reports', icon: BarChart3, show: isManager },
    { href: '/settings', label: 'Settings', icon: Settings, show: isAdmin },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center justify-between px-6 h-[74px] flex-shrink-0">
        <Link to="/" className="flex items-center gap-3 overflow-hidden">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-extrabold text-sm"
               style={{ background: 'linear-gradient(195deg, #5b73e8, #3553d1)' }}>
            P
          </div>
          {!collapsed && <span className="text-white font-bold text-[15px] tracking-wide whitespace-nowrap">PropCRM</span>}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex items-center justify-center w-6 h-6 rounded text-white/60 hover:text-white transition-colors"
        >
          {collapsed ? <ChevronRightIcon size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      <hr className="border-white/10 mx-4" />

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
        {links.filter(l => l.show).map(link => {
          const isActive = location.pathname === link.href || (link.href !== '/' && location.pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              to={link.href}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? link.label : undefined}
              className={`flex items-center gap-3 px-4 py-[10px] rounded-lg text-[13px] font-medium transition-all duration-200
                ${isActive
                  ? 'text-white shadow-md'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              style={isActive ? { background: 'linear-gradient(195deg, #5b73e8, #3553d1)' } : undefined}
            >
              <link.icon size={17} className="flex-shrink-0" />
              {!collapsed && <span>{link.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom user */}
      {!collapsed && (
        <div className="px-4 py-4 border-t border-white/10 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
                 style={{ background: 'linear-gradient(195deg, #66BB6A, #43A047)' }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <p className="text-white/50 text-[11px]">{user?.role}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col flex-shrink-0 rounded-2xl m-3 transition-all duration-300 ${collapsed ? 'w-[80px]' : 'w-[260px]'}`}
        style={{ background: 'linear-gradient(195deg, #42424a, #191919)' }}
      >
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-[260px] transform transition-transform duration-300 lg:hidden rounded-r-2xl ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ background: 'linear-gradient(195deg, #42424a, #191919)' }}
      >
        <button onClick={() => setMobileOpen(false)} className="absolute top-5 right-4 text-white/50 hover:text-white">
          <X size={18} />
        </button>
        {sidebarContent}
      </aside>
    </>
  );
}

/* ─────────────────── TOP BAR ─────────────────── */
function TopBar({ mobileOpen, setMobileOpen }: { mobileOpen: boolean; setMobileOpen: (v: boolean) => void }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {}
  };

  useEffect(() => {
    fetchNotifications();
    const i = setInterval(fetchNotifications, 30000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => { fetchNotifications(); }, [location.pathname]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifs(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAsRead = async (id: string) => {
    await api.put(`/notifications/${id}/read`).catch(() => {});
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = async () => {
    await api.put('/notifications/read-all').catch(() => {});
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const timeAgo = (d: string) => {
    const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  const crumbs = location.pathname.split('/').filter(Boolean);

  return (
    <header className="h-[66px] flex items-center justify-between px-4 md:px-6 flex-shrink-0">
      {/* Left */}
      <div className="flex items-center gap-4">
        <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100">
          <Menu size={20} />
        </button>
        <div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <span>Pages</span>
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-1.5">
                <span>/</span>
                <span className={i === crumbs.length - 1 ? 'text-gray-700 font-medium' : ''}>{c.replace(/-/g, ' ').replace(/^\w/, ch => ch.toUpperCase())}</span>
              </span>
            ))}
          </div>
          <h6 className="text-gray-700 font-bold text-[15px] capitalize mt-0.5">{crumbs[crumbs.length - 1]?.replace(/-/g, ' ') || 'Dashboard'}</h6>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-1">
        {/* Search */}
        <div className="hidden md:flex items-center border border-gray-300 rounded-lg px-3 py-[6px] gap-2 w-52 focus-within:border-blue-500 transition-colors bg-white">
          <Search size={15} className="text-gray-400" />
          <input type="text" placeholder="Search..." className="bg-transparent text-sm text-gray-700 outline-none w-full placeholder-gray-400" />
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className="relative p-2.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex items-center justify-center min-w-[16px] h-[16px] px-0.5 text-white text-[9px] font-bold rounded-full"
                    style={{ background: 'linear-gradient(195deg, #EF5350, #E53935)' }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-1 w-96 bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden z-50 animate-fade-in">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <h3 className="text-sm font-bold text-gray-700">Notifications</h3>
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium">
                    <CheckCheck size={13} /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-gray-400 text-sm">No notifications yet.</div>
                ) : (
                  notifications.slice(0, 10).map(n => (
                    <button
                      key={n.id}
                      onClick={() => !n.isRead && markAsRead(n.id)}
                      className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors flex items-start gap-3 ${!n.isRead ? 'bg-blue-50/40' : ''}`}
                    >
                      <div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${!n.isRead ? 'bg-blue-500' : 'bg-transparent'}`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm leading-snug ${!n.isRead ? 'text-gray-800 font-medium' : 'text-gray-500'}`}>{n.message}</p>
                        <p className="text-xs text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User */}
        <div className="relative" ref={userRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                 style={{ background: 'linear-gradient(195deg, #66BB6A, #43A047)' }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <span className="hidden md:block text-sm text-gray-600 font-medium">{user?.name}</span>
            <ChevronDown size={13} className="text-gray-400 hidden md:block" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-1 w-48 bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden z-50 py-1 animate-fade-in">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-bold text-gray-700">{user?.name}</p>
                <p className="text-xs text-gray-400">{user?.email}</p>
              </div>
              <button className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                <User size={15} /> Profile
              </button>
              <button onClick={logout} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
