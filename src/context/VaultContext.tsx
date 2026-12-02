import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isDefaultAdminEmail,
  OperationType,
} from '../firebase';
import {
  INITIAL_CATEGORIES,
  INITIAL_PLAYLISTS,
  INITIAL_SETTINGS,
} from '../data/initialData';
import type {
  ActivityItem,
  Category,
  Playlist,
  Project,
  SavedProject,
  UserProfile,
  UserRole,
  VaultFile,
  WebsiteSettings,
} from '../types';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

interface VaultContextValue {
  authReady: boolean;
  signingIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  firebaseUser: User | null;
  userProfile: UserProfile | null;
  userEmail: string | null;
  userRole: UserRole | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  catalogLoading: boolean;
  projects: Project[];
  playlists: Playlist[];
  categories: Category[];
  files: VaultFile[];
  settings: WebsiteSettings;
  activities: ActivityItem[];
  savedProjects: SavedProject[];
  allUsers: UserProfile[];
  toasts: ToastMessage[];
  showToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  signInWithGoogle: () => Promise<{ user: User; role: UserRole } | null>;
  logout: () => Promise<void>;
  updateDisplayName: (displayName: string) => Promise<void>;
  toggleSaveProject: (project: Project) => Promise<void>;
  setUserRole: (uid: string, role: UserRole) => Promise<void>;
  saveProject: (project: Omit<Project, 'id'> & { id?: string }) => Promise<Project>;
  toggleProjectStatus: (id: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  incrementDownloads: (projectId: string) => Promise<void>;
  createPlaylist: (playlist: Omit<Playlist, 'id'>) => Promise<Playlist>;
  updatePlaylist: (playlist: Playlist) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  saveCategory: (category: Omit<Category, 'id'> & { id?: string }) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
  addFile: (file: Omit<VaultFile, 'id'>) => Promise<VaultFile>;
  deleteFile: (id: string) => Promise<void>;
  updateSettings: (settings: WebsiteSettings) => Promise<void>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned || `id-${Date.now()}`;
}

function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
  return cleaned || `item-${Date.now()}`;
}

const LEGACY_DEFAULT_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrBXGMgxOXW2gn_nvc-gy-2QxdsgiXUrp-dDX5rbEJazaKuL6RUsdDJae1YYaQkHFuG9TlIdaTxwP5MA41MHEkg3t7wt_EyvTQO-InSpvTEJJRJBhBVsjptIQem4eY-nt0NfcITIATmXChrKDzsNPNT9q17FxMwe9ntRRNeKxywKo5QGfeepHnUFBVOZe3wzF-1AnTlp49zbTFneilMcfWq0dZ7xaOuN6e55_XS6jjrBGghxSIezmm-Zxw';

function normalizeSettings(raw: WebsiteSettings): WebsiteSettings {
  if (!raw.logoUrl || raw.logoUrl === LEGACY_DEFAULT_LOGO_URL) {
    return { ...raw, logoUrl: INITIAL_SETTINGS.logoUrl };
  }
  return raw;
}

function trimStr(val: string | undefined, max: number, fallback = ''): string {
  const s = (val ?? fallback).toString();
  return s.length > max ? s.slice(0, max) : s;
}

