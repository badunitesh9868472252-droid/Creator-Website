import { useMemo, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { SafeImage } from '../../components/SafeImage';
import { Link } from '../../context/RouterContext';
import { useVault } from '../../context/VaultContext';

export function AdminProjectsPage() {
  const { projects, categories, toggleProjectStatus, deleteProject } = useVault();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Published' | 'Draft'>('all');
  const [sortBy, setSortBy] = useState<'latest' | 'downloads' | 'title'>('latest');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (q && !`${p.title} ${p.slug} ${p.categoryName}`.toLowerCase().includes(q)) {
        return false;
      }
      if (categoryFilter !== 'all' && p.categorySlug !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'all' && p.status !== statusFilter) {
        return false;
      }
      return true;
    });

    if (sortBy === 'downloads') {
      return [...list].sort((a, b) => b.downloads - a.downloads);
    }
    if (sortBy === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [projects, searchQuery, categoryFilter, statusFilter, sortBy]);

  const projectToDelete = confirmDeleteId
    ? projects.find((p) => p.id === confirmDeleteId)
    : null;

  return (
    <AdminLayout
      title="Project Management"
      activeSection="projects"
      headerActions={
        <Link
          to="/admin/projects/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary transition-colors duration-state-change whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>Add New Project</span>
        </Link>
      }
    >
      <main className="flex-1 p-gutter-md lg:p-8 flex flex-col gap-6 max-w-6xl w-full">
        {/* Filter Toolbar */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative flex items-center">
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
              placeholder="Search projects by title or slug..."
              className="w-full pl-10 pr-4 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              aria-label="Filter by publication status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="w-full px-3 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md"
            >
              <option value="all">All Statuses</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              aria-label="Sort projects"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full px-3 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md"
            >
              <option value="latest">Sort: Latest</option>
              <option value="downloads">Most Downloaded</option>
              <option value="title">Title A–Z</option>
            </select>
          </div>
        </section>

        {/* Project Management Table */}
        <section className="w-full overflow-x-auto rounded-md border border-outline-variant bg-surface-container">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                  Project
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                  Downloads
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-label-md text-on-surface-variant whitespace-nowrap"
                >
                  Published Date
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center font-body text-body-md text-outline">
                    No projects match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((project) => (
                  <tr
                    key={project.id}
                    className="hover:bg-surface-container-high transition-colors duration-state-change"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={project.thumbnailUrl}
                          alt={project.title}
                          className="w-16 h-9 rounded object-cover border border-outline-variant shrink-0"
                        />
                        <div>
                          <p className="font-label text-label-lg text-on-surface">{project.title}</p>
                          <p className="font-mono text-mono-sm text-outline">/{project.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-on-surface-variant">
                      {project.categoryName}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-label text-label-md ${
                          project.status === 'Published'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {project.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-mono-md text-on-surface tabular-nums">
                      {project.downloads.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-mono-sm text-outline tabular-nums whitespace-nowrap">
                      {project.publishedDate}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/admin/projects/${project.id}/edit`}
                          aria-label={`Edit ${project.title}`}
                          title="Edit project"
                          className="p-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            edit
                          </span>
                        </Link>
                        <Link
                          to={`/projects/${project.slug}`}
                          aria-label={`Preview ${project.title}`}
                          title="Preview public page"
                          className="p-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            visibility
                          </span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleProjectStatus(project.id)}
                          aria-label={
                            project.status === 'Published'
                              ? `Unpublish ${project.title}`
                              : `Publish ${project.title}`
                          }
                          title={project.status === 'Published' ? 'Unpublish' : 'Publish'}
                          className={`p-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface-variant cursor-pointer ${
                            project.status === 'Published'
                              ? 'hover:text-warning'
                              : 'hover:text-success'
                          }`}
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            {project.status === 'Published' ? 'unpublished' : 'publish'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(project.id)}
                          aria-label={`Delete ${project.title}`}
                          title="Delete project"
                          className="p-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-error cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </main>

      {/* Delete Confirmation Modal */}
      {projectToDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setConfirmDeleteId(null)}
        >
          <div
            className="w-full max-w-md rounded-lg bg-surface-container border border-outline-variant p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-headline text-headline-sm text-on-surface">Delete Project</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Are you sure you want to delete{' '}
              <span className="font-label text-on-surface">{projectToDelete.title}</span>? This
              removes it from the public library and any playlists.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProject(projectToDelete.id);
                  setConfirmDeleteId(null);
                }}
                className="px-4 py-2 rounded bg-error-container text-on-error-container font-label text-label-md hover:opacity-90 cursor-pointer"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
