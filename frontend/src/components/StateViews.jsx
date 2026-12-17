import { LogoIcon } from "./Icons";

export function LoadingState({ message = "Loading inventory data..." }) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p className="state-title">{message}</p>
      <p className="state-subtitle">Syncing with StockWise API</p>
    </div>
  );
}

export function EmptyState({
  title = "No products found",
  description = "Add your first product or adjust your active filters.",
  action,
}) {
  return (
    <div className="state-box">
      <span className="empty-icon-wrap">
        <LogoIcon className="icon-md" />
      </span>
      <p className="state-title">{title}</p>
      <p className="state-subtitle">{description}</p>
      {action && <div className="state-action">{action}</div>}
    </div>
  );
}
