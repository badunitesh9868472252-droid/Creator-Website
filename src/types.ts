export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type ProjectType = 'Web App' | 'CLI Tool' | 'API Service' | 'Starter Kit';
export type ProjectStatus = 'Published' | 'Draft';
export type UserRole = 'admin' | 'user';

export interface ProjectFeature {
  icon: string;
  title: string;
  description: string;
}

export interface InstallStep {
  label: string;
  code: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  categorySlug: string;
  categoryName: string;
  difficulty: DifficultyLevel;
  projectType: ProjectType;
  technologies: string[];
  thumbnailUrl: string;
  galleryImages: string[];
  youtubeUrl: string;
  youtubeTitle: string;
  youtubeDuration: string;
  youtubeViews: string;
  youtubeSummary: string;
  githubUrl: string;
  liveDemoUrl: string;
  zipFileName: string;
  archiveSize: string;
  version: string;
  license: string;
  downloads: number;
  publishedDate: string;
  status: ProjectStatus;
  featured: boolean;
  requirements: string;
  features: ProjectFeature[];
  installSteps: InstallStep[];
  authorId?: string;
}

export interface Playlist {
  id: string;
  slug: string;
  title: string;
  badge: string;
  description: string;
  stackLabel: string;
  coverUrl: string;
  updatedLabel: string;
  projectIds: string[];
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string;
  accentColor: 'primary' | 'secondary' | 'success';
  description: string;
  baseCount: number;
}

export interface VaultFile {
  id: string;
  name: string;
  type: 'ZIP Archive' | 'Thumbnail' | 'Screenshot';
  size: string;
  sizeBytes: number;
  projectTitle: string;
  uploadDate: string;
  uploadedBy?: string;
}

export interface WebsiteSettings {
  brandName: string;
  contactEmail: string;
  logoUrl: string;
  description: string;
  youtubeUrl: string;
  githubUrl: string;
  metaTitleSuffix: string;
  metaDescription: string;
}

export interface ActivityItem {
  id: string;
  icon: string;
  iconTone: 'success' | 'primary' | 'warning';
  message: string;
  highlight?: string;
  timestamp: string;
  actorUid?: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface SavedProject {
  projectId: string;
  userId: string;
  title: string;
  slug: string;
}
