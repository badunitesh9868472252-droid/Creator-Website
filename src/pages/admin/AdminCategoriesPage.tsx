import React, { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useVault } from '../../context/VaultContext';
import type { Category } from '../../types';

export function AdminCategoriesPage() {
  const { categories, projects, saveCategory, deleteCategory, showToast } = useVault();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [icon, setIcon] = useState('cloud');
  const [description, setDescription] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setIcon('cloud');
    setDescription('');
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setIcon(cat.icon);
    setDescription(cat.description);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please enter a category name.', 'error');
      return;
    }
    const cleanSlug =
      slug.trim().replace(/^\/+/, '') ||
      name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-');

    const existing = editingId ? categories.find((c) => c.id === editingId) : undefined;
    try {
      await saveCategory({
        id: existing?.id,
        name: name.trim(),
        slug: cleanSlug,
        icon: icon.trim() || 'category',
        accentColor: existing?.accentColor || 'primary',
        description:
          description.trim() || `Explore open-source projects in ${name.trim()}.`,
        baseCount: existing?.baseCount ?? 0,
      });
      showToast(
        editingId ? `Updated category "${name.trim()}"` : `Created category "${name.trim()}"`,
        'success'
      );
      resetForm();
    } catch {
      showToast('Unable to save category. Check your permissions and try again.', 'error');
    }
  };

  const getProjectCount = (catSlug: string, baseCount: number) => {
    const live = projects.filter((p) => p.categorySlug === catSlug).length;
    return Math.max(baseCount, live);
  };

  return (
    <AdminLayout
      title="Category Management"
      activeSection="categories"
      headerActions={
        <button
          type="button"
          onClick={resetForm}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>New Category</span>
        </button>
      }
    >
      <main className="flex-1 p-gutter-md lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-6xl w-full">
        {/* Category Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-4 p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-4 self-start"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">
              {editingId ? 'Edit Category' : 'Create Category'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="font-label text-label-sm text-outline hover:text-on-surface cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) {
                  setSlug(
                    e.target.value
                      .toLowerCase()
                      .trim()
                      .replace(/[^a-z0-9]+/g, '-')
                  );
                }
              }}
              placeholder="e.g. Cloud & DevOps"
              className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Slug</span>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="cloud-devops"
              className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-mono text-mono-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Icon Name</span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-mono-md"
              />
              <div className="w-10 h-10 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined" aria-hidden="true">
                  {icon || 'category'}
                </span>
              </div>
            </div>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Description</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description shown on the Categories page..."
              className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md"
            />
          </label>
          <button
            type="submit"
            className="w-full px-4 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary cursor-pointer"
          >
            {editingId ? 'Update Category' : 'Save Category'}
          </button>
        </form>

        {/* Categories Table */}
        <section className="lg:col-span-8 overflow-x-auto rounded-md border border-outline-variant bg-surface-container self-start">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant whitespace-nowrap">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant whitespace-nowrap">
                  Slug
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant whitespace-nowrap">
                  Projects
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {categories.map((cat) => {
                const iconColor =
                  cat.accentColor === 'primary'
                    ? 'text-primary'
                    : cat.accentColor === 'success'
                      ? 'text-success'
                      : 'text-secondary';
                return (
                  <tr
                    key={cat.id}
                    className="hover:bg-surface-container-high transition-colors duration-state-change"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className={`material-symbols-outlined ${iconColor}`} aria-hidden="true">
                          {cat.icon}
                        </span>
                        <span className="font-label text-label-lg text-on-surface">
                          {cat.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-mono-sm text-outline">/{cat.slug}</td>
                    <td className="px-4 py-3.5 font-mono text-mono-md text-on-surface tabular-nums">
                      {getProjectCount(cat.slug, cat.baseCount)}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEdit(cat)}
                          aria-label={`Edit ${cat.name}`}
                          className="p-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            edit
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCategory(cat.id)}
                          aria-label={`Delete ${cat.name}`}
                          className="p-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-error cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </main>
    </AdminLayout>
  );
}
