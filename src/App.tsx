/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastContainer } from './components/ToastContainer';
import { RouterProvider, useRouter } from './context/RouterContext';
import { VaultProvider, useVault } from './context/VaultContext';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminFilesPage } from './pages/admin/AdminFilesPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminPlaylistsPage } from './pages/admin/AdminPlaylistsPage';
import { AdminProjectEditorPage } from './pages/admin/AdminProjectEditorPage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AboutPage } from './pages/public/AboutPage';
import { AccountPage } from './pages/public/AccountPage';
import { CategoriesPage } from './pages/public/CategoriesPage';
import { ExploreProjectsPage } from './pages/public/ExploreProjectsPage';
import { HomePage } from './pages/public/HomePage';
import { LoginPage } from './pages/public/LoginPage';
import { PlaylistDetailPage } from './pages/public/PlaylistDetailPage';
import { PlaylistsPage } from './pages/public/PlaylistsPage';
import { ProjectDetailsPage } from './pages/public/ProjectDetailsPage';

function AppRoutes() {
  const { pathname, navigate } = useRouter();
  const { authReady, isAuthenticated, isAdmin, settings, projects, playlists } = useVault();

  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  useEffect(() => {
    if (!authReady) return;
    if (cleanPath.startsWith('/admin') && cleanPath !== '/admin/login') {
      if (!isAuthenticated || !isAdmin) {
        navigate('/admin/login');
      }
    }
  }, [authReady, cleanPath, isAuthenticated, isAdmin, navigate]);

  useEffect(() => {
    const projectMatch = cleanPath.match(/^\/projects\/([^/]+)$/);
    const playlistMatch = cleanPath.match(/^\/playlists\/([^/]+)$/);

    if (cleanPath === '/') {
      document.title = `${settings.brandName} — Build Something Amazing`;
    } else if (cleanPath === '/projects') {
      document.title = `Explore Projects ${settings.metaTitleSuffix}`;
    } else if (projectMatch) {
      const slug = decodeURIComponent(projectMatch[1]);
      const proj = projects.find((p) => p.slug === slug);
      document.title = proj
        ? `${proj.title} ${settings.metaTitleSuffix}`
        : `Project Details ${settings.metaTitleSuffix}`;
    } else if (cleanPath === '/playlists') {
      document.title = `Project Playlists ${settings.metaTitleSuffix}`;
    } else if (playlistMatch) {
      const slug = decodeURIComponent(playlistMatch[1]);
      const pl = playlists.find((item) => item.slug === slug);
      document.title = pl
        ? `${pl.title} ${settings.metaTitleSuffix}`
        : `Playlist Details ${settings.metaTitleSuffix}`;
    } else if (cleanPath === '/categories') {
      document.title = `Categories ${settings.metaTitleSuffix}`;
    } else if (cleanPath === '/about') {
      document.title = `About ${settings.brandName}`;
    } else if (cleanPath === '/login') {
      document.title = `Sign In ${settings.metaTitleSuffix}`;
    } else if (cleanPath === '/account') {
      document.title = `My Account ${settings.metaTitleSuffix}`;
    } else if (cleanPath.startsWith('/admin')) {
      document.title = `${settings.brandName} Studio`;
    }
  }, [cleanPath, settings.brandName, settings.metaTitleSuffix, projects, playlists]);

  useEffect(() => {
    const iconHref = settings.logoUrl || '/assets/aistudio/image_c87f5c3f.png';
    const iconLink = document.querySelector("link[rel='icon']") as HTMLLinkElement | null;
    if (iconLink && iconLink.href !== iconHref) {
      iconLink.href = iconHref;
    }
  }, [settings.logoUrl]);

  if (cleanPath === '/login') {
    return <LoginPage />;
  }

  if (cleanPath === '/account') {
    return <AccountPage />;
  }

  if (cleanPath === '/admin/login') {
    return <AdminLoginPage />;
  }

  if (cleanPath.startsWith('/admin')) {
    if (!authReady) {
      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center">
          <p className="font-mono text-mono-sm text-outline">Verifying session...</p>
        </div>
      );
    }
    if (!isAuthenticated || !isAdmin) {
      return <AdminLoginPage />;
    }
    if (cleanPath === '/admin' || cleanPath === '/admin/overview') {
      return <AdminOverviewPage />;
    }
    if (cleanPath === '/admin/projects') {
      return <AdminProjectsPage />;
    }
    if (cleanPath === '/admin/projects/new') {
      return <AdminProjectEditorPage />;
    }
    const editMatch = cleanPath.match(/^\/admin\/projects\/([^/]+)\/edit$/);
    if (editMatch) {
      return <AdminProjectEditorPage projectId={decodeURIComponent(editMatch[1])} />;
    }
    if (cleanPath === '/admin/playlists') {
      return <AdminPlaylistsPage />;
    }
    if (cleanPath === '/admin/categories') {
      return <AdminCategoriesPage />;
    }
    if (cleanPath === '/admin/files') {
      return <AdminFilesPage />;
    }
    if (cleanPath === '/admin/users') {
      return <AdminUsersPage />;
    }
    if (cleanPath === '/admin/settings') {
      return <AdminSettingsPage />;
    }
    return <AdminOverviewPage />;
  }

  if (cleanPath === '/projects') {
    return <ExploreProjectsPage />;
  }
  const projectDetailMatch = cleanPath.match(/^\/projects\/([^/]+)$/);
  if (projectDetailMatch) {
    return <ProjectDetailsPage slug={decodeURIComponent(projectDetailMatch[1])} />;
  }

  if (cleanPath === '/playlists') {
    return <PlaylistsPage />;
  }
  const playlistDetailMatch = cleanPath.match(/^\/playlists\/([^/]+)$/);
  if (playlistDetailMatch) {
    return <PlaylistDetailPage slug={decodeURIComponent(playlistDetailMatch[1])} />;
  }

  if (cleanPath === '/categories') {
    return <CategoriesPage />;
  }

  if (cleanPath === '/about') {
    return <AboutPage />;
  }

  return <HomePage />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <VaultProvider>
        <RouterProvider>
          <AppRoutes />
          <ToastContainer />
        </RouterProvider>
      </VaultProvider>
    </ErrorBoundary>
  );
}
