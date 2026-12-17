import { CheckCircleIcon, CloseIcon, XCircleIcon } from "./Icons";

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          <span className="toast-icon">
            {toast.type === "error" ? (
              <XCircleIcon className="icon-sm" />
            ) : (
              <CheckCircleIcon className="icon-sm" />
            )}
          </span>
          <span className="toast-message">{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <CloseIcon className="icon-xs" />
          </button>
        </div>
      ))}
    </div>
  );
}
