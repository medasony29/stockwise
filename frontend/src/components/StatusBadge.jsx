import { getStockStatus } from "../utils/inventory";

export default function StatusBadge({ quantity }) {
  const status = getStockStatus(quantity);

  return (
    <span className={`status-badge status-${status.variant}`}>
      <span className="status-dot" aria-hidden="true" />
      {status.label}
    </span>
  );
}
