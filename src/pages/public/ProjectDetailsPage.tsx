import { useEffect, useState } from 'react';
import { PublicLayout } from '../../components/PublicLayout';
import { SafeImage } from '../../components/SafeImage';
import { Link, useRouter } from '../../context/RouterContext';
import { useVault } from '../../context/VaultContext';
import { downloadProjectArchive } from '../../utils/zipBuilder';

interface ProjectDetailsPageProps {
  slug?: string;
}

const TECH_ICON_MAP: Record<string, { icon: string; color: string }> = {
  React: { icon: 'deployed_code', color: 'text-secondary' },
  'Next.js': { icon: 'layers', color: 'text-on-surface' },
  TypeScript: { icon: 'code', color: 'text-secondary' },
  JavaScript: { icon: 'javascript', color: 'text-primary' },
  Python: { icon: 'terminal', color: 'text-primary' },
  FastAPI: { icon: 'bolt', color: 'text-success' },
  'Node.js': { icon: 'dns', color: 'text-success' },
  PostgreSQL: { icon: 'database', color: 'text-secondary' },
  FFmpeg: { icon: 'movie_filter', color: 'text-tertiary' },
  HTML: { icon: 'html', color: 'text-tertiary' },
  CSS: { icon: 'css', color: 'text-secondary' },
  'REST API': { icon: 'api', color: 'text-primary' },
};

