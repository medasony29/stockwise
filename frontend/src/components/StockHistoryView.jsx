import { useMemo, useState } from "react";
import { formatDateTime } from "../utils/inventory";
import { ArrowDownIcon, ArrowUpIcon, CloseIcon, SearchIcon } from "./Icons";
import { EmptyState, LoadingState } from "./StateViews";

export default function StockHistoryView({ movements = [], loading }) {
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const summary = useMemo(() => {
    let inCount = 0;
    let outCount = 0;
    let totalAdded = 0;
    let totalRemoved = 0;

    for (const mov of movements) {
      if (mov.movementType === "IN") {
        inCount += 1;
        totalAdded += Number(mov.quantityChange) || 0;
      } else {
        outCount += 1;
        totalRemoved += Number(mov.quantityChange) || 0;
      }
    }

    return {
      total: movements.length,
      inCount,
      outCount,
      totalAdded,
      totalRemoved,
    };
  }, [movements]);

  const filteredMovements = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return movements.filter((mov) => {
      if (typeFilter !== "ALL" && mov.movementType !== typeFilter) {
        return false;
      }
      if (!query) return true;
      return (
        mov.productName?.toLowerCase().includes(query) ||
        mov.sku?.toLowerCase().includes(query) ||
        mov.note?.toLowerCase().includes(query)
      );
    });
  }, [movements, typeFilter, searchQuery]);

  const tabs = [
    { id: "ALL", label: "All Movements", count: summary.total },
    { id: "IN", label: "Stock In", count: summary.inCount },
    { id: "OUT", label: "Stock Out", count: summary.outCount },
  ];

  return (
    <div className="view-stack">
      <section className="inventory-summary-strip">
        <div className="summary-pill">
          <span className="summary-pill-label">Total Logged Movements</span>
          <strong className="summary-pill-value">{summary.total}</strong>
        </div>
        <div className="summary-pill summary-pill-success">
          <span className="summary-pill-label">Units Added (Stock In)</span>
          <strong className="summary-pill-value">
            +{summary.totalAdded.toLocaleString("en-IN")}
          </strong>
        </div>
        <div className="summary-pill summary-pill-danger">
          <span className="summary-pill-label">Units Removed (Stock Out)</span>
          <strong className="summary-pill-value">
            −{summary.totalRemoved.toLocaleString("en-IN")}
          </strong>
        </div>
      </section>

      <section className="panel-card">
        <div className="toolbar">
          <div className="status-tabs" role="tablist" aria-label="Filter by movement type">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={typeFilter === tab.id}
                className={`status-tab ${typeFilter === tab.id ? "active" : ""}`}
                onClick={() => setTypeFilter(tab.id)}
              >
                <span>{tab.label}</span>
                <span className="status-tab-count">{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="search-input-wrap inventory-search">
            <SearchIcon className="icon-xs search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search product, SKU, or note..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search stock movements"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery("")}
                aria-label="Clear movement search"
              >
                <CloseIcon className="icon-xs" />
              </button>
            )}
          </div>
        </div>

        {loading && movements.length === 0 ? (
          <LoadingState message="Loading stock movement history..." />
        ) : movements.length === 0 ? (
          <EmptyState
            title="No stock movements recorded yet"
            description="Stock additions and reductions are automatically recorded whenever products are created, updated, adjusted, or removed."
          />
        ) : filteredMovements.length === 0 ? (
          <EmptyState
            title="No matching stock movements"
            description="Try clearing your search query or switching the movement type filter."
            action={
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setTypeFilter("ALL");
                  setSearchQuery("");
                }}
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Type</th>
                  <th>Quantity Change</th>
                  <th>Before → After</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {filteredMovements.map((mov) => {
                  const isAddition = mov.movementType === "IN";
                  return (
                    <tr key={mov._id}>
                      <td className="muted-cell">
                        {formatDateTime(mov.createdAt)}
                      </td>
                      <td className="cell-strong">{mov.productName}</td>
                      <td>
                        <span className="sku-code">{mov.sku}</span>
                      </td>
                      <td>
                        <span
                          className={`movement-badge ${
                            isAddition ? "movement-in" : "movement-out"
                          }`}
                        >
                          {isAddition ? (
                            <ArrowUpIcon className="icon-xs" />
                          ) : (
                            <ArrowDownIcon className="icon-xs" />
                          )}
                          <span>{isAddition ? "Stock In" : "Stock Out"}</span>
                        </span>
                      </td>
                      <td
                        className={`num-cell cell-strong ${
                          isAddition ? "delta-in" : "delta-out"
                        }`}
                      >
                        {isAddition
                          ? `+${mov.quantityChange}`
                          : `−${mov.quantityChange}`}
                      </td>
                      <td className="num-cell">
                        {mov.previousQuantity} → {mov.newQuantity}
                      </td>
                      <td className="note-cell">{mov.note || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
