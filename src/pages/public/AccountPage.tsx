import React, { useEffect, useState } from 'react';
import { PublicLayout } from '../../components/PublicLayout';
import { SafeImage } from '../../components/SafeImage';
import { Link, useRouter } from '../../context/RouterContext';
import { useVault } from '../../context/VaultContext';

export function AccountPage() {
  const {
    authReady,
    isAuthenticated,
    isAdmin,
    userProfile,
    userEmail,
    savedProjects,
    projects,
    settings,
    updateDisplayName,
    toggleSaveProject,
    logout,
  } = useVault();
  const { navigate } = useRouter();

  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (userProfile?.displayName) {
      setDisplayName(userProfile.displayName);
    }
  }, [userProfile?.displayName]);

  useEffect(() => {
    if (authReady && !isAuthenticated) {
      navigate('/login');
    }
  }, [authReady, isAuthenticated, navigate]);

  if (!authReady || !isAuthenticated) {
    return null;
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateDisplayName(displayName);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PublicLayout activeNav="home">
      <div className="max-w-5xl w-full mx-auto px-gutter-md lg:px-page-margin py-12 flex flex-col gap-10">
        {/* Account Header */}
        <section className="rounded-lg bg-surface-container border border-outline-variant p-6 lg:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <SafeImage
              src={userProfile?.photoURL || settings.logoUrl}
              alt={userProfile?.displayName || 'User avatar'}
              className="w-16 h-16 rounded-full object-cover border border-outline-variant shrink-0"
              fallbackIcon="person"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-headline text-headline-md text-on-surface truncate">
                  {userProfile?.displayName || 'CodeNCraft Member'}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                    isAdmin
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-container-high border border-outline-variant text-secondary'
                  }`}
                >
                  {isAdmin ? 'Admin' : 'Member'}
                </span>
              </div>
              <p className="font-mono text-mono-sm text-outline truncate mt-1">{userEmail}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  admin_panel_settings
                </span>
                <span>Admin Studio</span>
              </Link>
            )}
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-error font-label text-label-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                logout
              </span>
              <span>Sign Out</span>
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Profile Settings */}
          <section className="lg:col-span-5 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4 self-start">
            <h2 className="font-headline text-headline-sm text-on-surface">Profile Details</h2>
            <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Display Name</span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={100}
                  required
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Account Role</span>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {isAdmin
                    ? 'Administrator — Full access to publish projects, playlists, categories, files, and settings.'
                    : 'Community Member — Can bookmark projects and download verified source archives.'}
                </p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Update Display Name'}
              </button>
            </form>
          </section>

          {/* Saved Projects */}
          <section className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Saved Projects ({savedProjects.length})
              </h2>
              <Link to="/projects" className="font-label text-label-md text-primary hover:underline">
                Browse Library
              </Link>
            </div>

            {savedProjects.length === 0 ? (
              <div className="p-8 rounded-md bg-surface-container border border-outline-variant text-center flex flex-col items-center gap-3">
                <span className="material-symbols-outlined text-outline text-headline-md" aria-hidden="true">
                  bookmark_border
                </span>
                <p className="font-body text-body-md text-on-surface-variant">
                  You haven&apos;t saved any projects yet.
                </p>
                <Link
                  to="/projects"
                  className="px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline"
                >
                  Explore Projects
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {savedProjects.map((saved) => {
                  const fullProject = projects.find((p) => p.id === saved.projectId);
                  return (
                    <article
                      key={saved.projectId}
                      className="p-4 rounded-md bg-surface-container border border-outline-variant flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/projects/${saved.slug}`}
                          className="font-title text-title-md text-on-surface hover:text-primary truncate block"
                        >
                          {saved.title}
                        </Link>
                        <p className="font-mono text-mono-sm text-outline truncate">
                          /{saved.slug}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          to={`/projects/${saved.slug}`}
                          className="px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-outline"
                        >
                          Open
                        </Link>
                        {fullProject && (
                          <button
                            type="button"
                            onClick={() => toggleSaveProject(fullProject)}
                            aria-label={`Remove ${saved.title}`}
                            className="p-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-error cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              bookmark_remove
                            </span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}
