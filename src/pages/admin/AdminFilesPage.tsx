import React, { useRef, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { formatTodayLabel, useVault } from '../../context/VaultContext';

function formatBytesToLabel(bytes: number): string {
  if (bytes === 0) return '0 MB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AdminFilesPage() {
  const { files, projects, addFile, deleteFile, showToast } = useVault();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedProject, setSelectedProject] = useState(projects[0]?.title || 'Unassigned');

  const zipFiles = files.filter((f) => f.type === 'ZIP Archive');
  const imageFiles = files.filter((f) => f.type !== 'ZIP Archive');
  const zipBytes = zipFiles.reduce((sum, f) => sum + f.sizeBytes, 0);
  const imageBytes = imageFiles.reduce((sum, f) => sum + f.sizeBytes, 0);
  const totalBytes = files.reduce((sum, f) => sum + f.sizeBytes, 0);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isZip = file.name.toLowerCase().endsWith('.zip') || file.name.toLowerCase().endsWith('.gz');
    const sizeStr = formatBytesToLabel(file.size);

    try {
      await addFile({
        name: file.name,
        type: isZip ? 'ZIP Archive' : 'Thumbnail',
        size: sizeStr,
        sizeBytes: file.size,
        projectTitle: selectedProject,
        uploadDate: formatTodayLabel(),
      });
      showToast(`Uploaded ${file.name}`, 'success');
    } catch {
      showToast(`Failed to upload ${file.name}`, 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <AdminLayout
      title="File Management"
      activeSection="files"
      headerActions={
        <div className="flex items-center gap-2.5">
          <select
            aria-label="Associate upload with project"
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="hidden sm:block px-3 py-2 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-sm"
          >
            {projects.length === 0 ? (
              <option value="Unassigned">Unassigned</option>
            ) : (
              projects.map((p) => (
                <option key={p.id} value={p.title}>
                  {p.title}
                </option>
              ))
            )}
          </select>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              upload
            </span>
            <span>Upload File</span>
          </button>
        </div>
      }
    >
      <main className="flex-1 p-gutter-md lg:p-8 flex flex-col gap-6 max-w-6xl w-full">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-md bg-surface-container border border-outline-variant">
            <p className="font-label text-label-md text-on-surface-variant">Source ZIP Archives</p>
            <p className="font-headline text-headline-md text-on-surface mt-1 tabular-nums">
              {zipFiles.length} {zipFiles.length === 1 ? 'file' : 'files'} •{' '}
              {formatBytesToLabel(zipBytes)}
            </p>
          </div>
          <div className="p-4 rounded-md bg-surface-container border border-outline-variant">
            <p className="font-label text-label-md text-on-surface-variant">
              Thumbnails &amp; Screenshots
            </p>
            <p className="font-headline text-headline-md text-on-surface mt-1 tabular-nums">
              {imageFiles.length} {imageFiles.length === 1 ? 'file' : 'files'} •{' '}
              {formatBytesToLabel(imageBytes)}
            </p>
          </div>
          <div className="p-4 rounded-md bg-surface-container border border-outline-variant">
            <p className="font-label text-label-md text-on-surface-variant">Storage Used</p>
            <p className="font-headline text-headline-md text-primary mt-1 tabular-nums">
              {formatBytesToLabel(totalBytes)} / 10 GB
            </p>
          </div>
        </section>

        <section className="w-full overflow-x-auto rounded-md border border-outline-variant bg-surface-container">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant whitespace-nowrap">
                  File Name
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant whitespace-nowrap">
                  File Type
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant whitespace-nowrap">
                  Size
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant whitespace-nowrap">
                  Associated Project
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant whitespace-nowrap">
                  Upload Date
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right whitespace-nowrap">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {files.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center font-body text-body-md text-outline">
                    No files uploaded yet. Upload a source ZIP or thumbnail above.
                  </td>
                </tr>
              ) : (
                files.map((file) => (
                  <tr
                    key={file.id}
                    className="hover:bg-surface-container-high transition-colors duration-state-change"
                  >
                    <td className="px-4 py-3.5 font-mono text-mono-md text-on-surface">{file.name}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full bg-surface-container-high border border-outline-variant font-mono text-mono-sm ${
                          file.type === 'ZIP Archive' ? 'text-primary' : 'text-secondary'
                        }`}
                      >
                        {file.type}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {file.size}
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-on-surface">
                      {file.projectTitle}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-mono-sm text-outline tabular-nums">
                      {file.uploadDate}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteFile(file.id)}
                        aria-label={`Delete ${file.name}`}
                        className="p-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-error cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </main>
    </AdminLayout>
  );
}
