import { useMemo, useState } from 'react';
import { PublicLayout } from '../../components/PublicLayout';
import { SafeImage } from '../../components/SafeImage';
import { Link } from '../../context/RouterContext';
import { useVault } from '../../context/VaultContext';

interface PlaylistDetailPageProps {
  slug?: string;
}

const DIFFICULTY_RANK: Record<string, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

export function PlaylistDetailPage({ slug }: PlaylistDetailPageProps) {
  const { playlists, projects, catalogLoading, showToast } = useVault();
  const [sortBy, setSortBy] = useState<'order' | 'latest' | 'downloads' | 'beginner'>('order');

  const playlist = slug ? playlists.find((pl) => pl.slug === slug) : playlists[0];

  const playlistProjects = useMemo(() => {
    if (!playlist) return [];
    const items = playlist.projectIds
      .map((id, index) => {
        const proj = projects.find((p) => p.id === id);
        return proj ? { proj, episodeNum: index + 1 } : null;
      })
      .filter((entry): entry is { proj: NonNullable<typeof entry>['proj']; episodeNum: number } =>
        Boolean(entry)
      );

    if (sortBy === 'downloads') {
      return [...items].sort((a, b) => b.proj.downloads - a.proj.downloads);
    }
    if (sortBy === 'beginner') {
      return [...items].sort(
        (a, b) =>
          (DIFFICULTY_RANK[a.proj.difficulty] || 2) -
          (DIFFICULTY_RANK[b.proj.difficulty] || 2)
      );
    }
    if (sortBy === 'latest') {
      return [...items].reverse();
    }
    return items;
  }, [playlist, projects, sortBy]);

  if (catalogLoading && !playlist) {
    return (
      <PublicLayout activeNav="playlists">
        <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-page-margin py-10 flex flex-col gap-8 animate-pulse">
          <div className="h-4 w-40 rounded bg-surface-container-high" />
          <div className="h-64 rounded-lg bg-surface-container" />
        </div>
      </PublicLayout>
    );
  }

  if (!playlist) {
    return (
      <PublicLayout activeNav="playlists">
        <div className="max-w-3xl w-full mx-auto px-gutter-md lg:px-page-margin py-20 text-center flex flex-col items-center gap-4">
          <span className="material-symbols-outlined text-outline text-headline-lg" aria-hidden="true">
            playlist_play
          </span>
          <h1 className="font-headline text-headline-md text-on-surface">Playlist Not Found</h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            This playlist doesn&apos;t exist or hasn&apos;t been created yet.
          </p>
          <Link
            to="/playlists"
            className="px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary"
          >
            View All Playlists
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const firstProjectSlug = playlistProjects[0]?.proj.slug;
  const stackTags = playlist.stackLabel.split('•').map((s) => s.trim()).filter(Boolean);

  return (
    <PublicLayout activeNav="playlists">
      <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-page-margin py-10 flex flex-col gap-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-body text-body-sm text-outline">
          <Link to="/playlists" className="hover:text-on-surface">
            Playlists
          </Link>
          <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
            chevron_right
          </span>
          <span className="text-on-surface">{playlist.title}</span>
        </nav>

        {/* Playlist Hero Banner */}
        <section className="rounded-lg bg-surface-container border border-outline-variant overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 bg-surface-container-lowest">
            <SafeImage
              src={playlist.coverUrl}
              alt={`${playlist.title} cover`}
              className="w-full h-full aspect-video lg:aspect-auto object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant font-label text-label-md text-primary">
                  Curated Track
                </span>
                <span className="font-mono text-mono-sm text-outline tabular-nums">
                  {playlistProjects.length} projects • {playlist.updatedLabel}
                </span>
              </div>
              <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
                {playlist.title}
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
                {playlist.description}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-outline-variant">
              <div className="flex flex-wrap gap-2">
                {stackTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full bg-surface-container-high border border-outline-variant font-label text-label-md text-on-surface-variant"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(window.location.href).catch(() => {});
                    }
                    showToast('Playlist link copied', 'info');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    share
                  </span>
                  <span>Share</span>
                </button>
                <Link
                  to={firstProjectSlug ? `/projects/${firstProjectSlug}` : '/projects'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-inverse-primary transition-colors duration-state-change whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    play_arrow
                  </span>
                  <span>{firstProjectSlug ? 'Start First Project' : 'Browse Projects'}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Toolbar & Sort */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-headline text-headline-md text-on-surface">
            Projects in this Playlist
          </h2>
          <div className="flex items-center gap-3">
            <label htmlFor="playlist-sort" className="font-label text-label-md text-outline">
              Sort by
            </label>
            <select
              id="playlist-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3.5 py-2 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md"
            >
              <option value="order">Recommended Order</option>
              <option value="latest">Latest Published</option>
              <option value="downloads">Most Downloaded</option>
              <option value="beginner">Difficulty: Beginner First</option>
            </select>
          </div>
        </div>

        {/* Playlist Projects Grid */}
        {playlistProjects.length === 0 ? (
          <div className="p-10 rounded-md bg-surface-container border border-outline-variant text-center">
            <p className="font-body text-body-md text-on-surface-variant">
              No projects assigned to this playlist yet.
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {playlistProjects.map(({ proj, episodeNum }) => (
              <article
                key={proj.id}
                className="h-full flex flex-col justify-between rounded-md bg-surface-container border border-outline-variant overflow-hidden hover:border-outline transition-colors duration-state-change"
              >
                <div>
                  <SafeImage
                    src={proj.thumbnailUrl}
                    alt={proj.title}
                    className="w-full aspect-video object-cover bg-surface-container-lowest"
                  />
                  <div className="p-5 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-mono-sm text-primary tabular-nums">
                        Episode {String(episodeNum).padStart(2, '0')}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-surface-container-high font-label text-label-sm text-on-surface-variant">
                        {proj.difficulty}
                      </span>
                    </div>
                    <h3 className="font-title text-title-lg text-on-surface">{proj.title}</h3>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {proj.shortDescription}
                    </p>
                  </div>
                </div>
                <footer className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                  <span className="font-mono text-mono-sm text-outline truncate">
                    {proj.technologies.slice(0, 2).join(' • ')}
                  </span>
                  <Link
                    to={`/projects/${proj.slug}`}
                    className="px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary whitespace-nowrap shrink-0"
                  >
                    View Details
                  </Link>
                </footer>
              </article>
            ))}
          </section>
        )}
      </div>
    </PublicLayout>
  );
}
