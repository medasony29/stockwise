import { useState } from "react";
import { formatCurrency } from "../utils/inventory";
import { EmptyState, LoadingState } from "./StateViews";

const BAR_COLORS = [
  "#2563eb",
  "#4f46e5",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#64748b",
];

export default function CategoryChart({ categories = [], loading }) {
  const [metricMode, setMetricMode] = useState("value");

  const sortedCategories = [...categories].sort((a, b) =>
    metricMode === "value" ? b.value - a.value : b.quantity - a.quantity
  );

  const maxMetric = sortedCategories.reduce((max, item) => {
    const val = metricMode === "value" ? item.value : item.quantity;
    return val > max ? val : max;
  }, 0);

  return (
    <section className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Category Breakdown</h2>
          <p className="panel-subtitle">
            Live distribution across {categories.length}{" "}
            {categories.length === 1 ? "category" : "categories"}
          </p>
        </div>

        <div className="segmented-control" role="group" aria-label="Category chart metric">
          <button
            type="button"
            className={`segmented-btn ${metricMode === "value" ? "active" : ""}`}
            onClick={() => setMetricMode("value")}
          >
            By Value
          </button>
          <button
            type="button"
            className={`segmented-btn ${metricMode === "quantity" ? "active" : ""}`}
            onClick={() => setMetricMode("quantity")}
          >
            By Units
          </button>
        </div>
      </div>

      {loading && sortedCategories.length === 0 ? (
        <LoadingState message="Loading category distribution..." />
      ) : sortedCategories.length === 0 ? (
        <EmptyState
          title="No categories to chart"
          description="Category analytics will populate automatically from your products."
        />
      ) : (
        <div className="category-chart-list">
          {sortedCategories.map((cat, index) => {
            const metricVal = metricMode === "value" ? cat.value : cat.quantity;
            const widthPct =
              maxMetric > 0 ? Math.max((metricVal / maxMetric) * 100, 3) : 0;
            const color = BAR_COLORS[index % BAR_COLORS.length];

            return (
              <div key={cat.name} className="category-bar-item">
                <div className="category-bar-meta">
                  <div className="category-bar-title-group">
                    <span
                      className="category-swatch"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    />
                    <span className="category-name">{cat.name}</span>
                    <span className="category-count-pill">
                      {cat.count} {cat.count === 1 ? "item" : "items"}
                    </span>
                  </div>
                  <span className="category-metric-value">
                    {metricMode === "value"
                      ? formatCurrency(cat.value)
                      : `${cat.quantity.toLocaleString("en-IN")} units`}
                  </span>
                </div>

                <div className="category-bar-track">
                  <div
                    className="category-bar-fill"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
