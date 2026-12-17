import { AlertIcon, CloseIcon } from "./Icons";

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isProcessing = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
      <div className="modal-card modal-card-sm">
        <div className="modal-header">
          <div className="confirm-header-group">
            <span className="confirm-icon-wrap">
              <AlertIcon className="icon-sm" />
            </span>
            <h3 id="confirm-dialog-title" className="modal-title">
              {title}
            </h3>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={isProcessing}
            aria-label="Close dialog"
          >
            <CloseIcon className="icon-sm" />
          </button>
        </div>

        <p className="confirm-message">{message}</p>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isProcessing}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
