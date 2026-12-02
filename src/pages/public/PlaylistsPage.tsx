import { PublicLayout } from '../../components/PublicLayout';
import { SafeImage } from '../../components/SafeImage';
import { Link } from '../../context/RouterContext';
import { useVault } from '../../context/VaultContext';

export function PlaylistsPage() {
  const { playlists, isAdmin } = useVault();

  return (
    <PublicLayout activeNav="playlists">
      <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-page-margin py-12 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-outline-variant">
          <div>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
              Project Playlists
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant mt-2 max-w-prose">
              Curated multi-episode collections grouped by stack and architecture pattern so you can
              follow a complete learning track.
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant font-mono text-mono-sm text-on-surface-variant tabular-nums self-start md:self-auto">
            {playlists.length} {playlists.length === 1 ? 'playlist' : 'playlists'}
          </span>
        </div>

        {/* Playlists Grid */}
        {playlists.length === 0 ? (
          <div className="rounded-lg bg-surface-container border border-outline-variant p-12 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-outline text-headline-lg" aria-hidden="true">
              playlist_play
            </span>
            <h2 className="font-headline text-headline-sm text-on-surface">
              No Playlists Yet
            </h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              There are no playlists published yet. Check back soon for curated multi-episode series.
            </p>
            {isAdmin && (
              <Link
                to="/admin/playlists"
                className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  playlist_add
                </span>
                <span>Create First Playlist</span>
              </Link>
            )}
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {playlists.map((playlist, idx) => (
              <article
                key={playlist.id}
                className="h-full flex flex-col justify-between rounded-md bg-surface-container border border-outline-variant overflow-hidden hover:border-outline transition-colors duration-state-change"
              >
                <div>
                  <SafeImage
                    src={playlist.coverUrl}
                    alt={playlist.title}
                    className="w-full aspect-video object-cover bg-surface-container-lowest"
                  />
                  <div className="p-5 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-label text-label-sm ${
                          idx % 2 === 0 ? 'text-primary' : 'text-secondary'
                        }`}
                      >
                        {playlist.badge}
                      </span>
                      <span className="font-mono text-mono-sm text-outline tabular-nums">
                        {playlist.projectIds.length} projects
                      </span>
                    </div>
                    <h2 className="font-title text-title-lg text-on-surface">{playlist.title}</h2>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {playlist.description}
                    </p>
                  </div>
                </div>
                <footer className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                  <span className="font-mono text-mono-sm text-outline">{playlist.stackLabel}</span>
                  <Link
                    to={`/playlists/${playlist.slug}`}
                    className="px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary transition-colors duration-state-change whitespace-nowrap"
                  >
                    Explore Playlist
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
