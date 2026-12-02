import type {
  ActivityItem,
  Category,
  Playlist,
  Project,
  VaultFile,
  WebsiteSettings,
} from '../types';

export const IMAGES = {
  creatorAvatar: '/assets/aistudio/image_c87f5c3f.png',
  ytFeaturedThumb: '/assets/aistudio/image_4cf875c1.png',
  defaultCover: '/assets/aistudio/image_4cf875c1.png',
};

export const INITIAL_SETTINGS: WebsiteSettings = {
  brandName: 'CodeNCraft',
  contactEmail: 'hello@codencraft.dev',
  logoUrl: IMAGES.creatorAvatar,
  description:
    'Official project library and source code distribution hub for the CodeNCraft (@codencraft-dev) YouTube channel. Free to explore, download, and learn from.',
  youtubeUrl: 'https://www.youtube.com/@codencraft-dev',
  githubUrl: 'https://github.com/codencraft-dev',
  metaTitleSuffix: '— CodeNCraft Source Code Library',
  metaDescription:
    'Download complete source code, installation guides, and starter templates from CodeNCraft (@codencraft-dev) YouTube tutorials.',
};

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-frontend',
    slug: 'frontend-development',
    name: 'Frontend Development',
    icon: 'web',
    accentColor: 'secondary',
    description: 'Interactive UI systems, CSS layouts, Web Audio, and React components.',
    baseCount: 0,
  },
  {
    id: 'cat-backend',
    slug: 'backend-development',
    name: 'Backend Development',
    icon: 'dns',
    accentColor: 'primary',
    description: 'REST APIs, WebSocket servers, PostgreSQL schemas, and auth services.',
    baseCount: 0,
  },
  {
    id: 'cat-fullstack',
    slug: 'full-stack-development',
    name: 'Full-Stack Development',
    icon: 'layers',
    accentColor: 'secondary',
    description: 'Complete Next.js and Node.js apps with database migrations and deploy configs.',
    baseCount: 0,
  },
  {
    id: 'cat-aiml',
    slug: 'ai-machine-learning',
    name: 'AI & Machine Learning',
    icon: 'psychology',
    accentColor: 'primary',
    description: 'AI pipelines, local RAG chatbots, and automated media workflows.',
    baseCount: 0,
  },
  {
    id: 'cat-automation',
    slug: 'automation',
    name: 'Automation',
    icon: 'bolt',
    accentColor: 'success',
    description: 'Python cron workers, GitHub Actions, and headless browser scrapers.',
    baseCount: 0,
  },
  {
    id: 'cat-desktop',
    slug: 'desktop-applications',
    name: 'Desktop Applications',
    icon: 'desktop_windows',
    accentColor: 'secondary',
    description: 'Cross-platform Electron and Tauri utilities for local file workflows.',
    baseCount: 0,
  },
  {
    id: 'cat-webapps',
    slug: 'web-applications',
    name: 'Web Applications',
    icon: 'apps',
    accentColor: 'secondary',
    description: 'Dashboards, trackers, and collaborative browser applications.',
    baseCount: 0,
  },
  {
    id: 'cat-devtools',
    slug: 'developer-tools',
    name: 'Developer Tools',
    icon: 'terminal',
    accentColor: 'primary',
    description: 'CLI utilities, VS Code extensions, and local productivity scripts.',
    baseCount: 0,
  },
];

export const INITIAL_PROJECTS: Project[] = [];

export const INITIAL_PLAYLISTS: Playlist[] = [];

export const INITIAL_FILES: VaultFile[] = [];

export const INITIAL_ACTIVITIES: ActivityItem[] = [];

export const MONTHLY_DOWNLOADS = [
  { month: 'Jun', value: 0, barClass: 'bg-surface-container-highest', heightPct: 6 },
  { month: 'Jul', value: 0, barClass: 'bg-surface-container-highest', heightPct: 6 },
  { month: 'Aug', value: 0, barClass: 'bg-surface-container-highest', heightPct: 6 },
  { month: 'Sep', value: 0, barClass: 'bg-surface-container-highest', heightPct: 6 },
  { month: 'Oct', value: 0, barClass: 'bg-surface-container-highest', heightPct: 6 },
  { month: 'Nov', value: 0, barClass: 'bg-surface-container-highest', heightPct: 6 },
  { month: 'Dec', value: 0, barClass: 'bg-primary', heightPct: 6 },
];

export const TECHNOLOGIES_LIST = [
  { name: 'JavaScript', icon: 'javascript', color: 'text-primary' },
  { name: 'TypeScript', icon: 'code', color: 'text-secondary' },
  { name: 'React', icon: 'deployed_code', color: 'text-secondary' },
  { name: 'Next.js', icon: 'layers', color: 'text-on-surface' },
  { name: 'Python', icon: 'terminal', color: 'text-primary' },
  { name: 'Node.js', icon: 'dns', color: 'text-success' },
  { name: 'PostgreSQL', icon: 'database', color: 'text-secondary' },
  { name: 'AI / ML', icon: 'psychology', color: 'text-primary' },
  { name: 'HTML', icon: 'html', color: 'text-tertiary' },
  { name: 'CSS', icon: 'css', color: 'text-secondary' },
];
