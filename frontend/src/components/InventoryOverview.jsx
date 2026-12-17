import { EmptyState, LoadingState } from "./StateViews";

export default function InventoryOverview({
  metrics,
  loading,
  onViewInventory,
}) {
  const total = metrics.totalProducts;

  const segments = [
    {
      key: "in_stock",
      label: "In Stock",
      hint: "More than 10 units",
      count: metrics.inStockCount,
      tone: "success",
    },
    {
      key: "low_stock",
      label: "Low Stock",
      hint: "1 to 10 units",
      count: metrics.lowStockCount,
      tone: "warning",
    },
    {
      key: "out_of_stock",
      label: "Out of Stock",
      hint: "0 units available",
      count: metrics.outOfStockCount,
      tone: "danger",
    },
  ];

  const getPercent = (count) => {
    if (!total) return 0;
    return Math.round((count / total) * 100);
  };

  return (
    <section className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Inventory Overview</h2>
          <p className="panel-subtitle">
            Stock health distribution across all {total} products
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
        <div className="overview-body">
          <div className="health-bar" aria-label="Stock health distribution bar">
            {total === 0 ? (
              <div className="health-bar-empty" />
            ) : (
              segments.map((seg) => {
                const widthPct = (seg.count / total) * 100;
                if (widthPct <= 0) return null;
                return (
                  <div
                    key={seg.key}
                    className={`health-segment health-${seg.tone}`}
                    style={{ width: `${widthPct}%` }}
                    title={`${seg.label}: ${seg.count} (${getPercent(seg.count)}%)`}
                  />
                );
              })
            )}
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
