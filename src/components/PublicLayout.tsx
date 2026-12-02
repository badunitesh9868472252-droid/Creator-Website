import React, { useEffect, useState } from 'react';
import { Link } from '../context/RouterContext';
import { useVault } from '../context/VaultContext';
import { QuickSearchModal } from './QuickSearchModal';
import { SafeImage } from './SafeImage';

interface PublicLayoutProps {
  children: React.ReactNode;
  activeNav: 'home' | 'projects' | 'playlists' | 'categories' | 'about';
  fullFooter?: boolean;
}

export function PublicLayout({
  children,
  activeNav,
  fullFooter = false,
}: PublicLayoutProps) {
  const {
    settings,
    categories,
    projects,
    isAuthenticated,
    isAdmin,
    userProfile,
    logout,
  } = useVault();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const getCategoryCount = (catSlug: string, baseCount: number) => {
    const live = projects.filter(
      (p) => p.status === 'Published' && p.categorySlug === catSlug
    ).length;
    return Math.max(baseCount, live);
  };

  const navLinkClass = (isActive: boolean) =>
    isActive
      ? 'px-3.5 py-2 rounded bg-surface-container-high text-primary font-label text-label-lg whitespace-nowrap shrink-0'
      : 'px-3.5 py-2 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0';

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col">
      {/* Global Sticky Navigation */}
      <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin h-16 flex items-center justify-between gap-gutter-md">
          {/* Left: Brand */}
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <SafeImage
              src={settings.logoUrl}
              alt={`${settings.brandName} logo`}
              className="w-9 h-9 rounded object-cover border border-outline-variant"
              fallbackIcon="terminal"
            />
            <span className="font-headline text-headline-sm text-on-surface whitespace-nowrap">
              {settings.brandName}
            </span>
          </Link>

          {/* Center: Nav Links */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            <Link
              to="/"
              aria-current={activeNav === 'home' ? 'page' : undefined}
              className={navLinkClass(activeNav === 'home')}
            >
              Home
            </Link>
            <Link
              to="/projects"
              aria-current={activeNav === 'projects' ? 'page' : undefined}
              className={navLinkClass(activeNav === 'projects')}
            >
              Projects
            </Link>
            <Link
              to="/playlists"
              aria-current={activeNav === 'playlists' ? 'page' : undefined}
              className={navLinkClass(activeNav === 'playlists')}
            >
              Playlists
            </Link>

            <div className="relative group">
              <Link
                to="/categories"
                aria-current={activeNav === 'categories' ? 'page' : undefined}
                className={`inline-flex items-center gap-1 ${navLinkClass(activeNav === 'categories')}`}
              >
                <span>Categories</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  expand_more
                </span>
              </Link>
              <div className="hidden group-hover:block group-focus-within:block absolute left-0 top-full pt-2 w-64 z-50">
                <div className="rounded-md bg-surface-container border border-outline-variant p-2 flex flex-col gap-1 shadow-xl">
                  {categories.slice(0, 4).map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/projects?category=${encodeURIComponent(cat.slug)}`}
                      className="px-3 py-2 rounded hover:bg-surface-container-high font-body text-body-md text-on-surface flex items-center justify-between gap-2"
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="font-mono text-mono-sm text-outline tabular-nums shrink-0">
                        {getCategoryCount(cat.slug, cat.baseCount)}
                      </span>
                    </Link>
                  ))}
                  <div className="border-t border-outline-variant my-1" />
                  <Link
                    to="/categories"
                    className="px-3 py-2 rounded hover:bg-surface-container-high font-label text-label-md text-primary flex items-center justify-between"
                  >
                    <span>Browse All Categories</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </div>
            </div>

            <Link
              to="/about"
              aria-current={activeNav === 'about' ? 'page' : undefined}
              className={navLinkClass(activeNav === 'about')}
            >
              About
            </Link>
          </nav>

          {/* Right: Actions & Auth */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search library (Ctrl+K)"
              title="Search library (Ctrl+K)"
              className="inline-flex items-center gap-2 px-2.5 sm:px-3 h-9 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                search
              </span>
              <span className="hidden md:inline font-mono text-mono-sm text-outline">⌘K</span>
            </button>
            <a
              href={settings.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                play_circle
              </span>
              <span>YouTube</span>
            </a>

            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-2">
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      admin_panel_settings
                    </span>
                    <span>Studio</span>
                  </Link>
                )}
                <Link
                  to="/account"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface hover:border-outline transition-colors duration-state-change whitespace-nowrap shrink-0"
                >
                  <SafeImage
                    src={userProfile?.photoURL || settings.logoUrl}
                    alt={userProfile?.displayName || 'Account'}
                    className="w-6 h-6 rounded-full object-cover"
                    fallbackIcon="person"
                  />
                  <span className="font-label text-label-md max-w-28 truncate">
                    {userProfile?.displayName || 'Account'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => logout()}
                  aria-label="Sign out"
                  title="Sign out"
                  className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-error cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    logout
                  </span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  login
                </span>
                <span>Sign In</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {mobileOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-outline-variant bg-surface-container-low px-gutter-md py-4">
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2 rounded font-label text-label-lg ${
                  activeNav === 'home'
                    ? 'bg-surface-container-high text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Home
              </Link>
              <Link
                to="/projects"
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2 rounded font-label text-label-lg ${
                  activeNav === 'projects'
                    ? 'bg-surface-container-high text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Projects
              </Link>
              <Link
                to="/playlists"
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2 rounded font-label text-label-lg ${
                  activeNav === 'playlists'
                    ? 'bg-surface-container-high text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Playlists
              </Link>
              <Link
                to="/categories"
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2 rounded font-label text-label-lg ${
                  activeNav === 'categories'
                    ? 'bg-surface-container-high text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Categories
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2 rounded font-label text-label-lg ${
                  activeNav === 'about'
                    ? 'bg-surface-container-high text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                About
              </Link>

              <div className="border-t border-outline-variant mt-2 pt-2 flex flex-col gap-1">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/account"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2 rounded text-on-surface hover:bg-surface-container font-label text-label-lg"
                    >
                      My Account ({isAdmin ? 'Admin' : 'Member'})
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="px-3 py-2 rounded text-primary hover:bg-surface-container font-label text-label-lg"
                      >
                        Admin Studio
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        logout();
                      }}
                      className="px-3 py-2 rounded text-left text-on-surface-variant hover:text-error font-label text-label-lg cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded text-primary hover:bg-surface-container font-label text-label-lg"
                  >
                    Sign In with Google
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1 animate-page-enter">{children}</main>

      {/* Footer */}
      {fullFooter ? (
        <footer id="about" className="border-t border-outline-variant bg-surface-container-lowest">
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-12">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-outline-variant">
              <div className="md:col-span-5 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <SafeImage
                    src={settings.logoUrl}
                    alt={`${settings.brandName} logo`}
                    className="w-8 h-8 rounded object-cover border border-outline-variant"
                    fallbackIcon="terminal"
                  />
                  <span className="font-headline text-headline-sm text-on-surface">
                    {settings.brandName}
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface-variant max-w-sm">
                  {settings.description}
                </p>
              </div>
              <div className="md:col-span-2 flex flex-col gap-2">
                <h3 className="font-label text-label-md text-on-surface">Navigation</h3>
                <Link to="/" className="font-body text-body-md text-on-surface-variant hover:text-on-surface">
                  Home
                </Link>
                <Link to="/projects" className="font-body text-body-md text-on-surface-variant hover:text-on-surface">
                  Projects
                </Link>
                <Link to="/playlists" className="font-body text-body-md text-on-surface-variant hover:text-on-surface">
                  Playlists
                </Link>
                <Link to="/about" className="font-body text-body-md text-on-surface-variant hover:text-on-surface">
                  About
                </Link>
              </div>
              <div className="md:col-span-3 flex flex-col gap-2">
                <h3 className="font-label text-label-md text-on-surface">Categories</h3>
                {categories.slice(0, 4).map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/projects?category=${encodeURIComponent(cat.slug)}`}
                    className="font-body text-body-md text-on-surface-variant hover:text-on-surface"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
              <div className="md:col-span-2 flex flex-col gap-2">
                <h3 className="font-label text-label-md text-on-surface">Account &amp; Links</h3>
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body text-body-md text-on-surface-variant hover:text-on-surface"
                >
                  YouTube
                </a>
                <a
                  href={settings.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body text-body-md text-on-surface-variant hover:text-on-surface"
                >
                  GitHub
                </a>
                <Link
                  to={isAuthenticated ? '/account' : '/login'}
                  className="font-body text-body-md text-on-surface-variant hover:text-on-surface"
                >
                  {isAuthenticated ? 'My Account' : 'Sign In'}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="font-body text-body-md text-primary hover:underline"
                  >
                    Admin Studio
                  </Link>
                )}
              </div>
            </div>
            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="font-body text-body-sm text-outline">
                © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
              </p>
              <p className="font-mono text-mono-sm text-outline">
                MIT Open Source · @codencraft-dev
              </p>
            </div>
          </div>
        </footer>
      ) : (
        <footer className="border-t border-outline-variant bg-surface-container-lowest">
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="font-body text-body-sm text-outline">
              © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <Link
                to={isAuthenticated ? '/account' : '/login'}
                className="font-label text-label-sm text-on-surface-variant hover:text-on-surface"
              >
                {isAuthenticated ? 'My Account' : 'Sign In'}
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  Admin Studio
                </Link>
              )}
            </div>
          </div>
        </footer>
      )}

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          title="Back to top"
          className="fixed bottom-6 right-6 z-30 w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary hover:text-primary shadow-lg flex items-center justify-center transition-colors duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_upward
          </span>
        </button>
      )}

      <QuickSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
