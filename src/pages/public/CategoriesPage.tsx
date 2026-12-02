import { PublicLayout } from '../../components/PublicLayout';
import { Link } from '../../context/RouterContext';
import { useVault } from '../../context/VaultContext';

export function CategoriesPage() {
  const { categories, projects, settings } = useVault();

  const getCount = (slug: string, baseCount: number) => {
    const live = projects.filter(
      (p) => p.status === 'Published' && p.categorySlug === slug
    ).length;
    return Math.max(baseCount, live);
  };

  return (
    <PublicLayout activeNav="categories">
      <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-page-margin py-12 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-outline-variant">
          <div>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
              Project Categories
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant mt-2 max-w-prose">
              Explore the {settings.brandName} library by domain. Select any category to open its
              filtered source code listing.
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant font-mono text-mono-sm text-on-surface-variant tabular-nums self-start md:self-auto">
            {categories.length} categories
          </span>
        </div>

        {/* Category Cards Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {categories.map((cat) => {
            const iconColor =
              cat.accentColor === 'primary'
                ? 'text-primary'
                : cat.accentColor === 'success'
                  ? 'text-success'
                  : 'text-secondary';

            return (
              <Link
                key={cat.id}
                to={`/projects?category=${encodeURIComponent(cat.slug)}`}
                className="h-full flex flex-col justify-between gap-4 p-5 rounded-md bg-surface-container border border-outline-variant hover:bg-surface-container-high hover:border-primary transition-colors duration-state-change"
              >
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`w-10 h-10 rounded bg-surface-container-high flex items-center justify-center ${iconColor}`}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">
                      {cat.icon}
                    </span>
                  </div>
                  <span className="font-mono text-mono-sm text-outline tabular-nums">
                    {getCount(cat.slug, cat.baseCount)} projects
                  </span>
                </div>
                <div>
                  <h2 className="font-title text-title-lg text-on-surface mb-1">{cat.name}</h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {cat.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </section>
      </div>
    </PublicLayout>
  );
}
