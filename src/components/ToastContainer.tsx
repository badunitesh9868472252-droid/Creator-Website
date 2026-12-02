import { useVault } from '../context/VaultContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useVault();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const toneStyles =
          toast.tone === 'error'
            ? 'border-error bg-surface-container text-error'
            : toast.tone === 'warning'
              ? 'border-warning bg-surface-container text-warning'
              : toast.tone === 'info'
                ? 'border-secondary bg-surface-container text-secondary'
                : 'border-success bg-surface-container text-success';

        const iconName =
          toast.tone === 'error'
            ? 'error'
            : toast.tone === 'warning'
              ? 'warning'
              : toast.tone === 'info'
                ? 'info'
                : 'check_circle';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-md border shadow-lg ${toneStyles}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                {iconName}
              </span>
              <span className="font-body text-body-md text-on-surface truncate">
                {toast.message}
              </span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-outline hover:text-on-surface cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
