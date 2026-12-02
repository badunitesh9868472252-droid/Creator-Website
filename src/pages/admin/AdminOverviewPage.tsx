import { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { Link } from '../../context/RouterContext';
import { useVault } from '../../context/VaultContext';
import { MONTHLY_DOWNLOADS } from '../../data/initialData';

export function AdminOverviewPage() {
  const { projects, playlists, categories, allUsers, activities } = useVault();
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const publishedCount = projects.filter((p) => p.status === 'Published').length;
  const draftCount = projects.filter((p) => p.status === 'Draft').length;
  const totalDownloads = projects.reduce((acc, p) => acc + p.downloads, 0);

  const chartData = MONTHLY_DOWNLOADS.map((item, idx) => {
    const val = idx === MONTHLY_DOWNLOADS.length - 1 ? totalDownloads : item.value;
    return { ...item, value: val };
  });
  const peakDownloads = Math.max(...chartData.map((m) => m.value), 0);

  const topProjects = [...projects]
    .filter((p) => p.status === 'Published')
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, 5);

  return (
    <AdminLayout
      title="Dashboard Overview"
      activeSection="overview"
      headerActions={
        <Link
          to="/admin/projects/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary transition-colors duration-state-change whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>New Project</span>
        </Link>
      }
    >
      <main className="flex-1 p-gutter-md lg:p-8 flex flex-col gap-6 max-w-6xl w-full">
        {/* 6 Summary KPI Cards */}
        <section
          aria-label="Platform metrics"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <article className="p-5 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-variant">Total Projects</span>
              <span className="material-symbols-outlined text-primary" aria-hidden="true">
                folder_code
              </span>
            </div>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {projects.length}
            </p>
            <p className="font-body text-body-sm text-outline">
              {projects.length === 0 ? 'Ready for your first build' : 'Active in studio catalog'}
            </p>
          </article>

          <article className="p-5 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-variant">
                Published Projects
              </span>
              <span className="material-symbols-outlined text-success" aria-hidden="true">
                check_circle
              </span>
            </div>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {publishedCount}
            </p>
            <p className="font-body text-body-sm text-outline">Live on public library</p>
          </article>

          <article className="p-5 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-variant">Draft Projects</span>
              <span className="material-symbols-outlined text-warning" aria-hidden="true">
                edit_note
              </span>
            </div>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {draftCount}
            </p>
            <p className="font-body text-body-sm text-outline">Pending video release</p>
          </article>

          <article className="p-5 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-variant">
                Total Playlists
              </span>
              <span className="material-symbols-outlined text-secondary" aria-hidden="true">
                playlist_play
              </span>
            </div>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {playlists.length}
            </p>
            <p className="font-body text-body-sm text-outline">Curated topic tracks</p>
          </article>

          <article className="p-5 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-variant">
                Total Downloads
              </span>
              <span className="material-symbols-outlined text-primary" aria-hidden="true">
                download
              </span>
            </div>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {totalDownloads.toLocaleString()}
            </p>
            <p className="font-body text-body-sm text-outline">Across all published ZIPs</p>
          </article>

          <article className="p-5 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-variant">
                Categories &amp; Users
              </span>
              <span className="material-symbols-outlined text-secondary" aria-hidden="true">
                group
              </span>
            </div>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {categories.length} / {allUsers.length}
            </p>
            <p className="font-body text-body-sm text-outline">Categories · Registered accounts</p>
          </article>
        </section>

        {/* Quick Actions */}
        <section aria-label="Quick Studio Actions" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link
            to="/admin/projects/new"
            className="p-3.5 rounded-md bg-surface-container border border-outline-variant hover:border-primary flex items-center gap-3 transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-primary" aria-hidden="true">
              add_box
            </span>
            <span className="font-label text-label-md text-on-surface whitespace-nowrap">
              Add Project
            </span>
          </Link>
          <Link
            to="/admin/playlists"
            className="p-3.5 rounded-md bg-surface-container border border-outline-variant hover:border-primary flex items-center gap-3 transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-secondary" aria-hidden="true">
              playlist_add
            </span>
            <span className="font-label text-label-md text-on-surface whitespace-nowrap">
              Manage Playlists
            </span>
          </Link>
          <Link
            to="/admin/categories"
            className="p-3.5 rounded-md bg-surface-container border border-outline-variant hover:border-primary flex items-center gap-3 transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-success" aria-hidden="true">
              category
            </span>
            <span className="font-label text-label-md text-on-surface whitespace-nowrap">
              Categories
            </span>
          </Link>
          <Link
            to="/admin/settings"
            className="p-3.5 rounded-md bg-surface-container border border-outline-variant hover:border-primary flex items-center gap-3 transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-on-surface-variant" aria-hidden="true">
              settings
            </span>
            <span className="font-label text-label-md text-on-surface whitespace-nowrap">
              Site Settings
            </span>
          </Link>
        </section>

        {/* Download Analytics Chart + Recent Activity */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Download Analytics
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  ZIP archive downloads over the last 7 months
                </p>
              </div>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {hoveredMonth
                  ? `${hoveredMonth}: ${(chartData.find((m) => m.month === hoveredMonth)?.value ?? 0).toLocaleString()}`
                  : `Peak: ${peakDownloads.toLocaleString()}`}
              </span>
            </div>

            <div className="h-48 grid grid-cols-7 gap-3 items-end pt-4 border-b border-outline-variant pb-2">
              {chartData.map((item) => {
                const pct =
                  peakDownloads > 0
                    ? Math.max(8, Math.round((item.value / peakDownloads) * 100))
                    : 6;
                return (
                  <div
                    key={item.month}
                    onMouseEnter={() => setHoveredMonth(item.month)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    className="flex flex-col items-center gap-2 h-full justify-end group cursor-pointer"
                  >
                    <div
                      style={{ height: `${Math.round((pct / 100) * 145)}px` }}
                      className={`w-full max-w-10 rounded-t transition-opacity duration-150 group-hover:opacity-85 ${item.barClass}`}
                      title={`${item.month}: ${item.value.toLocaleString()} downloads`}
                    />
                    <span
                      className={`font-mono text-mono-sm ${
                        item.month === 'Dec' || hoveredMonth === item.month
                          ? 'text-on-surface'
                          : 'text-outline'
                      }`}
                    >
                      {item.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-5 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm text-on-surface">Recent Activity</h2>
            {activities.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-8 gap-2">
                <span className="material-symbols-outlined text-outline text-headline-md" aria-hidden="true">
                  history
                </span>
                <p className="font-body text-body-md text-on-surface-variant">
                  No recent activity yet.
                </p>
                <p className="font-body text-body-sm text-outline">
                  Publish a project or upload a ZIP to see studio events here.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-3 divide-y divide-outline-variant">
                {activities.slice(0, 4).map((act, idx) => {
                  const iconColor =
                    act.iconTone === 'success'
                      ? 'text-success'
                      : act.iconTone === 'warning'
                        ? 'text-warning'
                        : 'text-primary';
                  return (
                    <li
                      key={act.id}
                      className={`${idx === 0 ? 'pt-1' : 'pt-3'} flex items-start gap-3`}
                    >
                      <span
                        className={`material-symbols-outlined ${iconColor} text-title-md mt-0.5`}
                        aria-hidden="true"
                      >
                        {act.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="font-body text-body-md text-on-surface">
                          {act.message}{' '}
                          {act.highlight && (
                            <span className="font-label text-label-md">{act.highlight}</span>
                          )}
                        </p>
                        <p className="font-mono text-mono-sm text-outline">{act.timestamp}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Most Downloaded Projects Table */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Most Downloaded Projects
            </h2>
            <Link to="/admin/projects" className="font-label text-label-md text-primary hover:underline">
              Manage all projects
            </Link>
          </div>
          <div className="w-full overflow-x-auto rounded-md border border-outline-variant bg-surface-container">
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
                  <th
                    scope="col"
                    className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right"
                  >
                    Downloads
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {topProjects.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center font-body text-body-md text-outline">
                      No published projects yet. Click &ldquo;New Project&rdquo; to publish your first build.
                    </td>
                  </tr>
                ) : (
                  topProjects.map((project) => (
                    <tr
                      key={project.id}
                      className="hover:bg-surface-container-high transition-colors duration-state-change"
                    >
                      <td className="px-4 py-3.5 font-label text-label-lg text-on-surface">
                        <Link to={`/admin/projects/${project.id}/edit`} className="hover:text-primary">
                          {project.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 font-body text-body-md text-on-surface-variant">
                        {project.categoryName}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">
                          {project.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-mono-md text-on-surface text-right tabular-nums">
                        {project.downloads.toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </AdminLayout>
  );
}
