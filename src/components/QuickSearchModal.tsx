import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from '../context/RouterContext';
import { useVault } from '../context/VaultContext';

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
}

interface SearchResultItem {
  id: string;
  type: 'Project' | 'Playlist' | 'Category';
  title: string;
  subtitle: string;
  to: string;
  icon: string;
}

export function QuickSearchModal({ open, onClose }: QuickSearchModalProps) {
  const { projects, playlists, categories } = useVault();
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    const published = projects.filter((p) => p.status === 'Published');

    const projItems: SearchResultItem[] = published
      .filter((p) =>
        !q
          ? true
          : `${p.title} ${p.shortDescription} ${p.categoryName} ${p.technologies.join(' ')}`
              .toLowerCase()
              .includes(q)
      )
      .slice(0, 5)
      .map((p) => ({
        id: `proj-${p.id}`,
        type: 'Project',
        title: p.title,
        subtitle: `${p.categoryName} · ${p.technologies.slice(0, 3).join(', ')}`,
        to: `/projects/${p.slug}`,
        icon: 'folder_code',
      }));

    const plItems: SearchResultItem[] = playlists
      .filter((pl) =>
        !q
          ? true
          : `${pl.title} ${pl.description} ${pl.stackLabel}`.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((pl) => ({
        id: `pl-${pl.id}`,
        type: 'Playlist',
        title: pl.title,
        subtitle: `${pl.projectIds.length} projects · ${pl.stackLabel}`,
        to: `/playlists/${pl.slug}`,
        icon: 'playlist_play',
      }));

    const catItems: SearchResultItem[] = categories
      .filter((c) => (!q ? true : `${c.name} ${c.description}`.toLowerCase().includes(q)))
      .slice(0, q ? 4 : 3)
      .map((c) => ({
        id: `cat-${c.id}`,
        type: 'Category',
        title: c.name,
        subtitle: c.description,
        to: `/projects?category=${encodeURIComponent(c.slug)}`,
        icon: c.icon,
      }));

    return [...projItems, ...plItems, ...catItems];
  }, [query, projects, playlists, categories]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleSelect = (to: string) => {
    onClose();
    navigate(to);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results[activeIndex]) {
      handleSelect(results[activeIndex].to);
      return;
    }
    const trimmed = query.trim();
    handleSelect(trimmed ? `/projects?q=${encodeURIComponent(trimmed)}` : '/projects');
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length === 0 ? 0 : (prev - 1 + results.length) % results.length
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-start justify-center p-4 pt-16 sm:pt-24"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search CodeNCraft Library"
    >
      <div
        className="w-full max-w-xl rounded-lg bg-surface-container border border-outline-variant shadow-2xl overflow-hidden animate-page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={handleFormSubmit}
          className="flex items-center gap-3 px-4 py-3.5 border-b border-outline-variant bg-surface-container-low"
        >
          <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
            search
          </span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search projects, playlists, technologies, or categories..."
            className="flex-1 bg-transparent text-on-surface placeholder:text-outline font-body text-body-lg focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 rounded bg-surface-container border border-outline-variant font-mono text-mono-sm text-outline hover:text-on-surface cursor-pointer"
          >
            Esc
          </button>
        </form>

        <div className="max-h-80 overflow-y-auto p-2 flex flex-col gap-1">
          {results.length === 0 ? (
            <div className="py-10 px-4 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-outline text-headline-md" aria-hidden="true">
                search_off
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                No matches for &ldquo;{query}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => handleSelect(`/projects?q=${encodeURIComponent(query.trim())}`)}
                className="mt-1 px-3.5 py-1.5 rounded bg-primary-container text-on-primary-container font-label text-label-sm hover:bg-inverse-primary cursor-pointer"
              >
                Search full catalog
              </button>
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(item.to)}
                  className={`w-full text-left px-3 py-2.5 rounded-md flex items-center justify-between gap-3 transition-colors duration-state-change cursor-pointer ${
                    isSelected
                      ? 'bg-surface-container-high text-on-surface'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`material-symbols-outlined text-title-md shrink-0 ${
                        isSelected ? 'text-primary' : 'text-outline'
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-on-surface truncate">
                        {item.title}
                      </p>
                      <p className="font-body text-body-sm text-outline truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-mono-sm text-outline shrink-0">
                    {item.type}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-outline-variant bg-surface-container-lowest flex items-center justify-between gap-3">
          <span className="font-mono text-mono-sm text-outline">
            Use ↑↓ to navigate · Enter to open
          </span>
          <button
            type="button"
            onClick={() =>
              handleSelect(query.trim() ? `/projects?q=${encodeURIComponent(query.trim())}` : '/projects')
            }
            className="font-label text-label-sm text-primary hover:underline cursor-pointer"
          >
            Browse all projects →
          </button>
        </div>
      </div>
    </div>
  );
}
