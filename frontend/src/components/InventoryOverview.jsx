import { DEFAULT_LOW_STOCK_THRESHOLD } from "../utils/inventory";
import { EmptyState, LoadingState } from "./StateViews";

const DONUT_RADIUS = 50;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export default function InventoryOverview({
  metrics,
  loading,
  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,
  onViewInventory,
}) {
  const total = metrics.totalProducts;

  const segments = [
    {
      key: "in_stock",
      label: "In Stock",
      hint: `More than ${lowStockThreshold} units`,
      count: metrics.inStockCount,
      tone: "success",
      color: "#16a34a",
    },
    {
      key: "low_stock",
      label: "Low Stock",
      hint: `1 to ${lowStockThreshold} units`,
      count: metrics.lowStockCount,
      tone: "warning",
      color: "#f59e0b",
    },
    {
      key: "out_of_stock",
      label: "Out of Stock",
      hint: "0 units available",
      count: metrics.outOfStockCount,
      tone: "danger",
      color: "#dc2626",
    },
  ];

  const getPercent = (count) => {
    if (!total) return 0;
    return Math.round((count / total) * 100);
  };

  let accumulatedOffset = 0;
  const donutArcs =
    total > 0
      ? segments
          .filter((seg) => seg.count > 0)
          .map((seg) => {
            const length = (seg.count / total) * DONUT_CIRCUMFERENCE;
            const arc = {
              ...seg,
              dashArray: `${length} ${DONUT_CIRCUMFERENCE - length}`,
              dashOffset: -accumulatedOffset,
            };
            accumulatedOffset += length;
            return arc;
          })
      : [];

  return (
    <section className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Inventory Overview</h2>
          <p className="panel-subtitle">
            Stock distribution across {total}{" "}
            {total === 1 ? "product" : "products"} (threshold ≤{" "}
            {lowStockThreshold})
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onViewInventory}
        >
          Open Inventory
        </button>
      </div>

      {loading && total === 0 ? (
        <LoadingState message="Calculating inventory overview..." />
      ) : total === 0 ? (
        <EmptyState
          title="No inventory data yet"
          description="Stock health metrics will appear automatically once products are added."
        />
      ) : (
        <div className="overview-chart-layout">
          <div className="donut-wrap" aria-label="Stock distribution donut chart">
            <svg viewBox="0 0 132 132" className="donut-svg" role="img">
              <circle
                cx="66"
                cy="66"
                r={DONUT_RADIUS}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="16"
              />
              {donutArcs.map((arc) => (
                <circle
                  key={arc.key}
                  cx="66"
                  cy="66"
                  r={DONUT_RADIUS}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth="16"
                  strokeDasharray={arc.dashArray}
                  strokeDashoffset={arc.dashOffset}
                  transform="rotate(-90 66 66)"
                />
              ))}
            </svg>
            <div className="donut-center">
              <span className="donut-center-value">{total}</span>
              <span className="donut-center-label">Products</span>
            </div>
          </div>

          <div className="overview-list">
            {segments.map((seg) => {
              const pct = getPercent(seg.count);
              return (
                <div key={seg.key} className="overview-row">
                  <div className="overview-row-left">
                    <span className={`overview-dot overview-dot-${seg.tone}`} />
                    <div>
                      <p className="overview-row-label">{seg.label}</p>
                      <p className="overview-row-hint">{seg.hint}</p>
                    </div>
                  </div>
                  <div className="overview-row-right">
                    <span className="overview-count">{seg.count}</span>
                    <span className="overview-pct">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
