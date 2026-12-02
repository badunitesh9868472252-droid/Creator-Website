import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { SafeImage } from '../../components/SafeImage';
import { useRouter } from '../../context/RouterContext';
import { formatTodayLabel, useVault } from '../../context/VaultContext';
import { IMAGES } from '../../data/initialData';
import type { DifficultyLevel, ProjectStatus, ProjectType } from '../../types';
import { readAndCompressImage } from '../../utils/imageHelper';

interface AdminProjectEditorPageProps {
  projectId?: string;
}

function slugify(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function AdminProjectEditorPage({ projectId }: AdminProjectEditorPageProps) {
  const { projects, categories, playlists, settings, saveProject, updatePlaylist, addFile, showToast } =
    useVault();
  const { navigate } = useRouter();

  const existing = projectId ? projects.find((p) => p.id === projectId) : undefined;

  const [title, setTitle] = useState(existing?.title || '');
  const [slug, setSlug] = useState(existing?.slug || '');
  const [slugTouched, setSlugTouched] = useState(Boolean(existing));
  const [shortDescription, setShortDescription] = useState(existing?.shortDescription || '');
  const [detailedDescription, setDetailedDescription] = useState(
    existing?.detailedDescription || ''
  );
  const [technologiesText, setTechnologiesText] = useState(
    existing?.technologies.join(', ') || 'React, TypeScript, Node.js'
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(
    existing?.thumbnailUrl || IMAGES.defaultCover
  );
  const [zipFileName, setZipFileName] = useState(existing?.zipFileName || '');
  const [archiveSize, setArchiveSize] = useState(existing?.archiveSize || '4.2 MB');
  const [categorySlug, setCategorySlug] = useState(
    existing?.categorySlug || categories[0]?.slug || 'ai-machine-learning'
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(
    existing?.difficulty || 'Intermediate'
  );
  const [projectType, setProjectType] = useState<ProjectType>(
    existing?.projectType || 'Web App'
  );
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(() => {
    if (!existing) return playlists[0]?.id || '';
    return playlists.find((pl) => pl.projectIds.includes(existing.id))?.id || '';
  });
  const [youtubeUrl, setYoutubeUrl] = useState(
    existing?.youtubeUrl || settings.youtubeUrl || 'https://www.youtube.com/@codencraft-dev'
  );
  const [youtubeTitle, setYoutubeTitle] = useState(existing?.youtubeTitle || '');
  const [youtubeDuration, setYoutubeDuration] = useState(existing?.youtubeDuration || '24:00');
  const [youtubeSummary, setYoutubeSummary] = useState(existing?.youtubeSummary || '');
  const [githubUrl, setGithubUrl] = useState(
    existing?.githubUrl || 'https://github.com/codencraft-dev/'
  );
  const [liveDemoUrl, setLiveDemoUrl] = useState(
    existing?.liveDemoUrl || 'https://demo.codencraft.dev/'
  );
  const [requirements, setRequirements] = useState(
    existing?.requirements || 'Node.js 20+ and npm installed locally.'
  );
  const [installCode, setInstallCode] = useState(
    existing?.installSteps.map((s) => s.code).join('\n\n') ||
      'git clone https://github.com/codencraft-dev/project.git\nnpm install\nnpm run dev'
  );
  const [version, setVersion] = useState(existing?.version || 'v1.0.0');
  const [license, setLicense] = useState(existing?.license || 'MIT');
  const [featured, setFeatured] = useState(existing?.featured ?? false);
  const [saving, setSaving] = useState(false);

  // Sync form if project loads asynchronously after direct navigation to /admin/projects/:id/edit
  useEffect(() => {
    if (!existing) return;
    setTitle(existing.title);
    setSlug(existing.slug);
    setSlugTouched(true);
    setShortDescription(existing.shortDescription);
    setDetailedDescription(existing.detailedDescription);
    setTechnologiesText(existing.technologies.join(', '));
    setThumbnailUrl(existing.thumbnailUrl || IMAGES.defaultCover);
    setZipFileName(existing.zipFileName);
    setArchiveSize(existing.archiveSize);
    setCategorySlug(existing.categorySlug);
    setDifficulty(existing.difficulty);
    setProjectType(existing.projectType);
    setSelectedPlaylistId(playlists.find((pl) => pl.projectIds.includes(existing.id))?.id || '');
    setYoutubeUrl(existing.youtubeUrl);
    setYoutubeTitle(existing.youtubeTitle);
    setYoutubeDuration(existing.youtubeDuration);
    setYoutubeSummary(existing.youtubeSummary);
    setGithubUrl(existing.githubUrl);
    setLiveDemoUrl(existing.liveDemoUrl);
    setRequirements(existing.requirements);
    setInstallCode(existing.installSteps.map((s) => s.code).join('\n\n'));
    setVersion(existing.version);
    setLicense(existing.license);
    setFeatured(existing.featured);
  }, [existing?.id]);

  useEffect(() => {
    if (!slugTouched && title) {
      setSlug(slugify(title));
    }
  }, [title, slugTouched]);

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await readAndCompressImage(file);
      setThumbnailUrl(compressed);
      await addFile({
        name: file.name,
        type: 'Thumbnail',
        size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        sizeBytes: file.size,
        projectTitle: title || 'New Project',
        uploadDate: formatTodayLabel(),
      });
      showToast(`Attached thumbnail ${file.name}`, 'info');
    } catch {
      showToast('Failed to process thumbnail image.', 'error');
    }
  };

  const handleZipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    const sizeLabel = file.size < 1024 * 1024 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${mb} MB`;
    setZipFileName(file.name);
    setArchiveSize(sizeLabel);
    await addFile({
      name: file.name,
      type: 'ZIP Archive',
      size: sizeLabel,
      sizeBytes: file.size,
      projectTitle: title || 'New Project',
      uploadDate: formatTodayLabel(),
    });
    showToast(`Uploaded archive ${file.name}`, 'success');
  };

  const handleSave = async (targetStatus: ProjectStatus) => {
    if (!title.trim()) {
      showToast('Please enter a project title first.', 'error');
      return;
    }

    setSaving(true);
    try {
      const finalSlug = slug.trim() || slugify(title);
      const cat = categories.find((c) => c.slug === categorySlug) || categories[0];
      const techs = technologiesText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const cover = thumbnailUrl.trim() || IMAGES.defaultCover;

      const saved = await saveProject({
        id: existing?.id,
        slug: finalSlug,
        title: title.trim(),
        shortDescription:
          shortDescription.trim() || `Open-source ${title.trim()} build from ${settings.brandName}.`,
        detailedDescription:
          detailedDescription.trim() ||
          shortDescription.trim() ||
          `Full-stack open-source implementation of ${title.trim()}.`,
        categorySlug: cat?.slug || 'web-applications',
        categoryName: cat?.name || 'Web Applications',
        difficulty,
        projectType,
        technologies: techs.length > 0 ? techs : ['TypeScript', 'React'],
        thumbnailUrl: cover,
        galleryImages: existing?.galleryImages?.length
          ? [cover, ...existing.galleryImages.slice(1)]
          : [cover, IMAGES.ytFeaturedThumb],
        youtubeUrl: youtubeUrl.trim() || settings.youtubeUrl,
        youtubeTitle: youtubeTitle.trim() || `Build ${title.trim()} Step by Step`,
        youtubeDuration: youtubeDuration.trim() || '24:00',
        youtubeViews: existing?.youtubeViews || 'YouTube Tutorial',
        youtubeSummary:
          youtubeSummary.trim() ||
          `Complete architectural walkthrough and local setup for ${title.trim()}.`,
        githubUrl: githubUrl.trim() || `https://github.com/codencraft-dev/${finalSlug}`,
        liveDemoUrl: liveDemoUrl.trim(),
        zipFileName: zipFileName.trim() || `${finalSlug}-${version || 'v1.0.0'}.zip`,
        archiveSize: archiveSize || '4.2 MB',
        version: version.trim() || 'v1.0.0',
        license,
        downloads: existing?.downloads ?? 0,
        publishedDate:
          targetStatus === 'Published'
            ? existing?.publishedDate && existing.publishedDate !== '—'
              ? existing.publishedDate
              : formatTodayLabel()
            : '—',
        status: targetStatus,
        featured,
        requirements: requirements.trim() || 'Node.js 20+ and npm installed locally.',
        features: existing?.features || [
          {
            icon: 'code',
            title: 'Modular Architecture',
            description: 'Clean TypeScript modules ready to customize and extend.',
          },
          {
            icon: 'rocket_launch',
            title: 'Local-First Setup',
            description: 'Runs out of the box with documented environment variables.',
          },
        ],
        installSteps: [
          {
            label: '1. Clone & launch project',
            code: installCode.trim() || `git clone https://github.com/codencraft-dev/${finalSlug}.git`,
          },
        ],
      });

      // Sync playlist membership cleanly (remove from previous if changed, add to selected)
      const playlistUpdates = playlists
        .map((pl) => {
          const currentlyIn = pl.projectIds.includes(saved.id);
          const shouldBeIn = pl.id === selectedPlaylistId;
          if (shouldBeIn && !currentlyIn) {
            return updatePlaylist({ ...pl, projectIds: [...pl.projectIds, saved.id] });
          }
          if (!shouldBeIn && currentlyIn) {
            return updatePlaylist({
              ...pl,
              projectIds: pl.projectIds.filter((pid) => pid !== saved.id),
            });
          }
          return null;
        })
        .filter(Boolean);

      if (playlistUpdates.length > 0) {
        await Promise.all(playlistUpdates);
      }

      showToast(
        targetStatus === 'Published'
          ? `Published "${saved.title}" to public library`
          : `Saved "${saved.title}" as draft`,
        'success'
      );
      navigate('/admin/projects');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title={existing ? `Edit: ${existing.title}` : 'Add New Project'}
      activeSection="add-project"
      backTo="/admin/projects"
      backLabel="Back to projects"
      headerActions={
        <>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('Draft')}
            className="px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            Save as Draft
          </button>
          {existing && (
            <button
              type="button"
              onClick={() => navigate(`/projects/${existing.slug}`)}
              className="hidden sm:inline-flex px-4 py-2 rounded bg-surface-container border border-outline-variant text-on-surface-variant font-label text-label-md hover:text-on-surface cursor-pointer whitespace-nowrap"
            >
              Preview
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('Published')}
            className="px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {saving ? 'Saving...' : 'Publish Project'}
          </button>
        </>
      }
    >
      <main className="flex-1 p-gutter-md lg:p-8 max-w-5xl w-full">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave('Published');
          }}
          className="flex flex-col gap-8"
        >
          {/* Section 1: Basic Information */}
          <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-5">
            <h2 className="font-headline text-headline-sm text-on-surface">1. Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Project Title</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. AI Video Clipper"
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">URL Slug</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="ai-video-clipper"
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-mono text-mono-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Short Description</span>
              <input
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="One-sentence summary shown on project cards..."
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Detailed Description</span>
              <textarea
                rows={4}
                value={detailedDescription}
                onChange={(e) => setDetailedDescription(e.target.value)}
                placeholder="Explain what the project does, why it was built, and its core architecture..."
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Technologies (comma-separated)
              </span>
              <input
                type="text"
                value={technologiesText}
                onChange={(e) => setTechnologiesText(e.target.value)}
                placeholder="React, TypeScript, Python, FastAPI"
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-mono text-mono-md focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
          </section>

          {/* Section 2: Media & Source Code ZIP */}
          <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-5">
            <h2 className="font-headline text-headline-sm text-on-surface">
              2. Media &amp; Source Code Package
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-3">
                <label className="p-6 rounded border border-dashed border-outline-variant bg-surface-container-lowest flex flex-col items-center text-center gap-2 cursor-pointer hover:border-primary transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleThumbUpload}
                    className="sr-only"
                  />
                  {thumbnailUrl ? (
                    <SafeImage
                      src={thumbnailUrl}
                      alt="Thumbnail preview"
                      className="w-40 h-22 rounded object-cover border border-outline-variant mb-1"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
                      image
                    </span>
                  )}
                  <p className="font-label text-label-md text-on-surface">
                    Upload Project Thumbnail
                  </p>
                  <p className="font-body text-body-sm text-outline">
                    16:9 PNG or JPG, recommended 1280×720
                  </p>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-outline">
                    Or Thumbnail URL
                  </span>
                  <input
                    type="text"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="https://... or /assets/..."
                    className="w-full px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-mono-sm"
                  />
                </label>
              </div>

              <label className="p-6 rounded border border-dashed border-outline-variant bg-surface-container-lowest flex flex-col items-center justify-center text-center gap-2 cursor-pointer hover:border-secondary transition-colors">
                <input type="file" accept=".zip,.tar.gz" onChange={handleZipUpload} className="sr-only" />
                <span className="material-symbols-outlined text-secondary text-headline-md" aria-hidden="true">
                  folder_zip
                </span>
                <p className="font-label text-label-md text-on-surface">
                  {zipFileName || 'Upload Source Code ZIP'}
                </p>
                <p className="font-body text-body-sm text-outline">
                  {zipFileName
                    ? `Attached (${archiveSize})`
                    : 'Clean archive without node_modules (max 150 MB)'}
                </p>
              </label>
            </div>
          </section>

          {/* Section 3: Classification, YouTube Episode & Links */}
          <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-5">
            <h2 className="font-headline text-headline-sm text-on-surface">
              3. Classification, Episode &amp; External Links
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Category</span>
                <select
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Difficulty Level</span>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Project Type</span>
                <select
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value as ProjectType)}
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
                >
                  <option value="Web App">Web App</option>
                  <option value="CLI Tool">CLI Tool</option>
                  <option value="API Service">API Service</option>
                  <option value="Starter Kit">Starter Kit</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Playlist</span>
                <select
                  value={selectedPlaylistId}
                  onChange={(e) => setSelectedPlaylistId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
                >
                  <option value="">None</option>
                  {playlists.map((pl) => (
                    <option key={pl.id} value={pl.id}>
                      {pl.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">YouTube Video URL</span>
                <input
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">
                  GitHub Repository URL
                </span>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/codencraft-dev/..."
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Live Demo URL</span>
                <input
                  type="url"
                  value={liveDemoUrl}
                  onChange={(e) => setLiveDemoUrl(e.target.value)}
                  placeholder="https://demo.codencraft.dev/..."
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="md:col-span-2 flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">YouTube Episode Title</span>
                <input
                  type="text"
                  value={youtubeTitle}
                  onChange={(e) => setYoutubeTitle(e.target.value)}
                  placeholder="e.g. Build a Full-Stack AI App from Scratch"
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Video Duration</span>
                <input
                  type="text"
                  value={youtubeDuration}
                  onChange={(e) => setYoutubeDuration(e.target.value)}
                  placeholder="24:00"
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-mono text-mono-md"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Walkthrough Summary</span>
              <input
                type="text"
                value={youtubeSummary}
                onChange={(e) => setYoutubeSummary(e.target.value)}
                placeholder="Brief summary of what the tutorial episode covers..."
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md"
              />
            </label>
          </section>

          {/* Section 4: Documentation & Release Metadata */}
          <section className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-5">
            <h2 className="font-headline text-headline-sm text-on-surface">
              4. Installation &amp; Release Metadata
            </h2>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">System Requirements</span>
              <input
                type="text"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Node.js 20+ and npm installed locally."
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Installation Instructions (Commands)
              </span>
              <textarea
                rows={4}
                value={installCode}
                onChange={(e) => setInstallCode(e.target.value)}
                placeholder={'git clone ...\nnpm install\nnpm run dev'}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-mono text-mono-md"
              />
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Version Number</span>
                <input
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">License</span>
                <select
                  value={license}
                  onChange={(e) => setLicense(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md"
                >
                  <option value="MIT">MIT License</option>
                  <option value="Apache 2.0">Apache 2.0</option>
                  <option value="GPL v3">GPL v3</option>
                </select>
              </label>
              <label className="flex items-center gap-3 pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="rounded bg-surface-container-lowest border-outline-variant text-primary-container focus:ring-primary"
                />
                <span className="font-label text-label-md text-on-surface">
                  Feature on Homepage
                </span>
              </label>
            </div>
          </section>
        </form>
      </main>
    </AdminLayout>
  );
}
