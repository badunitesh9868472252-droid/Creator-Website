import React, { useEffect, useState } from 'react';
import { Link, useRouter } from '../context/RouterContext';
import { useVault } from '../context/VaultContext';
import { SafeImage } from './SafeImage';

export type AdminSection =
  | 'overview'
  | 'projects'
  | 'add-project'
  | 'playlists'
  | 'categories'
  | 'files'
  | 'users'
  | 'settings';

interface AdminLayoutProps {
  title: string;
  activeSection: AdminSection;
  backTo?: string;
  backLabel?: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AdminSection; to: string; icon: string; label: string }[] = [
  { id: 'overview', to: '/admin', icon: 'dashboard', label: 'Overview' },
  { id: 'projects', to: '/admin/projects', icon: 'folder_code', label: 'Projects' },
  { id: 'add-project', to: '/admin/projects/new', icon: 'add_box', label: 'Add Project' },
  { id: 'playlists', to: '/admin/playlists', icon: 'playlist_play', label: 'Playlists' },
  { id: 'categories', to: '/admin/categories', icon: 'category', label: 'Categories' },
  { id: 'files', to: '/admin/files', icon: 'folder_zip', label: 'File Manager' },
  { id: 'users', to: '/admin/users', icon: 'group', label: 'Users & Access' },
  { id: 'settings', to: '/admin/settings', icon: 'settings', label: 'Website Settings' },
];

export function AdminLayout({
  title,
  activeSection,
  backTo,
  backLabel = 'Back',
  headerActions,
  children,
}: AdminLayoutProps) {
  const { settings, userEmail, userProfile, logout } = useVault();
  const { navigate } = useRouter();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen]);

  const handleSignOut = async () => {
    await logout();
    navigate('/admin/login');
  };

  const renderSidebarContent = (onItemClick?: () => void) => (
    <>
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3 px-2 py-1">
          <SafeImage
            src={settings.logoUrl}
            alt={settings.brandName}
            className="w-8 h-8 rounded object-cover border border-outline-variant"
            fallbackIcon="terminal"
          />
          <div>
            <p className="font-headline text-title-md text-on-surface leading-tight">
              {settings.brandName}
            </p>
            <p className="font-mono text-mono-sm text-primary">Admin Studio</p>
          </div>
        </div>

        <nav aria-label="Admin Navigation" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === activeSection;
            return (
              <Link
                key={item.id}
                to={item.to}
                onClick={onItemClick}
                aria-current={isActive ? 'page' : undefined}
                className={
                  isActive
                    ? 'flex items-center gap-3 px-3 py-2.5 rounded bg-surface-container-high text-primary font-label text-label-lg'
                    : 'flex items-center gap-3 px-3 py-2.5 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-label text-label-lg transition-colors duration-state-change'
                }
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="whitespace-nowrap">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-outline-variant flex flex-col gap-2">
        <div className="px-2 py-1.5 flex items-center gap-2.5">
          <SafeImage
            src={userProfile?.photoURL || settings.logoUrl}
            alt={userProfile?.displayName || 'Admin'}
            className="w-7 h-7 rounded-full object-cover border border-outline-variant shrink-0"
            fallbackIcon="person"
          />
          <div className="min-w-0">
            <p className="font-label text-label-sm text-on-surface truncate">
              {userProfile?.displayName || 'Admin'}
            </p>
            <p className="font-mono text-mono-sm text-outline truncate">{userEmail}</p>
          </div>
        </div>
        <Link
          to="/"
          onClick={onItemClick}
          className="flex items-center gap-2.5 px-3 py-2 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-md transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            open_in_new
          </span>
          <span>View Public Site</span>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex items-center gap-2.5 px-3 py-2 rounded text-on-surface-variant hover:text-error hover:bg-surface-container font-label text-label-md transition-colors duration-state-change cursor-pointer text-left"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            logout
          </span>
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex">
      {/* Desktop Private Admin Sidebar */}
      <aside className="hidden lg:flex flex-col justify-between w-64 shrink-0 min-h-screen bg-surface-container-low border-r border-outline-variant p-4 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 flex flex-col justify-between w-64 bg-surface-container-low border-r border-outline-variant p-4 min-h-screen">
            {renderSidebarContent(() => setMobileDrawerOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-gutter-md lg:px-8 border-b border-outline-variant bg-surface flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-1.5 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                menu
              </span>
            </button>
            {backTo && (
              <Link
                to={backTo}
                aria-label={backLabel}
                className="p-1.5 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_back
                </span>
              </Link>
            )}
            <h1 className="font-headline text-headline-sm text-on-surface truncate">
              {title}
            </h1>
          </div>
          {headerActions && (
            <div className="flex items-center gap-2.5 shrink-0">{headerActions}</div>
          )}
        </header>

        <div className="flex-1 flex flex-col animate-page-enter">{children}</div>
      </div>
    </div>
  );
}
