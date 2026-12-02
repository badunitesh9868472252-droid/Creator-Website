import React, { useEffect, useRef, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { SafeImage } from '../../components/SafeImage';
import { useVault } from '../../context/VaultContext';
import { INITIAL_SETTINGS } from '../../data/initialData';
import { readAndCompressImage } from '../../utils/imageHelper';

export function AdminSettingsPage() {
  const { settings, updateSettings, showToast } = useVault();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await readAndCompressImage(file);
      setForm((prev) => ({ ...prev, logoUrl: compressed }));
      showToast('Brand logo updated (click Save Settings to apply)', 'info');
    } catch {
      showToast('Failed to process logo image.', 'error');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Website Settings"
      activeSection="settings"
      headerActions={
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      }
    >
      <main className="flex-1 p-gutter-md lg:p-8 max-w-4xl w-full flex flex-col gap-8">
        {/* Brand Identity */}
        <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-5">
          <h2 className="font-headline text-headline-sm text-on-surface">Brand Identity</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Website Brand Name</span>
              <input
                type="text"
                value={form.brandName}
                onChange={(e) => setForm((f) => ({ ...f, brandName: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Contact Email</span>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <SafeImage
              src={form.logoUrl}
              alt="Brand Logo"
              className="w-14 h-14 rounded-md object-cover border border-outline-variant"
              fallbackIcon="terminal"
            />
            <div className="flex flex-wrap gap-2">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline cursor-pointer"
              >
                Upload New Logo
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm((f) => ({ ...f, logoUrl: INITIAL_SETTINGS.logoUrl }));
                  showToast('Restored default CodeNCraft logo (click Save Settings)', 'info');
                }}
                className="px-4 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface-variant font-label text-label-md hover:text-on-surface cursor-pointer"
              >
                Restore Default Logo
              </button>
            </div>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Website Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
            />
          </label>
        </section>

        {/* Channel & Social Links */}
        <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-5">
          <h2 className="font-headline text-headline-sm text-on-surface">
            YouTube &amp; Social URLs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">YouTube Channel URL</span>
              <input
                type="url"
                value={form.youtubeUrl}
                onChange={(e) => setForm((f) => ({ ...f, youtubeUrl: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                GitHub Organization URL
              </span>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
              />
            </label>
          </div>
        </section>

        {/* SEO Defaults */}
        <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-5">
          <h2 className="font-headline text-headline-sm text-on-surface">SEO Defaults</h2>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Default Meta Title Suffix
            </span>
            <input
              type="text"
              value={form.metaTitleSuffix}
              onChange={(e) => setForm((f) => ({ ...f, metaTitleSuffix: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Default Meta Description
            </span>
            <textarea
              rows={2}
              value={form.metaDescription}
              onChange={(e) => setForm((f) => ({ ...f, metaDescription: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
            />
          </label>
        </section>
      </main>
    </AdminLayout>
  );
}