export function formatTodayLabel(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [hasAdminDoc, setHasAdminDoc] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [projects, setProjects] = useState<Project[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>(INITIAL_PLAYLISTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [files, setFiles] = useState<VaultFile[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings>(INITIAL_SETTINGS);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const reportSnapshotError = useCallback(
    (error: unknown, operationType: OperationType, path: string) => {
      try {
        handleFirestoreError(error, operationType, path);
      } catch (formatted) {
        setFatalError(formatted instanceof Error ? formatted : new Error(String(formatted)));
      }
    },
    []
  );

  const isBootstrappedAdmin = isDefaultAdminEmail(
    firebaseUser?.email,
    firebaseUser?.emailVerified
  );

  const isAdmin = Boolean(
    firebaseUser &&
      (isBootstrappedAdmin || hasAdminDoc || userProfile?.role === 'admin')
  );

  const userRole: UserRole | null = firebaseUser
    ? isAdmin
      ? 'admin'
      : 'user'
    : null;

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const ensureUserProvisioned = useCallback(async (user: User): Promise<UserRole> => {
    const userPath = `users/${user.uid}`;
    const privatePath = `users/${user.uid}/private/info`;
    const adminPath = `admins/${user.uid}`;
    const bootstrapped = isDefaultAdminEmail(user.email, user.emailVerified);

    try {
      const adminSnap = await getDoc(doc(db, 'admins', user.uid));
      const adminExists = adminSnap.exists();
      setHasAdminDoc(adminExists);

      if (bootstrapped && !adminExists) {
        await setDoc(doc(db, 'admins', user.uid), {
          uid: user.uid,
          grantedBy: user.uid,
          createdAt: serverTimestamp(),
        });
        setHasAdminDoc(true);
      }

      const userSnap = await getDoc(doc(db, 'users', user.uid));
      const desiredRole: UserRole = bootstrapped || adminExists ? 'admin' : 'user';
      const displayName = trimStr(
        user.displayName || user.email?.split('@')[0] || 'CodeNCraft Member',
        100
      );
      const photoURL = trimStr(user.photoURL || '', 1000);

      if (!userSnap.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          displayName,
          photoURL,
          role: desiredRole,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else if (bootstrapped && userSnap.data().role !== 'admin') {
        await updateDoc(doc(db, 'users', user.uid), {
          role: 'admin',
          updatedAt: serverTimestamp(),
        });
      }

      const privateSnap = await getDoc(doc(db, 'users', user.uid, 'private', 'info'));
      const verifiedEmail = trimStr(user.email || 'member@codencraft.dev', 254);
      if (!privateSnap.exists()) {
        await setDoc(doc(db, 'users', user.uid, 'private', 'info'), {
          uid: user.uid,
          email: verifiedEmail,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setUserEmail(verifiedEmail);

      // Seed initial categories, playlists, and settings if Firestore is completely empty (admin only)
      if (bootstrapped || adminExists) {
        const [catsSnap, plsSnap, settingsSnap] = await Promise.all([
          getDocs(collection(db, 'categories')),
          getDocs(collection(db, 'playlists')),
          getDoc(doc(db, 'settings', 'site')),
        ]);

        if (catsSnap.empty) {
          await Promise.all(
            INITIAL_CATEGORIES.map((cat) =>
              setDoc(doc(db, 'categories', sanitizeId(cat.id)), {
                slug: sanitizeSlug(cat.slug),
                name: trimStr(cat.name, 128),
                icon: trimStr(cat.icon, 64),
                accentColor: cat.accentColor,
                description: trimStr(cat.description, 400),
                baseCount: 0,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              })
            )
          );
        }

        const legacyPlaylistIds = new Set([
          'pl-aiml',
          'pl-react',
          'pl-fullstack',
          'pl-javascript',
          'pl-python',
          'pl-htmlcss',
        ]);
        const legacyDocsToDelete = plsSnap.docs.filter((d) => {
          const data = d.data();
          const ids = Array.isArray(data.projectIds) ? data.projectIds : [];
          return legacyPlaylistIds.has(d.id) && ids.length === 0;
        });
        if (legacyDocsToDelete.length > 0) {
          await Promise.all(legacyDocsToDelete.map((d) => deleteDoc(doc(db, 'playlists', d.id))));
        }

        if (!settingsSnap.exists()) {
          await setDoc(doc(db, 'settings', 'site'), {
            brandName: trimStr(INITIAL_SETTINGS.brandName, 100),
            contactEmail: trimStr(INITIAL_SETTINGS.contactEmail, 254),
            logoUrl: trimStr(INITIAL_SETTINGS.logoUrl, 500000),
            description: trimStr(INITIAL_SETTINGS.description, 600),
            youtubeUrl: trimStr(INITIAL_SETTINGS.youtubeUrl, 300),
            githubUrl: trimStr(INITIAL_SETTINGS.githubUrl, 300),
            metaTitleSuffix: trimStr(INITIAL_SETTINGS.metaTitleSuffix, 160),
            metaDescription: trimStr(INITIAL_SETTINGS.metaDescription, 400),
            updatedAt: serverTimestamp(),
          });
        } else if (settingsSnap.data().logoUrl === LEGACY_DEFAULT_LOGO_URL) {
          await updateDoc(doc(db, 'settings', 'site'), {
            logoUrl: INITIAL_SETTINGS.logoUrl,
            updatedAt: serverTimestamp(),
          });
        }
      }
      return desiredRole;
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        `${userPath} / ${privatePath} / ${adminPath}`
      );
    }
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (!user) {
        setUserProfile(null);
        setUserEmail(null);
        setHasAdminDoc(false);
        setSavedProjects([]);
        setFiles([]);
        setActivities([]);
        setAllUsers([]);
        setAuthReady(true);
        return;
      }
      setUserEmail(user.email || null);
      setAuthReady(true);
      ensureUserProvisioned(user).catch((err) => {
        console.error('User provisioning error:', err);
      });
    });
    return () => unsub();
  }, [ensureUserProvisioned]);

  // Public data fetching (one-shot when signed out, real-time onSnapshot when signed in)
  useEffect(() => {
    if (!authReady) return;

    if (!firebaseUser) {
      let active = true;
      setCatalogLoading(true);
      (async () => {
        try {
          const [projSnap, catSnap, plSnap, setSnap] = await Promise.all([
            getDocs(query(collection(db, 'projects'), where('status', '==', 'Published'))),
            getDocs(collection(db, 'categories')),
            getDocs(collection(db, 'playlists')),
            getDoc(doc(db, 'settings', 'site')),
          ]);
          if (!active) return;
          setProjects(projSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) })));
          if (!catSnap.empty) {
            setCategories(catSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) })));
          }
          setPlaylists(plSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Playlist, 'id'>) })));
          if (setSnap.exists()) {
            setSettings(normalizeSettings(setSnap.data() as WebsiteSettings));
          }
        } catch (error) {
          if (!active) return;
          const code = (error as { code?: string })?.code;
          const msg = error instanceof Error ? error.message : String(error);
          if (
            code === 'unavailable' ||
            msg.includes('client is offline') ||
            msg.includes('Could not reach Cloud Firestore')
          ) {
            console.warn('Firestore currently unreachable; showing local catalog defaults.');
            return;
          }
          try {
            handleFirestoreError(error, OperationType.GET, 'public-catalog');
          } catch (formatted) {
            setFatalError(formatted instanceof Error ? formatted : new Error(String(formatted)));
          }
        } finally {
          if (active) setCatalogLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }

    setCatalogLoading(true);
    const projectsQuery = isBootstrappedAdmin
      ? query(collection(db, 'projects'))
      : query(collection(db, 'projects'), where('status', '==', 'Published'));

    const unsubProjects = onSnapshot(
      projectsQuery,
      (snap) => {
        setProjects(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) })));
        setCatalogLoading(false);
      },
      (error) => {
        setCatalogLoading(false);
        reportSnapshotError(error, OperationType.LIST, 'projects');
      }
    );

    const unsubCategories = onSnapshot(
      collection(db, 'categories'),
      (snap) => {
        if (!snap.empty) {
          setCategories(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
          );
        }
      },
      (error) => reportSnapshotError(error, OperationType.LIST, 'categories')
    );

    const unsubPlaylists = onSnapshot(
      collection(db, 'playlists'),
      (snap) => {
        setPlaylists(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Playlist, 'id'>) }))
        );
      },
      (error) => reportSnapshotError(error, OperationType.LIST, 'playlists')
    );

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'site'),
      (snap) => {
        if (snap.exists()) {
          setSettings(normalizeSettings(snap.data() as WebsiteSettings));
        }
      },
      (error) => reportSnapshotError(error, OperationType.GET, 'settings/site')
    );

    return () => {
      unsubProjects();
      unsubCategories();
      unsubPlaylists();
      unsubSettings();
    };
  }, [authReady, firebaseUser, isBootstrappedAdmin, reportSnapshotError]);

  // Authenticated User Profile & Saved Projects listeners
  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    const uid = firebaseUser.uid;

    const unsubUser = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setUserProfile({
            uid: d.uid,
            displayName: d.displayName,
            photoURL: d.photoURL || '',
            role: d.role === 'admin' ? 'admin' : 'user',
          });
        }
      },
      (error) => reportSnapshotError(error, OperationType.GET, `users/${uid}`)
    );

    const unsubAdmin = onSnapshot(
      doc(db, 'admins', uid),
      (snap) => {
        setHasAdminDoc(snap.exists());
      },
      (error) => reportSnapshotError(error, OperationType.GET, `admins/${uid}`)
    );

    const unsubSaved = onSnapshot(
      query(collection(db, 'users', uid, 'savedProjects'), where('userId', '==', uid)),
      (snap) => {
        setSavedProjects(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              projectId: d.id,
              userId: data.userId,
              title: data.title,
              slug: data.slug,
            };
          })
        );
      },
      (error) => reportSnapshotError(error, OperationType.LIST, `users/${uid}/savedProjects`)
    );

    return () => {
      unsubUser();
      unsubAdmin();
      unsubSaved();
    };
  }, [authReady, firebaseUser, reportSnapshotError]);

  // Admin-only listeners (files, activities, registered users)
  useEffect(() => {
    if (!authReady || !firebaseUser || !isBootstrappedAdmin) return;

    const unsubFiles = onSnapshot(
      collection(db, 'files'),
      (snap) => {
        setFiles(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<VaultFile, 'id'>) })));
      },
      (error) => reportSnapshotError(error, OperationType.LIST, 'files')
    );

    const unsubActivities = onSnapshot(
      query(collection(db, 'activities'), orderBy('createdAt', 'desc')),
      (snap) => {
        setActivities(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityItem, 'id'>) }))
        );
      },
      (error) => reportSnapshotError(error, OperationType.LIST, 'activities')
    );

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        setAllUsers(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              uid: data.uid,
              displayName: data.displayName,
              photoURL: data.photoURL || '',
              role: data.role === 'admin' ? 'admin' : 'user',
            };
          })
        );
      },
      (error) => reportSnapshotError(error, OperationType.LIST, 'users')
    );

    return () => {
      unsubFiles();
      unsubActivities();
      unsubUsers();
    };
  }, [authReady, firebaseUser, isBootstrappedAdmin, reportSnapshotError]);

  const pushActivity = useCallback(
    async (item: Omit<ActivityItem, 'id' | 'timestamp'>) => {
      if (!firebaseUser || !isAdmin) return;
      const id = sanitizeId(`act-${Date.now()}`);
      try {
        await setDoc(doc(db, 'activities', id), {
          icon: trimStr(item.icon, 64),
          iconTone: item.iconTone,
          message: trimStr(item.message, 200),
          highlight: trimStr(item.highlight, 200),
          timestamp: 'Just now',
          actorUid: firebaseUser.uid,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `activities/${id}`);
      }
    },
    [firebaseUser, isAdmin]
  );

  const signInWithGoogle = useCallback(async (): Promise<{
    user: User;
    role: UserRole;
  } | null> => {
    if (signingIn) return null;
    setSigningIn(true);
    setAuthError(null);

    try {
      let cred;
      try {
        cred = await signInWithPopup(auth, googleProvider);
      } catch (authErr: unknown) {
        const errObj = authErr as { code?: string; message?: string };
        const code = errObj?.code || '';
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';

        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
          showToast('Google sign-in was cancelled', 'info');
          return null;
        }

        let friendly = 'Unable to sign in with Google. Please try again.';
        if (code === 'auth/unauthorized-domain') {
          friendly = `Domain "${host}" is not authorized for Firebase Authentication. Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains.`;
        } else if (code === 'auth/popup-blocked') {
          friendly =
            'The Google sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
        } else if (code === 'auth/operation-not-allowed') {
          friendly =
            'Google sign-in is not enabled in Firebase Authentication. Enable the Google provider in Firebase Console.';
        } else if (code === 'auth/network-request-failed') {
          friendly =
            'Network error while contacting Google Authentication. Check your internet connection or ad-blocker and try again.';
        } else if (code) {
          friendly = `Google sign-in failed (${code}). ${errObj?.message || ''}`.trim();
        }

        setAuthError(friendly);
        showToast(friendly, 'error');
        console.error('Google Sign-In error:', code, authErr);
        return null;
      }

      try {
        const role = await ensureUserProvisioned(cred.user);
        showToast(
          role === 'admin'
            ? `Signed in as Admin (${cred.user.displayName || cred.user.email})`
            : `Signed in as ${cred.user.displayName || cred.user.email}`,
          'success'
        );
        return { user: cred.user, role };
      } catch (provErr: unknown) {
        const msg = provErr instanceof Error ? provErr.message : String(provErr);
        const friendly =
          'Signed in with Google, but failed to initialize your user profile in Firestore. Please check your connection or Firestore rules.';
        setAuthError(friendly);
        showToast(friendly, 'error');
        console.error('Post-sign-in provisioning error:', msg, provErr);
        return null;
      }
    } finally {
      setSigningIn(false);
    }
  }, [ensureUserProvisioned, showToast, signingIn]);

  const logout = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
    showToast('Signed out', 'info');
  }, [showToast]);

  const updateDisplayName = useCallback(
    async (displayName: string) => {
      if (!firebaseUser) return;
      const clean = trimStr(displayName.trim(), 100);
      if (!clean) {
        showToast('Display name cannot be empty', 'error');
        return;
      }
      const path = `users/${firebaseUser.uid}`;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          displayName: clean,
          updatedAt: serverTimestamp(),
        });
        showToast('Profile display name updated', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [firebaseUser, showToast]
  );

  const toggleSaveProject = useCallback(
    async (project: Project) => {
      if (!firebaseUser) {
        showToast('Sign in with Google to bookmark projects', 'info');
        return;
      }
      const uid = firebaseUser.uid;
      const pid = sanitizeId(project.id);
      const path = `users/${uid}/savedProjects/${pid}`;
      const isSaved = savedProjects.some((s) => s.projectId === pid);
      try {
        if (isSaved) {
          await deleteDoc(doc(db, 'users', uid, 'savedProjects', pid));
          showToast(`Removed "${project.title}" from saved projects`, 'info');
        } else {
          await setDoc(doc(db, 'users', uid, 'savedProjects', pid), {
            projectId: pid,
            userId: uid,
            title: trimStr(project.title, 160),
            slug: sanitizeSlug(project.slug),
            savedAt: serverTimestamp(),
          });
          showToast(`Saved "${project.title}" to your account`, 'success');
        }
      } catch (error) {
        handleFirestoreError(
          error,
          isSaved ? OperationType.DELETE : OperationType.CREATE,
          path
        );
      }
    },
    [firebaseUser, savedProjects, showToast]
  );

  const setUserRole = useCallback(
    async (uid: string, role: UserRole) => {
      if (!firebaseUser || !isAdmin) return;
      if (uid === firebaseUser.uid && role !== 'admin') {
        showToast('You cannot demote your own admin account', 'warning');
        return;
      }
      try {
        await updateDoc(doc(db, 'users', uid), {
          role,
          updatedAt: serverTimestamp(),
        });
        if (role === 'admin') {
          await setDoc(doc(db, 'admins', uid), {
            uid,
            grantedBy: firebaseUser.uid,
            createdAt: serverTimestamp(),
          });
        } else {
          await deleteDoc(doc(db, 'admins', uid));
        }
        showToast(`Updated user role to ${role}`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [firebaseUser, isAdmin, showToast]
  );

  const saveProject = useCallback(
    async (input: Omit<Project, 'id'> & { id?: string }): Promise<Project> => {
      if (!firebaseUser || !isAdmin) {
        throw new Error('Admin authentication required');
      }
      const id = sanitizeId(input.id || `proj-${Date.now()}`);
      const existing = projects.find((p) => p.id === id);
      const saved: Project = { ...input, id, authorId: existing?.authorId || firebaseUser.uid };

      const payload = {
        slug: sanitizeSlug(saved.slug),
        title: trimStr(saved.title, 160),
        shortDescription: trimStr(saved.shortDescription, 400),
        detailedDescription: trimStr(saved.detailedDescription, 8000),
        categorySlug: trimStr(saved.categorySlug, 128),
        categoryName: trimStr(saved.categoryName, 128),
        difficulty: saved.difficulty,
        projectType: saved.projectType,
        technologies: saved.technologies.slice(0, 12).map((t) => trimStr(t, 64)),
        thumbnailUrl: trimStr(saved.thumbnailUrl, 500000),
        galleryImages: saved.galleryImages.slice(0, 6).map((g) => trimStr(g, 500000)),
        youtubeUrl: trimStr(saved.youtubeUrl, 500),
        youtubeTitle: trimStr(saved.youtubeTitle, 200),
        youtubeDuration: trimStr(saved.youtubeDuration, 32),
        youtubeViews: trimStr(saved.youtubeViews, 64),
        youtubeSummary: trimStr(saved.youtubeSummary, 1000),
        githubUrl: trimStr(saved.githubUrl, 500),
        liveDemoUrl: trimStr(saved.liveDemoUrl, 500),
        zipFileName: trimStr(saved.zipFileName, 200),
        archiveSize: trimStr(saved.archiveSize, 32),
        version: trimStr(saved.version, 32),
        license: trimStr(saved.license, 64),
        downloads: Math.max(0, Number(saved.downloads) || 0),
        publishedDate: trimStr(saved.publishedDate, 64),
        status: saved.status,
        featured: Boolean(saved.featured),
        requirements: trimStr(saved.requirements, 500),
        features: saved.features.slice(0, 12),
        installSteps: saved.installSteps.slice(0, 10),
        authorId: saved.authorId,
        updatedAt: serverTimestamp(),
      };

      try {
        if (existing) {
          await updateDoc(doc(db, 'projects', id), payload);
        } else {
          await setDoc(doc(db, 'projects', id), {
            ...payload,
            createdAt: serverTimestamp(),
          });
        }
        await pushActivity({
          icon: saved.status === 'Published' ? 'publish' : 'edit_note',
          iconTone: saved.status === 'Published' ? 'success' : 'warning',
          message: saved.status === 'Published' ? 'Published' : 'Saved draft',
          highlight: `${saved.title} ${saved.version}`,
        });
        return saved;
      } catch (error) {
        handleFirestoreError(
          error,
          existing ? OperationType.UPDATE : OperationType.CREATE,
          `projects/${id}`
        );
      }
    },
    [firebaseUser, isAdmin, projects, pushActivity]
  );

  const toggleProjectStatus = useCallback(
    async (id: string) => {
      if (!firebaseUser || !isAdmin) return;
      const proj = projects.find((p) => p.id === id);
      if (!proj) return;
      const nextStatus = proj.status === 'Published' ? 'Draft' : 'Published';
      const nextDate =
        nextStatus === 'Published' && proj.publishedDate === '—'
          ? formatTodayLabel()
          : proj.publishedDate;

      try {
        await updateDoc(doc(db, 'projects', id), {
          status: nextStatus,
          publishedDate: nextDate,
          updatedAt: serverTimestamp(),
        });
        await pushActivity({
          icon: nextStatus === 'Published' ? 'publish' : 'unpublished',
          iconTone: nextStatus === 'Published' ? 'success' : 'warning',
          message: nextStatus === 'Published' ? 'Published' : 'Unpublished',
          highlight: proj.title,
        });
        showToast(`${proj.title} marked as ${nextStatus}`, 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `projects/${id}`);
      }
    },
    [firebaseUser, isAdmin, projects, pushActivity, showToast]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      if (!firebaseUser || !isAdmin) return;
      try {
        await deleteDoc(doc(db, 'projects', id));
        const affected = playlists.filter((pl) => pl.projectIds.includes(id));
        await Promise.all(
          affected.map((pl) =>
            updateDoc(doc(db, 'playlists', pl.id), {
              projectIds: pl.projectIds.filter((pid) => pid !== id),
              updatedAt: serverTimestamp(),
            })
          )
        );
        showToast('Project deleted', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
      }
    },
    [firebaseUser, isAdmin, playlists, showToast]
  );

  const incrementDownloads = useCallback(
    async (projectId: string) => {
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, downloads: p.downloads + 1 } : p))
      );
      if (firebaseUser?.emailVerified) {
        try {
          await updateDoc(doc(db, 'projects', projectId), {
            downloads: increment(1),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}`);
        }
      }
    },
    [firebaseUser]
  );

  const createPlaylist = useCallback(
    async (input: Omit<Playlist, 'id'>): Promise<Playlist> => {
      if (!firebaseUser || !isAdmin) {
        throw new Error('Admin authentication required');
      }
      const id = sanitizeId(`pl-${Date.now()}`);
      const created: Playlist = { ...input, id };
      try {
        await setDoc(doc(db, 'playlists', id), {
          slug: sanitizeSlug(created.slug),
          title: trimStr(created.title, 160),
          badge: trimStr(created.badge, 64),
          description: trimStr(created.description, 600),
          stackLabel: trimStr(created.stackLabel, 128),
          coverUrl: trimStr(created.coverUrl, 500000),
          updatedLabel: trimStr(created.updatedLabel, 64),
          projectIds: created.projectIds.slice(0, 50),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await pushActivity({
          icon: 'playlist_add',
          iconTone: 'primary',
          message: 'Created playlist',
          highlight: created.title,
        });
        return created;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `playlists/${id}`);
      }
    },
    [firebaseUser, isAdmin, pushActivity]
  );

  const updatePlaylist = useCallback(
    async (playlist: Playlist) => {
      if (!firebaseUser || !isAdmin) return;
      try {
        await updateDoc(doc(db, 'playlists', playlist.id), {
          slug: sanitizeSlug(playlist.slug),
          title: trimStr(playlist.title, 160),
          badge: trimStr(playlist.badge, 64),
          description: trimStr(playlist.description, 600),
          stackLabel: trimStr(playlist.stackLabel, 128),
          coverUrl: trimStr(playlist.coverUrl, 500000),
          updatedLabel: trimStr(playlist.updatedLabel, 64),
          projectIds: playlist.projectIds.slice(0, 50),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `playlists/${playlist.id}`);
      }
    },
    [firebaseUser, isAdmin]
  );

  const deletePlaylist = useCallback(
    async (id: string) => {
      if (!firebaseUser || !isAdmin) return;
      try {
        await deleteDoc(doc(db, 'playlists', id));
        showToast('Playlist removed', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `playlists/${id}`);
      }
    },
    [firebaseUser, isAdmin, showToast]
  );

  const saveCategory = useCallback(
    async (input: Omit<Category, 'id'> & { id?: string }): Promise<Category> => {
      if (!firebaseUser || !isAdmin) {
        throw new Error('Admin authentication required');
      }
      const id = sanitizeId(input.id || `cat-${Date.now()}`);
      const exists = categories.some((c) => c.id === id);
      const saved: Category = { ...input, id };
      const payload = {
        slug: sanitizeSlug(saved.slug),
        name: trimStr(saved.name, 128),
        icon: trimStr(saved.icon, 64),
        accentColor: saved.accentColor,
        description: trimStr(saved.description, 400),
        baseCount: Math.max(0, Number(saved.baseCount) || 0),
        updatedAt: serverTimestamp(),
      };
      try {
        if (exists) {
          await updateDoc(doc(db, 'categories', id), payload);
        } else {
          await setDoc(doc(db, 'categories', id), {
            ...payload,
            createdAt: serverTimestamp(),
          });
        }
        return saved;
      } catch (error) {
        handleFirestoreError(
          error,
          exists ? OperationType.UPDATE : OperationType.CREATE,
          `categories/${id}`
        );
      }
    },
    [firebaseUser, isAdmin, categories]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      if (!firebaseUser || !isAdmin) return;
      try {
        await deleteDoc(doc(db, 'categories', id));
        showToast('Category deleted', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
      }
    },
    [firebaseUser, isAdmin, showToast]
  );

  const addFile = useCallback(
    async (input: Omit<VaultFile, 'id'>): Promise<VaultFile> => {
      if (!firebaseUser || !isAdmin) {
        throw new Error('Admin authentication required');
      }
      const id = sanitizeId(`file-${Date.now()}`);
      const created: VaultFile = { ...input, id, uploadedBy: firebaseUser.uid };
      try {
        await setDoc(doc(db, 'files', id), {
          name: trimStr(created.name, 255),
          type: created.type,
          size: trimStr(created.size, 32),
          sizeBytes: Math.max(0, Number(created.sizeBytes) || 0),
          projectTitle: trimStr(created.projectTitle, 160),
          uploadDate: trimStr(created.uploadDate, 64),
          uploadedBy: firebaseUser.uid,
          createdAt: serverTimestamp(),
        });
        await pushActivity({
          icon: 'upload_file',
          iconTone: 'primary',
          message: 'Uploaded',
          highlight: `${created.name} (${created.size})`,
        });
        return created;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `files/${id}`);
      }
    },
    [firebaseUser, isAdmin, pushActivity]
  );

  const deleteFile = useCallback(
    async (id: string) => {
      if (!firebaseUser || !isAdmin) return;
      try {
        await deleteDoc(doc(db, 'files', id));
        showToast('File deleted from storage', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `files/${id}`);
      }
    },
    [firebaseUser, isAdmin, showToast]
  );

  const updateSettings = useCallback(
    async (nextSettings: WebsiteSettings) => {
      if (!firebaseUser || !isAdmin) return;
      try {
        await setDoc(doc(db, 'settings', 'site'), {
          brandName: trimStr(nextSettings.brandName, 100),
          contactEmail: trimStr(nextSettings.contactEmail, 254),
          logoUrl: trimStr(nextSettings.logoUrl, 500000),
          description: trimStr(nextSettings.description, 600),
          youtubeUrl: trimStr(nextSettings.youtubeUrl, 300),
          githubUrl: trimStr(nextSettings.githubUrl, 300),
          metaTitleSuffix: trimStr(nextSettings.metaTitleSuffix, 160),
          metaDescription: trimStr(nextSettings.metaDescription, 400),
          updatedAt: serverTimestamp(),
        });
        showToast('Website settings saved', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'settings/site');
      }
    },
    [firebaseUser, isAdmin, showToast]
  );

  return (
    <VaultContext.Provider
      value={{
        authReady,
        signingIn,
        authError,
        clearAuthError,
        firebaseUser,
        userProfile,
        userEmail,
        userRole,
        isAuthenticated: Boolean(firebaseUser),
        isAdmin,
        catalogLoading,
        projects,
        playlists,
        categories,
        files,
        settings,
        activities,
        savedProjects,
        allUsers,
        toasts,
        showToast,
        dismissToast,
        signInWithGoogle,
        logout,
        updateDisplayName,
        toggleSaveProject,
        setUserRole,
        saveProject,
        toggleProjectStatus,
        deleteProject,
        incrementDownloads,
        createPlaylist,
        updatePlaylist,
        deletePlaylist,
        saveCategory,
        deleteCategory,
        addFile,
        deleteFile,
        updateSettings,
      }}
    >
      {children}
    </VaultContext.Provider>
  );
}

export function useVault(): VaultContextValue {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error('useVault must be used inside VaultProvider');
  return ctx;
}
