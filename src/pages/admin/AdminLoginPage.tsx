import { SafeImage } from '../../components/SafeImage';
import { Link, useRouter } from '../../context/RouterContext';
import { useVault } from '../../context/VaultContext';

export function AdminLoginPage() {
  const {
    settings,
    signingIn,
    authError,
    clearAuthError,
    isAuthenticated,
    isAdmin,
    userEmail,
    signInWithGoogle,
    logout,
  } = useVault();
  const { navigate } = useRouter();

  const handleGoogleLogin = async () => {
    const result = await signInWithGoogle();
    if (result?.role === 'admin') {
      navigate('/admin');
    }
  };

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col items-center justify-center p-gutter-md">
      <main className="w-full max-w-md rounded-lg bg-surface-container border border-outline-variant p-8 flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-3">
          <SafeImage
            src={settings.logoUrl}
            alt={`${settings.brandName} logo`}
            className="w-12 h-12 rounded-md object-cover border border-outline-variant"
            fallbackIcon="terminal"
          />
          <div>
            <h1 className="font-headline text-headline-md text-on-surface">
              {settings.brandName} Admin Studio
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Sign in with your Google account to continue.
            </p>
          </div>
        </div>

        {isAuthenticated && isAdmin ? (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-md bg-success-container text-on-success-container flex items-center gap-3">
              <span className="material-symbols-outlined" aria-hidden="true">
                verified_user
              </span>
              <div className="min-w-0">
                <p className="font-label text-label-md">Admin Session Active</p>
                <p className="font-mono text-mono-sm truncate">{userEmail}</p>
              </div>
            </div>
            <Link
              to="/admin"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-inverse-primary transition-colors duration-state-change"
            >
              <span>Enter Admin Studio</span>
            </Link>
          </div>
        ) : isAuthenticated && !isAdmin ? (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-md bg-error-container text-on-error-container flex items-start gap-3">
              <span className="material-symbols-outlined shrink-0 mt-0.5" aria-hidden="true">
                gpp_maybe
              </span>
              <div className="min-w-0">
                <p className="font-label text-label-md">Admin Access Required</p>
                <p className="font-body text-body-sm mt-1">
                  Signed in as <span className="font-mono">{userEmail}</span>. This account does not
                  have admin privileges.
                </p>
              </div>
            </div>

            <Link
              to="/account"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline"
            >
              <span>Go to My Account</span>
            </Link>

            <button
              type="button"
              onClick={async () => {
                await logout();
                await handleGoogleLogin();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-inverse-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                switch_account
              </span>
              <span>Switch Google Account</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-md bg-error-container text-on-error-container flex items-start gap-2.5 text-left"
              >
                <span className="material-symbols-outlined shrink-0 mt-0.5 text-title-md" aria-hidden="true">
                  error
                </span>
                <p className="font-body text-body-sm flex-1 leading-relaxed break-words">
                  {authError}
                </p>
                <button
                  type="button"
                  onClick={clearAuthError}
                  aria-label="Dismiss error"
                  className="shrink-0 opacity-80 hover:opacity-100 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-inverse-primary disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change cursor-pointer"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.98h5.27c-.23 1.24-.94 2.29-2 2.99v2.48h3.23c1.89-1.74 2.97-4.3 2.97-7.35 0-.7-.06-1.39-.18-2.06z"
                />
                <path
                  fill="currentColor"
                  d="M12.18 21c2.7 0 4.96-.89 6.62-2.42l-3.23-2.48c-.9.6-2.04.96-3.39.96-2.61 0-4.82-1.76-5.61-4.13H3.24v2.56C4.89 18.77 8.27 21 12.18 21z"
                />
                <path
                  fill="currentColor"
                  d="M6.57 12.93c-.2-.6-.31-1.24-.31-1.93s.11-1.33.31-1.93V6.51H3.24A8.99 8.99 0 0 0 2.18 11c0 1.45.35 2.83 1.06 4.49l3.33-2.56z"
                />
                <path
                  fill="currentColor"
                  d="M12.18 6.94c1.47 0 2.79.51 3.83 1.5l2.87-2.87C17.13 3.94 14.88 3 12.18 3 8.27 3 4.89 5.23 3.24 8.51l3.33 2.56c.79-2.37 3-4.13 5.61-4.13z"
                />
              </svg>
              <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
            </button>
          </div>
        )}

        <div className="pt-4 border-t border-outline-variant text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Return to public library</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
