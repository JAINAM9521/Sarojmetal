import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  ExternalLink,
  CheckCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';
import { UserRole } from '../types';
import { formatDateTime } from '../utils/format';

export interface SidebarLinkItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

interface DashboardLayoutProps {
  role: Extract<UserRole, 'admin' | 'employee'>;
  title: string;
  breadcrumb: string;
  links: SidebarLinkItem[];
  children: React.ReactNode;
}

export function DashboardLayout({
  role,
  title,
  breadcrumb,
  links,
  children,
}: DashboardLayoutProps) {
  const { auth, db, logout, markNotificationRead, markAllNotificationsRead } = useStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const roleNotifs = db.notifications.filter((n) => {
    if (n.targetRole !== role) return false;
    if (role === 'employee' && auth && n.targetUserId && n.targetUserId !== auth.userId) return false;
    return true;
  });
  const unreadCount = roleNotifs.filter((n) => !n.isRead).length;

  const handleLogout = () => {
    logout();
    navigate(role === 'admin' ? '/admin/login' : '/employee/login');
  };

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {links.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={() => isMobile && setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              isActive
                ? 'bg-[#171717] text-white'
                : 'text-[#737373] hover:bg-[#FAF8F3] hover:text-[#171717]'
            }`
          }
        >
          <span className="shrink-0">{item.icon}</span>
          {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF8F3] text-[#171717]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-[#E8E4DC] transition-all duration-200 shrink-0 no-print ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 border-b border-[#E8E4DC] flex items-center justify-between">
          {!collapsed && (
            <Link to={role === 'admin' ? '/admin/dashboard' : '/employee/dashboard'}>
              <BrandLogo size="sm" showParent={false} />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-md hover:bg-[#FAF8F3] text-[#737373] ml-auto"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {!collapsed && (
          <div className="px-4 py-2.5 bg-[#FAF8F3] border-b border-[#E8E4DC] text-[11px] font-semibold uppercase tracking-wider text-[#A38139]">
            {role === 'admin' ? 'Admin / Owner Panel' : 'Employee Operations'}
          </div>
        )}

        {renderNavLinks(false)}

        <div className="p-3 border-t border-[#E8E4DC] space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2 rounded-md text-xs text-[#737373] hover:bg-[#FAF8F3] hover:text-[#171717]"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            {!collapsed && <span>View Storefront</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs text-[#DC2626] hover:bg-[#DC2626]/5"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-black/45" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 bg-white h-full flex flex-col border-r border-[#E8E4DC]">
            <div className="h-16 px-4 border-b border-[#E8E4DC] flex items-center justify-between">
              <BrandLogo size="sm" showParent={false} />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 text-[#737373]"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavLinks(true)}
            <div className="p-3 border-t border-[#E8E4DC]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs text-[#DC2626]"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#E8E4DC] px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-md text-[#171717] hover:bg-[#FAF8F3]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] text-[#737373] truncate">{breadcrumb}</p>
              <h1 className="text-base sm:text-lg font-semibold text-[#171717] truncate font-sans-ui">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/demo"
              className="hidden sm:inline-flex px-2.5 py-1 rounded border border-[#C9A34E]/50 bg-[#FAF8F3] text-[11px] font-medium text-[#A38139] hover:border-[#C9A34E]"
            >
              Demo Mode
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-md border border-[#E8E4DC] hover:bg-[#FAF8F3]"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4 text-[#171717]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#E50012] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E8E4DC] rounded-lg shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E8E4DC] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#171717]">Notifications</span>
                    <button
                      type="button"
                      onClick={() => markAllNotificationsRead(role, auth?.userId)}
                      className="inline-flex items-center gap-1 text-[11px] text-[#E50012] hover:underline"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E8E4DC]">
                    {roleNotifs.length === 0 ? (
                      <p className="p-4 text-xs text-[#737373] text-center">No notifications.</p>
                    ) : (
                      roleNotifs.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-[#FAF8F3] transition-colors ${
                            !n.isRead ? 'bg-[#FAF8F3]/70' : ''
                          }`}
                        >
                          <p className="text-xs font-semibold text-[#171717]">{n.title}</p>
                          <p className="text-[11px] text-[#737373] mt-0.5 line-clamp-2">{n.message}</p>
                          <p className="text-[10px] text-[#737373] mt-1 font-mono-num">
                            {formatDateTime(n.createdAt)}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="hidden sm:block text-right text-xs">
              <p className="font-semibold text-[#171717]">{auth?.name}</p>
              <p className="text-[11px] text-[#737373] capitalize">{role}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