export function ProjectDetailsPage({ slug }: ProjectDetailsPageProps) {
  const {
    projects,
    playlists,
    savedProjects,
    catalogLoading,
    isAuthenticated,
    isAdmin,
    toggleSaveProject,
    incrementDownloads,
    showToast,
  } = useVault();
  const { navigate } = useRouter();

  const project = slug ? projects.find((p) => p.slug === slug) : projects[0];
  const parentPlaylist = project
    ? playlists.find((pl) => pl.projectIds.includes(project.id))
    : undefined;

  const [activeImage, setActiveImage] = useState(project?.thumbnailUrl || '');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  useEffect(() => {
    setActiveImage(project?.thumbnailUrl || '');
    setCopiedIdx(null);
    setVideoModalOpen(false);
  }, [project?.id, project?.thumbnailUrl]);

  useEffect(() => {
    if (!videoModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVideoModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [videoModalOpen]);

  if (catalogLoading && !project) {
    return (
      <PublicLayout activeNav="projects">
        <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-page-margin py-10 flex flex-col gap-8 animate-pulse">
          <div className="h-4 w-48 rounded bg-surface-container-high" />
          <div className="h-10 w-2/3 rounded bg-surface-container-highest" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 aspect-video rounded-md bg-surface-container-high" />
            <div className="lg:col-span-5 aspect-video rounded-md bg-surface-container" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (!project) {
    return (
      <PublicLayout activeNav="projects">
        <div className="max-w-3xl w-full mx-auto px-gutter-md lg:px-page-margin py-20 text-center flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-primary">
            <span className="material-symbols-outlined" aria-hidden="true">
              folder_code
            </span>
          </div>
          <h1 className="font-headline text-headline-md text-on-surface">
            Project Not Found
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            There are no published projects matching this link yet. Browse the catalog to explore
            available builds.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/projects"
              className="px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary"
            >
              Explore Projects
            </Link>
            {isAdmin && (
              <Link
                to="/admin/projects/new"
                className="px-5 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline"
              >
                Add Project
              </Link>
            )}
          </div>
        </div>
      </PublicLayout>
    );
  }

  const gallery =
    project.galleryImages.length > 0 ? project.galleryImages : [project.thumbnailUrl];

  const relatedProjects = projects
    .filter((p) => p.status === 'Published' && p.id !== project.id)
    .slice(0, 3);

  const handleCopy = (code: string, idx: number) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedIdx(idx);
    showToast('Command copied to clipboard', 'info');
    setTimeout(() => {
      setCopiedIdx((prev) => (prev === idx ? null : prev));
    }, 1500);
  };

  const handleDownloadZip = () => {
    downloadProjectArchive(project);
    incrementDownloads(project.id);
    showToast(`Downloading ${project.zipFileName}`, 'success');
  };

  const isSaved = savedProjects.some((s) => s.projectId === project.id);

  const handleShareLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast('Project link copied to clipboard', 'info');
  };

  const handleBookmark = () => {
    if (!isAuthenticated) {
      showToast('Sign in with Google to save projects', 'info');
      navigate('/login');
      return;
    }
    toggleSaveProject(project);
  };

  return (
    <PublicLayout activeNav="projects">
      <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-page-margin py-10 flex flex-col gap-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-body text-body-sm text-outline">
          <Link to="/projects" className="hover:text-on-surface">
            Projects
          </Link>
          <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
            chevron_right
          </span>
          <Link
            to={`/projects?category=${encodeURIComponent(project.categorySlug)}`}
            className="hover:text-on-surface"
          >
            {project.categoryName}
          </Link>
          <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
            chevron_right
          </span>
          <span className="text-on-surface">{project.title}</span>
        </nav>

        {/* A. Project Header */}
        <section className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-8 border-b border-outline-variant">
          <div className="flex flex-col gap-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 font-mono text-mono-sm text-outline">
              <span className="text-primary">{project.categoryName}</span>
              <span aria-hidden="true">·</span>
              <span>{project.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span>{project.projectType}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Published {project.publishedDate}</span>
            </div>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface text-balance">
              {project.title}
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              {project.shortDescription}
            </p>
            <p className="font-mono text-mono-sm text-on-surface-variant pt-1">
              {project.technologies.join(' · ')}
            </p>
            {parentPlaylist && (
              <div className="pt-1">
                <Link
                  to={`/playlists/${parentPlaylist.slug}`}
                  className="inline-flex items-center gap-1.5 font-label text-label-md text-secondary hover:underline"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    playlist_play
                  </span>
                  <span>Part of playlist: {parentPlaylist.title}</span>
                </Link>
              </div>
            )}
          </div>

          <div className="flex flex-wrap lg:flex-col gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-inverse-primary transition-colors duration-state-change cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span>Download Source Code</span>
            </button>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={handleBookmark}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border font-label text-label-md transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                  isSaved
                    ? 'bg-surface-container-high border-primary text-primary'
                    : 'bg-surface-container border-outline-variant text-on-surface hover:border-outline'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {isSaved ? 'bookmark_added' : 'bookmark_border'}
                </span>
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
              <button
                type="button"
                onClick={handleShareLink}
                aria-label="Copy project link"
                title="Copy project link"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-outline font-label text-label-md transition-colors duration-state-change cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  share
                </span>
                <span>Share</span>
              </button>
            </div>
            {(project.githubUrl || project.liveDemoUrl) && (
              <div className="flex gap-2.5">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline transition-colors duration-state-change whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      code
                    </span>
                    <span>GitHub Repo</span>
                  </a>
                )}
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline transition-colors duration-state-change whitespace-nowrap"
                  >
                    <span
                      className="material-symbols-outlined text-secondary text-title-md"
                      aria-hidden="true"
                    >
                      open_in_new
                    </span>
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </section>

        {/* B. Project Preview Gallery + C. YouTube Demo */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="relative rounded-md overflow-hidden border border-outline-variant bg-surface-container-lowest">
              <SafeImage
                src={activeImage}
                alt={`${project.title} main preview`}
                className="w-full aspect-video object-cover"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {gallery.slice(0, 3).map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`rounded overflow-hidden cursor-pointer ${
                    activeImage === imgUrl
                      ? 'border-2 border-primary'
                      : 'border border-outline-variant hover:border-outline'
                  }`}
                >
                  <SafeImage
                    src={imgUrl}
                    alt={`${project.title} screenshot ${idx + 1}`}
                    className="w-full aspect-video object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* C. YouTube Demonstration */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <div className="rounded-md bg-surface-container border border-outline-variant overflow-hidden flex flex-col h-full justify-between">
              <div>
                <div className="relative aspect-video bg-surface-container-lowest">
                  <SafeImage
                    src={project.galleryImages[1] || project.thumbnailUrl}
                    alt="YouTube walkthrough video"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => setVideoModalOpen(true)}
                      aria-label="Play YouTube demonstration"
                      className="w-14 h-14 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center hover:bg-inverse-primary transition-colors duration-state-change cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                        play_arrow
                      </span>
                    </button>
                  </div>
                </div>
                <div className="p-5 flex flex-col gap-2">
                  <span className="font-label text-label-sm text-primary">YouTube Walkthrough</span>
                  <h2 className="font-title text-title-lg text-on-surface">
                    Full Architecture &amp; Build Guide
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {project.youtubeSummary}
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5 flex items-center justify-between gap-3">
                <a
                  href={project.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-label text-label-md text-secondary hover:underline"
                >
                  <span>Watch on YouTube</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    open_in_new
                  </span>
                </a>
                <span className="font-mono text-mono-sm text-outline tabular-nums">
                  {project.youtubeDuration}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* D. Description & E. Features & F. Tech Stack */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 flex flex-col gap-8">
            {/* D. Description */}
            <div className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-md text-on-surface">Project Overview</h2>
              {project.detailedDescription.split('\n\n').map((para, idx) => (
                <p key={idx} className="font-body text-body-lg text-on-surface-variant max-w-prose">
                  {para}
                </p>
              ))}
            </div>

            {/* E. Features */}
            {project.features.length > 0 && (
              <div className="flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-on-surface">Key Features</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.features.map((feat, idx) => (
                    <div
                      key={feat.title}
                      className="p-4 rounded-md bg-surface-container border border-outline-variant flex gap-3"
                    >
                      <span
                        className={`material-symbols-outlined shrink-0 ${
                          idx % 2 === 0 ? 'text-primary' : 'text-secondary'
                        }`}
                        aria-hidden="true"
                      >
                        {feat.icon}
                      </span>
                      <div>
                        <h3 className="font-title text-title-md text-on-surface">{feat.title}</h3>
                        <p className="font-body text-body-sm text-on-surface-variant mt-1">
                          {feat.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* G. Installation Instructions */}
            <div className="flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-on-surface">
                Installation Instructions
              </h2>
              <div className="p-4 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
                <h3 className="font-title text-title-md text-on-surface">Requirements</h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  {project.requirements}
                </p>
              </div>

              {project.installSteps.map((step, idx) => (
                <div
                  key={step.label}
                  className="rounded-md bg-surface-container-lowest border border-outline-variant overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-outline">{step.label}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(step.code, idx)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container border border-outline-variant font-label text-label-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        {copiedIdx === idx ? 'check' : 'content_copy'}
                      </span>
                      <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="p-4 font-mono text-mono-md text-on-surface overflow-x-auto">
                    <code>{step.code}</code>
                  </pre>
                </div>
              ))}
            </div>
          </div>

          {/* Right Sidebar: H. Source Code Download, F. Tech Stack, I. License */}
          <aside className="lg:col-span-5 flex flex-col gap-6">
            {/* H. Source Code Download Section */}
            <div
              id="download-source"
              className="p-6 rounded-lg bg-surface-container border border-primary flex flex-col gap-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-label text-label-sm text-primary">
                    Complete Source Archive
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface mt-1">
                    Download Source Code
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-surface-container-high font-mono text-mono-sm text-on-surface">
                  {project.version}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 rounded bg-surface-container-low border border-outline-variant">
                <div>
                  <p className="font-body text-body-sm text-outline">Archive Size</p>
                  <p className="font-mono text-mono-md text-on-surface tabular-nums">
                    {project.archiveSize} (.zip)
                  </p>
                </div>
                <div>
                  <p className="font-body text-body-sm text-outline">Downloads</p>
                  <p className="font-mono text-mono-md text-on-surface tabular-nums">
                    {project.downloads.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="font-body text-body-sm text-outline">Last Updated</p>
                  <p className="font-mono text-mono-md text-on-surface tabular-nums">
                    {project.publishedDate}
                  </p>
                </div>
                <div>
                  <p className="font-body text-body-sm text-outline">License</p>
                  <p className="font-mono text-mono-md text-on-surface">{project.license}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadZip}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-inverse-primary transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  folder_zip
                </span>
                <span className="truncate">Download {project.zipFileName}</span>
              </button>

              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  code
                </span>
                <span>Browse on GitHub</span>
              </a>
            </div>

            {/* F. Technology Stack */}
            <div className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-on-surface">Technology Stack</h2>
              <div className="grid grid-cols-2 gap-3">
                {project.technologies.slice(0, 4).map((tech) => {
                  const meta = TECH_ICON_MAP[tech] || { icon: 'code', color: 'text-primary' };
                  return (
                    <div
                      key={tech}
                      className="p-3 rounded bg-surface-container-low border border-outline-variant flex items-center gap-2.5"
                    >
                      <span className={`material-symbols-outlined ${meta.color}`} aria-hidden="true">
                        {meta.icon}
                      </span>
                      <span className="font-label text-label-md text-on-surface truncate">
                        {tech}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* I. License & Usage */}
            <div className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
              <h2 className="font-headline text-headline-sm text-on-surface">
                License &amp; Usage
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Released under the {project.license} License. You may modify, self-host, and use
                this project in personal or commercial products with attribution.
              </p>
            </div>
          </aside>
        </section>

        {/* J. Related Projects */}
        {relatedProjects.length > 0 && (
          <section className="pt-8 border-t border-outline-variant">
            <h2 className="font-headline text-headline-md text-on-surface mb-6">Related Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProjects.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/projects/${rel.slug}`}
                  className="rounded-md bg-surface-container border border-outline-variant overflow-hidden hover:border-outline transition-colors duration-state-change"
                >
                  <SafeImage
                    src={rel.thumbnailUrl}
                    alt={rel.title}
                    className="w-full aspect-video object-cover"
                  />
                  <div className="p-4">
                    <h3 className="font-title text-title-md text-on-surface">{rel.title}</h3>
                    <p className="font-mono text-mono-sm text-outline mt-1">
                      {rel.technologies.slice(0, 2).join(' • ')}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Walkthrough Modal */}
      {videoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setVideoModalOpen(false)}
        >
          <div
            className="w-full max-w-3xl rounded-lg bg-surface-container border border-outline-variant overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-outline-variant flex items-center justify-between gap-3">
              <div>
                <p className="font-label text-label-sm text-primary">YouTube Episode Preview</p>
                <h3 className="font-title text-title-md text-on-surface">{project.youtubeTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                aria-label="Close video preview"
                className="p-1.5 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="relative aspect-video bg-surface-container-lowest">
              <SafeImage
                src={project.galleryImages[1] || project.thumbnailUrl}
                alt={project.youtubeTitle}
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex flex-col justify-end p-6 gap-3">
                <p className="font-mono text-mono-sm text-primary">
                  Duration: {project.youtubeDuration} • {project.youtubeViews}
                </p>
                <p className="font-body text-body-md text-on-surface max-w-xl">
                  {project.youtubeSummary}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={project.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      open_in_new
                    </span>
                    <span>Open Full Episode on YouTube</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoModalOpen(false);
                      handleDownloadZip();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      download
                    </span>
                    <span>Download Source Archive</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
