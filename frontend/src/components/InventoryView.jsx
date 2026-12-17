import { useEffect, useMemo, useState } from "react";
import { exportProductsToCsv } from "../utils/csvExport";
import {
  DEFAULT_LOW_STOCK_THRESHOLD,
  formatCurrency,
  getStockStatus,
} from "../utils/inventory";
import { CloseIcon, DownloadIcon, PlusIcon, SearchIcon } from "./Icons";
import { EmptyState, LoadingState } from "./StateViews";
import StatusBadge from "./StatusBadge";
import StockMovementModal from "./StockMovementModal";

function QuickStockControl({ product, isUpdating, onSaveQuantity }) {
  const [draft, setDraft] = useState(String(product.quantity));

  useEffect(() => {
    setDraft(String(product.quantity));
  }, [product.quantity]);

  const parsedDraft = Number(draft);
  const isValidDraft =
    draft !== "" &&
    Number.isFinite(parsedDraft) &&
    parsedDraft >= 0 &&
    Number.isInteger(parsedDraft);
  const isDirty = isValidDraft && parsedDraft !== product.quantity;

  const handleStep = async (delta) => {
    const nextQty = Math.max(0, Number(product.quantity) + delta);
    if (nextQty === product.quantity) return;
    await onSaveQuantity(product, nextQty);
  };

  const handleApply = async (event) => {
    event.preventDefault();
    if (!isDirty) return;
    await onSaveQuantity(product, parsedDraft);
  };

  return (
    <form className="stock-adjust-form" onSubmit={handleApply}>
      <div className="stepper-group">
        <button
          type="button"
          className="stepper-btn"
          onClick={() => handleStep(-1)}
          disabled={isUpdating || product.quantity <= 0}
          aria-label={`Decrease stock for ${product.name}`}
          title="Decrease by 1"
        >
          −
        </button>
        <input
          type="number"
          min="0"
          step="1"
          className={`stepper-input ${!isValidDraft ? "input-error" : ""}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={isUpdating}
          aria-label={`Stock quantity for ${product.name}`}
        />
        <button
          type="button"
          className="stepper-btn"
          onClick={() => handleStep(1)}
          disabled={isUpdating}
          aria-label={`Increase stock for ${product.name}`}
          title="Increase by 1"
        >
          +
        </button>
      </div>

      {isDirty && (
        <button
          type="submit"
          className="btn btn-primary btn-xs"
          disabled={isUpdating}
        >
          {isUpdating ? "..." : "Save"}
        </button>
      )}
    </form>
  );
}

export default function InventoryView({
  products,
  metrics,
  loading,
  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,
  onAdjustStock,
  onRecordMovement,
  onNotify,
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [movementModalOpen, setMovementModalOpen] = useState(false);
  const [movementProduct, setMovementProduct] = useState(null);
  const [recordingMovement, setRecordingMovement] = useState(false);
  const [movementError, setMovementError] = useState("");

  const filterTabs = [
    { id: "all", label: "All Items", count: metrics.totalProducts },
    { id: "in_stock", label: "In Stock", count: metrics.inStockCount },
    { id: "low_stock", label: "Low Stock", count: metrics.lowStockCount },
    {
      id: "out_of_stock",
      label: "Out of Stock",
      count: metrics.outOfStockCount,
    },
  ];

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return products.filter((product) => {
      const status = getStockStatus(product.quantity, lowStockThreshold);
      if (statusFilter !== "all" && status.key !== statusFilter) {
        return false;
      }

      if (!query) return true;
      return (
        product.name?.toLowerCase().includes(query) ||
        product.sku?.toLowerCase().includes(query) ||
        product.category?.toLowerCase().includes(query)
      );
    });
  }, [products, statusFilter, searchQuery, lowStockThreshold]);

  const handleSaveQuantity = async (product, nextQuantity) => {
    setUpdatingId(product._id);
    try {
      await onAdjustStock(product, nextQuantity);
    } finally {
      setUpdatingId(null);
    }
  };

  const openMovementModal = (product = null) => {
    setMovementProduct(product);
    setMovementError("");
    setMovementModalOpen(true);
  };

  const handleMovementSubmit = async (payload) => {
    setRecordingMovement(true);
    setMovementError("");
    try {
      await onRecordMovement(payload);
      setMovementModalOpen(false);
    } catch (err) {
      setMovementError(err.message || "Unable to record stock movement.");
    } finally {
      setRecordingMovement(false);
    }
  };

  const handleExportCsv = () => {
    if (filteredProducts.length === 0) return;
    const filename = exportProductsToCsv(
      filteredProducts,
      lowStockThreshold,
      "stockwise-stock-levels"
    );
    if (onNotify) {
      onNotify(
        `Exported ${filteredProducts.length} ${
          filteredProducts.length === 1 ? "item" : "items"
        } to ${filename}.`,
        "success"
      );
    }
  };

  return (
    <div className="view-stack">
      <section className="inventory-summary-strip">
        <div className="summary-pill summary-pill-success">
          <span className="summary-pill-label">
            In Stock (&gt; {lowStockThreshold})
          </span>
          <strong className="summary-pill-value">{metrics.inStockCount}</strong>
        </div>
        <div className="summary-pill summary-pill-warning">
          <span className="summary-pill-label">
            Low Stock (1–{lowStockThreshold})
          </span>
          <strong className="summary-pill-value">{metrics.lowStockCount}</strong>
        </div>
        <div className="summary-pill summary-pill-danger">
          <span className="summary-pill-label">Out of Stock (0)</span>
          <strong className="summary-pill-value">{metrics.outOfStockCount}</strong>
        </div>
      </section>

      <section className="panel-card">
        <div className="toolbar">
          <div className="status-tabs" role="tablist" aria-label="Filter by stock status">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.id}
                className={`status-tab ${
                  statusFilter === tab.id ? "active" : ""
                }`}
                onClick={() => setStatusFilter(tab.id)}
              >
                <span>{tab.label}</span>
                <span className="status-tab-count">{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="toolbar-actions">
            <div className="search-input-wrap inventory-search">
              <SearchIcon className="icon-xs search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search name, SKU, or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search inventory items"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  <CloseIcon className="icon-xs" />
                </button>
              )}
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleExportCsv}
              disabled={filteredProducts.length === 0}
              title="Export filtered inventory to CSV"
            >
              <DownloadIcon className="icon-xs" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openMovementModal(null)}
              disabled={products.length === 0}
            >
              <PlusIcon className="icon-xs" />
              <span>Record Movement</span>
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading stock levels..." />
        ) : products.length === 0 ? (
          <EmptyState
            title="No inventory items found"
            description="Add products in the Products section to monitor stock levels."
          />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            title="No items in this stock filter"
            description="Switch stock status tabs or clear your search query."
            action={
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setStatusFilter("all");
                  setSearchQuery("");
                }}
              >
                Show All Items
              </button>
            }
          />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Available Stock</th>
                  <th>Stock Value</th>
                  <th>Status</th>
                  <th>Quick Adjust</th>
                  <th className="th-actions">Movement</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const status = getStockStatus(
                    product.quantity,
                    lowStockThreshold
                  );
                  const rowHighlight =
                    status.key === "out_of_stock"
                      ? "row-out-of-stock"
                      : status.key === "low_stock"
                      ? "row-low-stock"
                      : "";
                  const stockValue =
                    (Number(product.quantity) || 0) *
                    (Number(product.price) || 0);

                  return (
                    <tr key={product._id} className={rowHighlight}>
                      <td className="cell-strong">{product.name}</td>
                      <td>
                        <span className="sku-code">{product.sku}</span>
                      </td>
                      <td>{product.category}</td>
                      <td className="num-cell">
                        <span className="stock-qty-text">
                          {product.quantity} units
                        </span>
                      </td>
                      <td className="num-cell">{formatCurrency(stockValue)}</td>
                      <td>
                        <StatusBadge
                          quantity={product.quantity}
                          threshold={lowStockThreshold}
                        />
                      </td>
                      <td>
                        <QuickStockControl
                          product={product}
                          isUpdating={updatingId === product._id}
                          onSaveQuantity={handleSaveQuantity}
                        />
                      </td>
                      <td className="td-actions">
                        <button
                          type="button"
                          className="action-btn action-edit"
                          onClick={() => openMovementModal(product)}
                        >
                          <span>Adjust</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <StockMovementModal
        isOpen={movementModalOpen}
        products={products}
        initialProduct={movementProduct}
        isSubmitting={recordingMovement}
        serverError={movementError}
        onClose={() => {
          if (!recordingMovement) {
            setMovementModalOpen(false);
            setMovementError("");
          }
        }}
        onSubmit={handleMovementSubmit}
      />
    </div>
  );
}
