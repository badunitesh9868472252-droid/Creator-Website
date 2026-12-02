import React, { useState } from 'react';
import { PublicLayout } from '../../components/PublicLayout';
import { SafeImage } from '../../components/SafeImage';
import { Link, useRouter } from '../../context/RouterContext';
import { useVault } from '../../context/VaultContext';
import { IMAGES, TECHNOLOGIES_LIST } from '../../data/initialData';

export function HomePage() {
  const {
    projects,
    playlists,
    settings,
    catalogLoading,
    savedProjects,
    isAuthenticated,
    isAdmin,
    toggleSaveProject,
    showToast,
  } = useVault();
  const { navigate } = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedQuickStart, setCopiedQuickStart] = useState(false);

  const publishedProjects = projects.filter((p) => p.status === 'Published');
  const totalProjectCount = publishedProjects.length;

  const explicitlyFeatured = publishedProjects.filter((p) => p.featured).slice(0, 3);
  const featuredProjects =
    explicitlyFeatured.length > 0 ? explicitlyFeatured : publishedProjects.slice(0, 3);

  const latestProjects = publishedProjects
    .filter((p) => !featuredProjects.some((f) => f.id === p.id))
    .slice(0, 3);

  const displayedLatest = latestProjects.length > 0 ? latestProjects : publishedProjects.slice(0, 3);
  const spotlightProject = publishedProjects[0];

  const getTechCount = (techName: string) => {
    const norm = techName.toLowerCase();
    return publishedProjects.filter((p) =>
      p.technologies.some((t) => {
        const lt = t.toLowerCase();
        if (norm === 'ai / ml') {
          return lt.includes('python') || lt.includes('ai') || p.categorySlug === 'ai-machine-learning';
        }
        return lt === norm || lt.includes(norm);
      })
    ).length;
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/projects?q=${encodeURIComponent(trimmed)}` : '/projects');
  };

  const handleCopyQuickStart = () => {
    const snippet = `git clone https://github.com/codencraft-dev/starter-app\ncd starter-app\nnpm install && npm run dev`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(snippet).catch(() => {});
    }
    setCopiedQuickStart(true);
    showToast('Starter commands copied to clipboard', 'info');
    setTimeout(() => setCopiedQuickStart(false), 1600);
  };

  return (
    <PublicLayout activeNav="home" fullFooter>
      {/* A. Hero Section */}
      <section className="border-b border-outline-variant bg-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-surface-container border border-outline-variant">
                <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {totalProjectCount === 0
                    ? `${settings.brandName} (@codencraft-dev) • Fresh Source Library`
                    : `${totalProjectCount} Open-Source ${totalProjectCount === 1 ? 'Project' : 'Projects'} • @codencraft-dev`}
                </span>
              </div>
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
                Build Something Amazing.
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
                Explore practical coding builds from the {settings.brandName} YouTube channel,
                discover new ideas, and grab complete source code, setup docs, and starter ZIPs.
              </p>

              {/* Prominent Search Bar */}
              <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl">
                <div className="relative flex-1 flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3.5 text-outline text-title-md pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by project name, technology (React, Python), or category..."
                    className="w-full pl-10 pr-4 py-3 rounded bg-surface-container border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-inverse-primary transition-colors duration-state-change cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <span>Search Library</span>
                </button>
              </form>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/projects"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-inverse-primary transition-colors duration-state-change whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    explore
                  </span>
                  <span>Explore Projects</span>
                </Link>
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-outline transition-colors duration-state-change whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-secondary text-title-md" aria-hidden="true">
                    smart_display
                  </span>
                  <span>Visit YouTube Channel</span>
                </a>
              </div>
            </div>

            {/* Subtle Developer-Themed Code Preview Card */}
            <div className="lg:col-span-4 hidden lg:block">
              <div className="rounded-lg bg-surface-container border border-outline-variant overflow-hidden">
                <div className="px-4 py-3 bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" aria-hidden="true" />
                    <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" aria-hidden="true" />
                    <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" aria-hidden="true" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-mono-sm text-outline">quick-start.sh</span>
                    <button
                      type="button"
                      onClick={handleCopyQuickStart}
                      aria-label="Copy quick start commands"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container border border-outline-variant font-label text-label-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        {copiedQuickStart ? 'check' : 'content_copy'}
                      </span>
                      <span>{copiedQuickStart ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
                <pre className="p-5 font-mono text-mono-md text-on-surface-variant overflow-x-auto leading-relaxed">
                  <code>
                    <span className="text-outline"># Clone any @codencraft-dev build</span>
                    {'\n'}
                    <span className="text-primary">git</span> clone codencraft-dev/starter-app
                    {'\n'}
                    <span className="text-primary">cd</span> starter-app
                    {'\n\n'}
                    <span className="text-outline"># Install &amp; launch locally</span>
                    {'\n'}
                    <span className="text-secondary">npm</span> install &amp;&amp;{' '}
                    <span className="text-secondary">npm</span> run dev
                    {'\n'}
                    <span className="text-success">✓ Ready on localhost:3000</span>
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. Featured Projects */}
      <section className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-headline text-headline-lg text-on-surface">Featured Projects</h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Production-ready builds with full walkthroughs, environment templates, and source ZIPs.
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline shrink-0"
          >
            <span>
              {totalProjectCount === 0
                ? 'Open project catalog'
                : `View all ${totalProjectCount} ${totalProjectCount === 1 ? 'project' : 'projects'}`}
            </span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>

        {catalogLoading && featuredProjects.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-md bg-surface-container border border-outline-variant overflow-hidden animate-pulse"
              >
                <div className="aspect-video w-full bg-surface-container-high" />
                <div className="p-5 flex flex-col gap-3">
                  <div className="h-3 w-24 rounded bg-surface-container-high" />
                  <div className="h-5 w-48 rounded bg-surface-container-highest" />
                  <div className="h-4 w-full rounded bg-surface-container-high" />
                </div>
              </div>
            ))}
          </div>
        ) : featuredProjects.length === 0 ? (
          <div className="rounded-lg bg-surface-container border border-outline-variant p-10 text-center flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary">
              <span className="material-symbols-outlined" aria-hidden="true">
                folder_code
              </span>
            </div>
            <div className="max-w-lg flex flex-col gap-1.5">
              <h3 className="font-headline text-headline-sm text-on-surface">
                Fresh Library — Ready for Your First Build
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                No projects are published yet. Publish your first @codencraft-dev YouTube episode
                source code from Creator Studio to showcase it here.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {(isAdmin || !isAuthenticated) && (
                <Link
                  to={isAdmin ? '/admin/projects/new' : '/login'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add
                  </span>
                  <span>Publish First Project</span>
                </Link>
              )}
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-secondary text-title-md" aria-hidden="true">
                  smart_display
                </span>
                <span>Visit @codencraft-dev</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {featuredProjects.map((project, idx) => {
              const isSaved = savedProjects.some((s) => s.projectId === project.id);
              return (
                <article
                  key={project.id}
                  className="group h-full flex flex-col justify-between rounded-md bg-surface-container border border-outline-variant overflow-hidden hover:bg-surface-container-high hover:border-outline transition-colors duration-state-change"
                >
                  <div>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="block aspect-video w-full bg-surface-container-lowest overflow-hidden"
                    >
                      <SafeImage
                        src={project.thumbnailUrl}
                        alt={`${project.title} interface`}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                    </Link>
                    <div className="p-5 flex flex-col gap-3">
                      <header className="flex items-start justify-between gap-2">
                        <div className="flex flex-col gap-1 min-w-0">
                          <span
                            className={`font-label text-label-sm ${
                              idx === 0 ? 'text-primary' : 'text-secondary'
                            }`}
                          >
                            {project.categoryName}
                          </span>
                          <Link
                            to={`/projects/${project.slug}`}
                            className="font-title text-title-lg text-on-surface hover:text-primary transition-colors"
                          >
                            {project.title}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSaveProject(project)}
                          aria-label={isSaved ? `Remove ${project.title} from saved` : `Save ${project.title}`}
                          title={isSaved ? 'Saved' : 'Save project'}
                          className={`p-1.5 rounded border transition-colors cursor-pointer shrink-0 ${
                            isSaved
                              ? 'bg-surface-container-lowest border-primary text-primary'
                              : 'bg-surface-container-lowest border-outline-variant text-outline hover:text-on-surface'
                          }`}
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            {isSaved ? 'bookmark_added' : 'bookmark_border'}
                          </span>
                        </button>
                      </header>
                      <p className="font-body text-body-md text-on-surface-variant text-pretty">
                        {project.shortDescription}
                      </p>
                      <p className="font-mono text-mono-sm text-outline pt-1">
                        {project.technologies.slice(0, 3).join(' · ')}
                      </p>
                    </div>
                  </div>
                  <footer className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                    <span className="font-mono text-mono-sm text-outline tabular-nums">
                      {project.downloads.toLocaleString()} downloads
                    </span>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary transition-colors duration-state-change whitespace-nowrap"
                    >
                      <span>View Project</span>
                    </Link>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* C. Latest Projects */}
      {displayedLatest.length > 0 && (
        <section className="border-t border-outline-variant bg-surface-container-low">
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-section">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-headline text-headline-lg text-on-surface">Latest Projects</h2>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  Freshly published repositories from recent channel episodes.
                </p>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-outline transition-colors duration-state-change shrink-0 whitespace-nowrap"
              >
                <span>View All Projects</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {displayedLatest.map((project, idx) => (
                <article
                  key={project.id}
                  className="h-full flex flex-col justify-between rounded-md bg-surface-container border border-outline-variant overflow-hidden hover:border-outline transition-colors duration-state-change"
                >
                  <div>
                    <div className="aspect-video w-full bg-surface-container-lowest overflow-hidden">
                      <SafeImage
                        src={project.thumbnailUrl}
                        alt={`${project.title} interface`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-mono-sm text-outline tabular-nums">
                          {project.publishedDate}
                        </span>
                        <span
                          className={`font-label text-label-sm ${
                            idx === 0 ? 'text-primary' : 'text-secondary'
                          }`}
                        >
                          {project.categoryName}
                        </span>
                      </div>
                      <h3 className="font-title text-title-lg text-on-surface">{project.title}</h3>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {project.shortDescription}
                      </p>
                    </div>
                  </div>
                  <footer className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                    <span className="font-mono text-mono-sm text-on-surface-variant truncate">
                      {project.technologies.slice(0, 3).join(' • ')}
                    </span>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
                    >
                      <span>View Details</span>
                    </Link>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* D. Project Playlists */}
      <section className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-headline text-headline-lg text-on-surface">Project Playlists</h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Structured series that take you from fundamentals to full deployments.
            </p>
          </div>
          <Link
            to="/playlists"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline shrink-0"
          >
            <span>All playlists</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>

        {playlists.length === 0 ? (
          <div className="rounded-lg bg-surface-container border border-outline-variant p-8 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-outline text-headline-md" aria-hidden="true">
              playlist_play
            </span>
            <h3 className="font-headline text-headline-sm text-on-surface">
              No Playlists Created Yet
            </h3>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              Curated learning series and multi-episode project playlists will appear here once published.
            </p>
            {isAdmin && (
              <Link
                to="/admin/playlists"
                className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  playlist_add
                </span>
                <span>Create First Playlist</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {playlists.slice(0, 3).map((playlist, idx) => (
              <article
                key={playlist.id}
                className="h-full flex flex-col justify-between p-5 rounded-md bg-surface-container border border-outline-variant hover:border-outline transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`material-symbols-outlined text-headline-md ${
                        idx === 1 ? 'text-secondary' : 'text-primary'
                      }`}
                      aria-hidden="true"
                    >
                      playlist_play
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high border border-outline-variant font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {playlist.projectIds.length}{' '}
                      {playlist.projectIds.length === 1 ? 'project' : 'projects'}
                    </span>
                  </div>
                  <h3 className="font-title text-title-lg text-on-surface">{playlist.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {playlist.description}
                  </p>
                </div>
                <div className="pt-5">
                  <Link
                    to={`/playlists/${playlist.slug}`}
                    className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline"
                  >
                    <span>Explore Playlist</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* E. Browse by Technology */}
      <section className="border-t border-outline-variant bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-section">
          <div className="mb-8">
            <h2 className="font-headline text-headline-lg text-on-surface">
              Browse by Technology
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Jump straight into source code filtered by your preferred stack.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {TECHNOLOGIES_LIST.map((tech) => (
              <Link
                key={tech.name}
                to={`/projects?tech=${encodeURIComponent(tech.name)}`}
                className="flex items-center gap-3 p-4 rounded-md bg-surface-container border border-outline-variant hover:border-primary transition-colors duration-state-change"
              >
                <span className={`material-symbols-outlined ${tech.color}`} aria-hidden="true">
                  {tech.icon}
                </span>
                <div>
                  <p className="font-label text-label-lg text-on-surface">{tech.name}</p>
                  <p className="font-mono text-mono-sm text-outline tabular-nums">
                    {getTechCount(tech.name)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* F. YouTube Channel Section */}
      <section
        id="youtube-channel"
        className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-section"
      >
        <div className="rounded-lg bg-surface-container border border-outline-variant p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <SafeImage
                src={settings.logoUrl}
                alt={`${settings.brandName} YouTube Channel`}
                className="w-14 h-14 rounded-full object-cover border border-outline-variant"
                fallbackIcon="smart_display"
              />
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  {settings.brandName} on YouTube
                </h2>
                <p className="font-mono text-mono-sm text-outline tabular-nums">
                  @codencraft-dev • Full-build coding tutorials &amp; walkthroughs
                </p>
              </div>
            </div>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              Every project in this hub accompanies a build walkthrough on the{' '}
              <span className="text-on-surface font-medium">@codencraft-dev</span> YouTube
              channel—explaining architecture trade-offs, local setup, and production deployment
              step by step.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-inverse-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  play_arrow
                </span>
                <span>Subscribe on YouTube</span>
              </a>
              <Link
                to={isAdmin ? '/admin' : isAuthenticated ? '/account' : '/login'}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant font-label text-label-md hover:text-on-surface transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {isAdmin ? 'admin_panel_settings' : 'person'}
                </span>
                <span>{isAdmin ? 'Admin Studio' : isAuthenticated ? 'My Account' : 'Sign In'}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            {spotlightProject ? (
              <Link
                to={`/projects/${spotlightProject.slug}`}
                className="block relative rounded-md overflow-hidden border border-outline-variant group"
              >
                <SafeImage
                  src={spotlightProject.thumbnailUrl}
                  alt={spotlightProject.youtubeTitle}
                  className="w-full aspect-video object-cover group-hover:scale-[1.01] transition-transform duration-200"
                />
                <div className="p-4 bg-surface-container-low border-t border-outline-variant flex items-center justify-between gap-3">
                  <div>
                    <p className="font-label text-label-md text-on-surface">
                      {spotlightProject.youtubeTitle}
                    </p>
                    <p className="font-mono text-mono-sm text-outline tabular-nums">
                      {spotlightProject.youtubeDuration} • {spotlightProject.youtubeViews}
                    </p>
                  </div>
                  <span
                    className="material-symbols-outlined text-primary text-headline-md shrink-0"
                    aria-hidden="true"
                  >
                    play_circle
                  </span>
                </div>
              </Link>
            ) : (
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block relative rounded-md overflow-hidden border border-outline-variant group"
              >
                <SafeImage
                  src={IMAGES.ytFeaturedThumb}
                  alt="CodeNCraft YouTube Channel (@codencraft-dev)"
                  className="w-full h-auto object-contain bg-white group-hover:scale-[1.01] transition-transform duration-200"
                />
                <div className="p-4 bg-surface-container-low border-t border-outline-variant flex items-center justify-between gap-3">
                  <div>
                    <p className="font-label text-label-md text-on-surface">
                      {settings.brandName} Official YouTube Channel
                    </p>
                    <p className="font-mono text-mono-sm text-outline">
                      youtube.com/@codencraft-dev
                    </p>
                  </div>
                  <span
                    className="material-symbols-outlined text-primary text-headline-md shrink-0"
                    aria-hidden="true"
                  >
                    play_circle
                  </span>
                </div>
              </a>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
