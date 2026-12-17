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

function getMetricValue(cat, mode) {
  if (mode === "quantity") return cat.quantity;
  if (mode === "count") return cat.count;
  return cat.value;
}

export default function CategoryChart({ categories = [], loading }) {
  const [metricMode, setMetricMode] = useState("value");

  const sortedCategories = [...categories].sort(
    (a, b) => getMetricValue(b, metricMode) - getMetricValue(a, metricMode)
  );

  const totalMetric = sortedCategories.reduce(
    (sum, item) => sum + getMetricValue(item, metricMode),
    0
  );

  const maxMetric = sortedCategories.reduce((max, item) => {
    const val = getMetricValue(item, metricMode);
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
            Value
          </button>
          <button
            type="button"
            className={`segmented-btn ${metricMode === "quantity" ? "active" : ""}`}
            onClick={() => setMetricMode("quantity")}
          >
            Units
          </button>
          <button
            type="button"
            className={`segmented-btn ${metricMode === "count" ? "active" : ""}`}
            onClick={() => setMetricMode("count")}
          >
            Products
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
            const metricVal = getMetricValue(cat, metricMode);
            const widthPct =
              maxMetric > 0 ? Math.max((metricVal / maxMetric) * 100, 4) : 0;
            const sharePct =
              totalMetric > 0 ? Math.round((metricVal / totalMetric) * 100) : 0;
            const color = BAR_COLORS[index % BAR_COLORS.length];

            let formattedMetric = formatCurrency(cat.value);
            if (metricMode === "quantity") {
              formattedMetric = `${cat.quantity.toLocaleString("en-IN")} units`;
            } else if (metricMode === "count") {
              formattedMetric = `${cat.count} ${
                cat.count === 1 ? "product" : "products"
              }`;
            }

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
                    <span className="category-count-pill">{sharePct}%</span>
                  </div>
                  <span className="category-metric-value">
                    {formattedMetric}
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
