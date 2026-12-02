import { useEffect, useMemo, useState } from 'react';
import { PublicLayout } from '../../components/PublicLayout';
import { SafeImage } from '../../components/SafeImage';
import { Link, useRouter } from '../../context/RouterContext';
import { useVault } from '../../context/VaultContext';

type LayoutView = 'grid' | 'list';

export function ExploreProjectsPage() {
  const { projects, categories, catalogLoading, savedProjects, toggleSaveProject, isAdmin, settings } =
    useVault();
  const { searchParams, search } = useRouter();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [selectedTech, setSelectedTech] = useState(searchParams.get('tech') || 'all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [sortBy, setSortBy] = useState<'latest' | 'downloads' | 'featured' | 'oldest'>('latest');
  const [layoutView, setLayoutView] = useState<LayoutView>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  useEffect(() => {
    const qParam = searchParams.get('q');
    const catParam = searchParams.get('category');
    const techParam = searchParams.get('tech');
    if (qParam !== null) setQuery(qParam);
    if (catParam !== null) setSelectedCategory(catParam);
    if (techParam !== null) setSelectedTech(techParam);
    setCurrentPage(1);
  }, [search]);

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.status === 'Published'),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = publishedProjects.filter((p) => {
      if (q) {
        const matchText = `${p.title} ${p.shortDescription} ${p.categoryName} ${p.technologies.join(' ')}`.toLowerCase();
        if (!matchText.includes(q)) return false;
      }
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory && p.categoryName !== selectedCategory) {
        return false;
      }
      if (selectedTech !== 'all') {
        const normTech = selectedTech.toLowerCase();
        const hasTech = p.technologies.some((t) => {
          const lt = t.toLowerCase();
          if (normTech === 'ai / ml') {
            return lt.includes('python') || lt.includes('whisper') || p.categorySlug === 'ai-machine-learning';
          }
          return lt === normTech || lt.includes(normTech);
        });
        if (!hasTech) return false;
      }
      if (selectedType !== 'all' && p.projectType !== selectedType) return false;
      if (selectedDifficulty !== 'all' && p.difficulty !== selectedDifficulty) return false;
      return true;
    });

    if (sortBy === 'downloads') {
      return [...list].sort((a, b) => b.downloads - a.downloads);
    }
    if (sortBy === 'featured') {
      return [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || b.downloads - a.downloads);
    }
    if (sortBy === 'oldest') {
      return [...list].reverse();
    }
    return list;
  }, [publishedProjects, query, selectedCategory, selectedTech, selectedType, selectedDifficulty, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProjects = filteredProjects.slice((safePage - 1) * pageSize, safePage * pageSize);

  const hasActiveFilters =
    query.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedTech !== 'all' ||
    selectedType !== 'all' ||
    selectedDifficulty !== 'all';

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedTech('all');
    setSelectedType('all');
    setSelectedDifficulty('all');
    setSortBy('latest');
    setCurrentPage(1);
  };

  const effectiveView: 'loading' | 'empty' | 'results' =
    catalogLoading && projects.length === 0
      ? 'loading'
      : filteredProjects.length === 0
        ? 'empty'
        : 'results';

  return (
    <PublicLayout activeNav="projects" fullFooter>
      <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-page-margin py-12">
        {/* Top Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-outline-variant">
          <div>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
              Explore Projects
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant mt-2 max-w-prose">
              Browse every open-source build from the channel. Filter by stack, difficulty, or
              category and download the complete ZIP.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {publishedProjects.length} projects in catalog
            </span>
          </div>
        </div>

        {/* Search, Filters & Sort Bar */}
        <section aria-label="Filter and sort projects" className="py-6 flex flex-col gap-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Search */}
            <div className="lg:col-span-4 relative flex items-center">
              <span
                className="material-symbols-outlined absolute left-3.5 text-outline text-title-md pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search projects, tags, or frameworks..."
                className="w-full pl-10 pr-4 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            {/* Filters */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-5 gap-3">
              <select
                aria-label="Filter by category"
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by technology"
                value={selectedTech}
                onChange={(e) => {
                  setSelectedTech(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="all">All Technologies</option>
                <option value="React">React</option>
                <option value="Next.js">Next.js</option>
                <option value="TypeScript">TypeScript</option>
                <option value="JavaScript">JavaScript</option>
                <option value="Python">Python</option>
                <option value="Node.js">Node.js</option>
                <option value="PostgreSQL">PostgreSQL</option>
              </select>

              <select
                aria-label="Filter by project type"
                value={selectedType}
                onChange={(e) => {
                  setSelectedType(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="all">All Types</option>
                <option value="Web App">Web App</option>
                <option value="CLI Tool">CLI Tool</option>
                <option value="API Service">API Service</option>
                <option value="Starter Kit">Starter Kit</option>
              </select>

              <select
                aria-label="Filter by difficulty"
                value={selectedDifficulty}
                onChange={(e) => {
                  setSelectedDifficulty(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="all">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>

              <select
                aria-label="Sort projects"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="col-span-2 sm:col-span-1 px-3 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="latest">Sort: Latest</option>
                <option value="downloads">Most Downloaded</option>
                <option value="featured">Featured</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>
          </div>

          {/* Active Filters & Preview State Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label text-label-md text-outline">Active:</span>
              {!hasActiveFilters ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant font-label text-label-md text-on-surface">
                  <span>All {publishedProjects.length} Projects</span>
                </span>
              ) : (
                <>
                  {query.trim() && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high border border-primary font-label text-label-md text-on-surface cursor-pointer"
                    >
                      <span>Search: &ldquo;{query}&rdquo;</span>
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        close
                      </span>
                    </button>
                  )}
                  {selectedCategory !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('all')}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high border border-primary font-label text-label-md text-on-surface cursor-pointer"
                    >
                      <span>
                        {categories.find((c) => c.slug === selectedCategory)?.name ||
                          selectedCategory}
                      </span>
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        close
                      </span>
                    </button>
                  )}
                  {selectedTech !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedTech('all')}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high border border-primary font-label text-label-md text-on-surface cursor-pointer"
                    >
                      <span>{selectedTech}</span>
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        close
                      </span>
                    </button>
                  )}
                  {selectedType !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedType('all')}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high border border-primary font-label text-label-md text-on-surface cursor-pointer"
                    >
                      <span>{selectedType}</span>
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        close
                      </span>
                    </button>
                  )}
                  {selectedDifficulty !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedDifficulty('all')}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high border border-primary font-label text-label-md text-on-surface cursor-pointer"
                    >
                      <span>{selectedDifficulty}</span>
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        close
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="font-label text-label-md text-primary hover:underline cursor-pointer ml-1"
                  >
                    Clear all
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 p-1 rounded bg-surface-container border border-outline-variant" role="group" aria-label="Layout view">
              <button
                type="button"
                onClick={() => setLayoutView('grid')}
                aria-pressed={layoutView === 'grid'}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded font-label text-label-md cursor-pointer transition-colors ${
                  layoutView === 'grid'
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  grid_view
                </span>
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setLayoutView('list')}
                aria-pressed={layoutView === 'list'}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded font-label text-label-md cursor-pointer transition-colors ${
                  layoutView === 'list'
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  view_list
                </span>
                <span>List</span>
              </button>
            </div>
          </div>
        </section>

        {/* Results Grid or List */}
        {effectiveView === 'results' && layoutView === 'grid' && (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {paginatedProjects.map((project) => {
              const isSaved = savedProjects.some((s) => s.projectId === project.id);
              return (
                <article
                  key={project.id}
                  className="group h-full flex flex-col justify-between rounded-md bg-surface-container border border-outline-variant overflow-hidden hover:border-outline transition-colors duration-state-change"
                >
                  <div>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="block aspect-video w-full bg-surface-container-lowest overflow-hidden"
                    >
                      <SafeImage
                        src={project.thumbnailUrl}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                    </Link>
                    <div className="p-5 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-label text-label-sm ${
                            project.categorySlug === 'ai-machine-learning'
                              ? 'text-primary'
                              : 'text-secondary'
                          }`}
                        >
                          {project.categoryName} · {project.difficulty}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSaveProject(project)}
                          aria-label={isSaved ? `Remove ${project.title} from saved` : `Save ${project.title}`}
                          className={`p-1 rounded border cursor-pointer transition-colors ${
                            isSaved
                              ? 'bg-surface-container-lowest border-primary text-primary'
                              : 'bg-surface-container-lowest border-outline-variant text-outline hover:text-on-surface'
                          }`}
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            {isSaved ? 'bookmark_added' : 'bookmark_border'}
                          </span>
                        </button>
                      </div>
                      <Link
                        to={`/projects/${project.slug}`}
                        className="font-title text-title-lg text-on-surface hover:text-primary transition-colors"
                      >
                        {project.title}
                      </Link>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {project.shortDescription}
                      </p>
                      <p className="font-mono text-mono-sm text-outline pt-1">
                        {project.technologies.slice(0, 3).join(' · ')}
                      </p>
                    </div>
                  </div>
                  <footer className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                    <span className="font-mono text-mono-sm text-outline tabular-nums">
                      {project.publishedDate}
                    </span>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary transition-colors duration-state-change whitespace-nowrap"
                    >
                      View Details
                    </Link>
                  </footer>
                </article>
              );
            })}
          </section>
        )}

        {effectiveView === 'results' && layoutView === 'list' && (
          <section className="flex flex-col gap-3">
            {paginatedProjects.map((project) => {
              const isSaved = savedProjects.some((s) => s.projectId === project.id);
              return (
                <article
                  key={project.id}
                  className="rounded-md bg-surface-container border border-outline-variant p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-outline transition-colors duration-state-change"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    <Link to={`/projects/${project.slug}`} className="shrink-0">
                      <SafeImage
                        src={project.thumbnailUrl}
                        alt={project.title}
                        className="w-28 aspect-video rounded object-cover border border-outline-variant bg-surface-container-lowest"
                      />
                    </Link>
                    <div className="min-w-0 flex flex-col gap-1">
                      <span className="font-mono text-mono-sm text-outline">
                        {project.categoryName} · {project.difficulty} · {project.projectType}
                      </span>
                      <Link
                        to={`/projects/${project.slug}`}
                        className="font-title text-title-lg text-on-surface hover:text-primary truncate"
                      >
                        {project.title}
                      </Link>
                      <p className="font-body text-body-md text-on-surface-variant line-clamp-2">
                        {project.shortDescription}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleSaveProject(project)}
                      aria-label={isSaved ? `Remove ${project.title} from saved` : `Save ${project.title}`}
                      className={`p-2 rounded border cursor-pointer transition-colors ${
                        isSaved
                          ? 'bg-surface-container-high border-primary text-primary'
                          : 'bg-surface-container-lowest border-outline-variant text-outline hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {isSaved ? 'bookmark_added' : 'bookmark_border'}
                      </span>
                    </button>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary transition-colors duration-state-change whitespace-nowrap"
                    >
                      View Details
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Empty State */}
        {effectiveView === 'empty' && (
          <section className="rounded-lg bg-surface-container border border-outline-variant p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center mx-auto mb-4 text-outline">
              <span className="material-symbols-outlined" aria-hidden="true">
                {publishedProjects.length === 0 ? 'folder_code' : 'search_off'}
              </span>
            </div>
            <h2 className="font-headline text-headline-md text-on-surface mb-2">
              {publishedProjects.length === 0
                ? 'No projects published yet'
                : 'No matching projects found'}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-md mx-auto mb-6">
              {publishedProjects.length === 0
                ? 'This fresh library is ready for upcoming @codencraft-dev episode builds. Check back soon or explore the channel.'
                : 'Try clearing one of your technology or difficulty filters, or search with a broader keyword like “React” or “Python”.'}
            </p>
            {publishedProjects.length === 0 ? (
              <div className="flex flex-wrap items-center justify-center gap-3">
                {isAdmin && (
                  <Link
                    to="/admin/projects/new"
                    className="px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-inverse-primary"
                  >
                    Publish First Project
                  </Link>
                )}
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-outline"
                >
                  Visit @codencraft-dev
                </a>
              </div>
            ) : (
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-inverse-primary cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </section>
        )}

        {/* Loading Skeleton State */}
        {effectiveView === 'loading' && (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                  <div className="h-4 w-3/4 rounded bg-surface-container-high" />
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Pagination */}
        <nav
          aria-label="Pagination"
          className="pt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-outline-variant mt-12"
        >
          <p className="font-body text-body-sm text-outline tabular-nums">
            Showing {filteredProjects.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, filteredProjects.length)} of {filteredProjects.length}{' '}
            projects
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-outline font-label text-label-md disabled:cursor-not-allowed enabled:text-on-surface enabled:hover:border-outline cursor-pointer"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                aria-current={page === safePage ? 'page' : undefined}
                className={
                  page === safePage
                    ? 'w-9 h-9 rounded bg-primary-container text-on-primary-container font-mono text-mono-sm cursor-pointer'
                    : 'w-9 h-9 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface font-mono text-mono-sm cursor-pointer'
                }
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-2 rounded bg-surface-container border border-outline-variant text-on-surface hover:border-outline font-label text-label-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
            </button>
          </div>
        </nav>
      </div>
    </PublicLayout>
  );
}
