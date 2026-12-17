import { DEFAULT_LOW_STOCK_THRESHOLD, getStockStatus } from "../utils/inventory";

export default function StatusBadge({
  quantity,
  threshold = DEFAULT_LOW_STOCK_THRESHOLD,
}) {
  const status = getStockStatus(quantity, threshold);

  return (
    <span className={`status-badge status-${status.variant}`}>
      <span className="status-dot" aria-hidden="true" />
      {status.label}
    </span>
  );
}
