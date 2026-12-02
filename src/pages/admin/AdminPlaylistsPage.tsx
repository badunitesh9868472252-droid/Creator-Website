import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { SafeImage } from '../../components/SafeImage';
import { Link } from '../../context/RouterContext';
import { formatTodayLabel, useVault } from '../../context/VaultContext';
import { IMAGES } from '../../data/initialData';
import { readAndCompressImage } from '../../utils/imageHelper';

function slugify(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function AdminPlaylistsPage() {
  const { playlists, projects, createPlaylist, updatePlaylist, deletePlaylist, showToast } =
    useVault();

  const [selectedId, setSelectedId] = useState(playlists[0]?.id || '');
  const selectedPlaylist = playlists.find((pl) => pl.id === selectedId) || playlists[0];

  const [editTitle, setEditTitle] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editBadge, setEditBadge] = useState('Series');
  const [editStackLabel, setEditStackLabel] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCover, setEditCover] = useState('');
  const [editProjectIds, setEditProjectIds] = useState<string[]>([]);
  const [addProjectOpen, setAddProjectOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  useEffect(() => {
    if (selectedPlaylist) {
      setEditTitle(selectedPlaylist.title);
      setEditSlug(selectedPlaylist.slug);
      setEditBadge(selectedPlaylist.badge || 'Series');
      setEditStackLabel(selectedPlaylist.stackLabel || '');
      setEditDescription(selectedPlaylist.description || '');
      setEditCover(selectedPlaylist.coverUrl || IMAGES.defaultCover);
      setEditProjectIds(selectedPlaylist.projectIds);
    }
  }, [selectedPlaylist?.id]);

  const handleSaveChanges = async () => {
    if (!selectedPlaylist) return;
    if (!editTitle.trim()) {
      showToast('Playlist title cannot be empty', 'error');
      return;
    }
    setSaving(true);
    try {
      const monthYear = new Date().toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      });
      await updatePlaylist({
        ...selectedPlaylist,
        title: editTitle.trim(),
        slug: slugify(editSlug || editTitle) || selectedPlaylist.slug,
        badge: editBadge.trim() || 'Series',
        stackLabel: editStackLabel.trim() || 'Full-Stack',
        description: editDescription.trim(),
        coverUrl: editCover.trim() || IMAGES.defaultCover,
        projectIds: editProjectIds,
        updatedLabel: `Updated ${monthYear}`,
      });
      showToast(`Saved playlist "${editTitle.trim()}"`, 'success');
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePlaylist = async () => {
    const num = playlists.length + 1;
    const monthYear = new Date().toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
    const created = await createPlaylist({
      slug: `playlist-${num}-${Date.now().toString().slice(-4)}`,
      title: `New Learning Track ${num}`,
      badge: 'Series',
      description: `Curated @codencraft-dev episodes and complete source code (${formatTodayLabel()}).`,
      stackLabel: 'TypeScript • React',
      coverUrl: IMAGES.defaultCover,
      updatedLabel: `Updated ${monthYear}`,
      projectIds: [],
    });
    setSelectedId(created.id);
    showToast(`Created "${created.title}" — customize its details on the right`, 'success');
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await readAndCompressImage(file);
      setEditCover(compressed);
      showToast('Cover image updated (click Save Changes to persist)', 'info');
    } catch {
      showToast('Failed to process cover image.', 'error');
    }
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= editProjectIds.length) return;
    const next = [...editProjectIds];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setEditProjectIds(next);
  };

  const availableProjectsToAdd = projects.filter((p) => !editProjectIds.includes(p.id));

  return (
    <AdminLayout
      title="Playlist Management"
      activeSection="playlists"
      headerActions={
        <button
          type="button"
          onClick={handleCreatePlaylist}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>Create Playlist</span>
        </button>
      }
    >
      <main className="flex-1 p-gutter-md lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-6xl w-full">
        {/* Left: Existing Playlists List */}
        <section className="lg:col-span-5 flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-on-surface">
            All Playlists ({playlists.length})
          </h2>
          {playlists.length === 0 ? (
            <div className="p-6 rounded-md bg-surface-container border border-outline-variant text-center flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-outline text-headline-md" aria-hidden="true">
                playlist_play
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                No playlists created yet.
              </p>
              <button
                type="button"
                onClick={handleCreatePlaylist}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                <span>Create First Playlist</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {playlists.map((pl) => {
                const isSelected = selectedPlaylist?.id === pl.id;
                return (
                  <div
                    key={pl.id}
                    onClick={() => setSelectedId(pl.id)}
                    className={`p-4 rounded-md border flex items-center justify-between gap-3 cursor-pointer transition-colors duration-state-change ${
                      isSelected
                        ? 'bg-surface-container-high border-primary'
                        : 'bg-surface-container border-outline-variant hover:border-outline'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <SafeImage
                        src={pl.coverUrl}
                        alt={pl.title}
                        className="w-16 h-10 rounded object-cover border border-outline-variant shrink-0 bg-surface-container-lowest"
                      />
                      <div className="min-w-0">
                        <p className="font-label text-label-lg text-on-surface truncate">
                          {pl.title}
                        </p>
                        <p className="font-mono text-mono-sm text-outline tabular-nums truncate">
                          {pl.projectIds.length} projects · {pl.badge}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(pl.id);
                        }}
                        aria-label={`Edit ${pl.title}`}
                        className="p-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          edit
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePlaylist(pl.id);
                        }}
                        aria-label={`Delete ${pl.title}`}
                        className="p-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-error cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Edit Selected Playlist & Reorder Projects */}
        {selectedPlaylist && (
          <section className="lg:col-span-7 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-6 self-start">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant">
              <div className="min-w-0">
                <h2 className="font-headline text-headline-sm text-on-surface truncate">
                  Edit: {selectedPlaylist.title}
                </h2>
                <p className="font-mono text-mono-sm text-outline">/{selectedPlaylist.slug}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={`/playlists/${selectedPlaylist.slug}`}
                  className="px-3 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-md whitespace-nowrap"
                >
                  Preview
                </Link>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveChanges}
                  className="px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Playlist Title</span>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">URL Slug</span>
                <input
                  type="text"
                  value={editSlug}
                  onChange={(e) => setEditSlug(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Badge / Label</span>
                <input
                  type="text"
                  value={editBadge}
                  onChange={(e) => setEditBadge(e.target.value)}
                  placeholder="e.g. Series, Full-Stack Track"
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Tech Stack Summary</span>
                <input
                  type="text"
                  value={editStackLabel}
                  onChange={(e) => setEditStackLabel(e.target.value)}
                  placeholder="React • TypeScript • Firebase"
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-mono-md"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Description</span>
              <textarea
                rows={3}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Describe what viewers will build in this learning track..."
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
              />
            </label>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <SafeImage
                src={editCover}
                alt={editTitle || 'Cover preview'}
                className="w-36 aspect-video rounded object-cover border border-outline-variant bg-surface-container-lowest shrink-0"
              />
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-surface-container-lowest border border-dashed border-outline-variant text-on-surface hover:border-primary font-label text-label-md cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    className="sr-only"
                  />
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    upload
                  </span>
                  <span>Upload Cover</span>
                </label>
                <button
                  type="button"
                  onClick={() => setEditCover(IMAGES.defaultCover)}
                  className="px-3.5 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-md cursor-pointer"
                >
                  Use Default Banner
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-title text-title-md text-on-surface">
                  Assigned Projects (Drag to Reorder)
                </h3>
                <button
                  type="button"
                  onClick={() => setAddProjectOpen((v) => !v)}
                  className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add
                  </span>
                  <span>Add Project</span>
                </button>
              </div>

              {addProjectOpen && (
                <div className="p-3 rounded bg-surface-container-lowest border border-outline-variant flex flex-wrap items-center gap-2">
                  {availableProjectsToAdd.length === 0 ? (
                    <span className="font-body text-body-sm text-outline">
                      {projects.length === 0
                        ? 'Publish or draft a project first to add it here.'
                        : 'All projects are already in this playlist.'}
                    </span>
                  ) : (
                    availableProjectsToAdd.map((proj) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => {
                          setEditProjectIds((prev) => [...prev, proj.id]);
                          setAddProjectOpen(false);
                        }}
                        className="px-3 py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface font-label text-label-sm hover:border-primary cursor-pointer"
                      >
                        + {proj.title}
                      </button>
                    ))
                  )}
                </div>
              )}

              <div className="flex flex-col gap-2">
                {editProjectIds.length === 0 ? (
                  <p className="font-body text-body-sm text-outline py-4 text-center border border-dashed border-outline-variant rounded">
                    No projects assigned yet. Click &ldquo;Add Project&rdquo; above.
                  </p>
                ) : (
                  editProjectIds.map((pid, idx) => {
                    const proj = projects.find((p) => p.id === pid);
                    if (!proj) return null;
                    return (
                      <div
                        key={pid}
                        draggable
                        onDragStart={() => setDragIdx(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragIdx !== null && dragIdx !== idx) {
                            moveItem(dragIdx, idx);
                          }
                          setDragIdx(null);
                        }}
                        className="p-3 rounded bg-surface-container-low border border-outline-variant flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="material-symbols-outlined text-outline cursor-grab"
                            aria-hidden="true"
                          >
                            drag_indicator
                          </span>
                          <span className="font-mono text-mono-sm text-outline tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-label text-label-lg text-on-surface truncate">
                            {proj.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveItem(idx, idx - 1)}
                            aria-label="Move up"
                            className="p-1 text-outline hover:text-on-surface disabled:opacity-30 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              arrow_upward
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={idx === editProjectIds.length - 1}
                            onClick={() => moveItem(idx, idx + 1)}
                            aria-label="Move down"
                            className="p-1 text-outline hover:text-on-surface disabled:opacity-30 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              arrow_downward
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditProjectIds((prev) => prev.filter((id) => id !== pid))
                            }
                            aria-label="Remove from playlist"
                            className="p-1 text-outline hover:text-error cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              close
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </section>
        )}
      </main>
    </AdminLayout>
  );
}
