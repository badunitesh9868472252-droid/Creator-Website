import { PublicLayout } from '../../components/PublicLayout';
import { SafeImage } from '../../components/SafeImage';
import { useVault } from '../../context/VaultContext';

export function AboutPage() {
  const { settings } = useVault();

  return (
    <PublicLayout activeNav="about">
      <div className="max-w-5xl w-full mx-auto px-gutter-md lg:px-page-margin py-14 flex flex-col gap-12">
        {/* Brand Identity Header */}
        <section className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pb-8 border-b border-outline-variant">
          <SafeImage
            src={settings.logoUrl}
            alt={`${settings.brandName} Brand Mark`}
            className="w-20 h-20 rounded-lg object-cover border border-outline-variant shrink-0"
            fallbackIcon="terminal"
          />
          <div className="flex flex-col gap-2">
            <span className="font-mono text-mono-sm text-primary">
              Official Creator Resource Platform
            </span>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
              About {settings.brandName}
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-prose">
              The dedicated source code library, setup guide repository, and project archive for the{' '}
              {settings.brandName} YouTube channel.
            </p>
          </div>
        </section>

        {/* What the Channel Creates & Purpose */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-3">
            <div className="w-10 h-10 rounded bg-surface-container-high flex items-center justify-center text-primary">
              <span className="material-symbols-outlined" aria-hidden="true">
                smart_display
              </span>
            </div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              What the YouTube Channel Creates
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {settings.brandName} publishes end-to-end engineering walkthroughs—from AI video tools
              and local RAG assistants to full-stack Next.js and PostgreSQL applications. Every
              video focuses on practical architecture you can run locally.
            </p>
          </article>

          <article className="p-6 rounded-md bg-surface-container border border-outline-variant flex flex-col gap-3">
            <div className="w-10 h-10 rounded bg-surface-container-high flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined" aria-hidden="true">
                folder_zip
              </span>
            </div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Purpose of This Platform
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Instead of hunting through pinned comments or scattered gists, viewers can browse
              every project in one structured library—with verified installation commands,
              environment templates, and direct ZIP downloads. No account required.
            </p>
          </article>
        </section>

        {/* What Visitors Can Find Here */}
        <section className="p-6 lg:p-8 rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-5">
          <h2 className="font-headline text-headline-md text-on-surface">
            What You Will Find Here
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary mt-0.5" aria-hidden="true">
                check_circle
              </span>
              <div>
                <h3 className="font-title text-title-md text-on-surface">
                  Complete Source Code ZIPs
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Clean, versioned project archives ready to extract and run.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary mt-0.5" aria-hidden="true">
                check_circle
              </span>
              <div>
                <h3 className="font-title text-title-md text-on-surface">Step-by-Step Setup Docs</h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Copyable terminal commands and .env configuration guides.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary mt-0.5" aria-hidden="true">
                check_circle
              </span>
              <div>
                <h3 className="font-title text-title-md text-on-surface">
                  Curated Learning Playlists
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Multi-project tracks grouped by React, Python, AI, and Full-Stack.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary mt-0.5" aria-hidden="true">
                check_circle
              </span>
              <div>
                <h3 className="font-title text-title-md text-on-surface">
                  MIT Open-Source Licensing
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Use and adapt every build for your own products or learning.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* YouTube Subscription & Social Links */}
        <section className="p-6 lg:p-8 rounded-lg bg-surface-container border border-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-md text-on-surface">Follow the Channel</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Subscribe for new weekly builds and source code drops.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={settings.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-inverse-primary transition-colors duration-state-change whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                play_arrow
              </span>
              <span>Subscribe on YouTube</span>
            </a>
            <a
              href={settings.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline"
            >
              GitHub
            </a>
            <a
              href={`mailto:${settings.contactEmail}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline"
            >
              Contact
            </a>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
