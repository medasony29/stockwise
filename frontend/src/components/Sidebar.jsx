import { useEffect, useState } from "react";
import { DEFAULT_LOW_STOCK_THRESHOLD, normalizeThreshold } from "../utils/inventory";
import {
  CloseIcon,
  DashboardIcon,
  HistoryIcon,
  InventoryIcon,
  LogoIcon,
  ProductsIcon,
  SlidersIcon,
} from "./Icons";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: DashboardIcon },
  { id: "products", label: "Products", icon: ProductsIcon },
  { id: "inventory", label: "Inventory", icon: InventoryIcon },
  { id: "history", label: "Stock History", icon: HistoryIcon },
];

export default function Sidebar({
  activePage,
  onNavigate,
  attentionCount,
  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,
  onThresholdChange,
  isOpen,
  onClose,
}) {
  const [draftThreshold, setDraftThreshold] = useState(
    String(lowStockThreshold)
  );

  useEffect(() => {
    setDraftThreshold(String(lowStockThreshold));
  }, [lowStockThreshold]);

  const handleSelect = (pageId) => {
    onNavigate(pageId);
    onClose();
  };

  const commitThreshold = (nextVal) => {
    const normalized = normalizeThreshold(nextVal);
    setDraftThreshold(String(normalized));
    if (onThresholdChange) {
      onThresholdChange(normalized);
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <div className="brand">
            <span className="brand-mark">
              <LogoIcon className="icon-md" />
            </span>
            <div>
              <h2 className="brand-name">StockWise</h2>
              <span className="brand-sub">Inventory Suite</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <CloseIcon className="icon-sm" />
          </button>
        </div>

        <p className="sidebar-label">MENU</p>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                type="button"
                className={`nav-item ${isActive ? "active" : ""}`}
                onClick={() => handleSelect(id)}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="nav-item-left">
                  <Icon className="icon-sm" />
                  <span>{label}</span>
                </span>
                {id === "inventory" && attentionCount > 0 && (
                  <span
                    className="nav-badge"
                    title={`${attentionCount} items need stock attention`}
                  >
                    {attentionCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-meta-card">
            <div className="sidebar-meta-header">
              <span className="sidebar-meta-title-wrap">
                <SlidersIcon className="icon-xs" />
                <span className="sidebar-meta-title">Low-Stock Alert</span>
              </span>
              {lowStockThreshold !== DEFAULT_LOW_STOCK_THRESHOLD && (
                <button
                  type="button"
                  className="threshold-reset-btn"
                  onClick={() => commitThreshold(DEFAULT_LOW_STOCK_THRESHOLD)}
                >
                  Reset
                </button>
              )}
            </div>

            <div className="threshold-control">
              <span className="sidebar-meta-text">Alert at ≤</span>
              <input
                type="number"
                min="1"
                max="999"
                step="1"
                className="threshold-input"
                value={draftThreshold}
                onChange={(e) => {
                  setDraftThreshold(e.target.value);
                  const num = Number(e.target.value);
                  if (Number.isInteger(num) && num >= 1 && num <= 999 && onThresholdChange) {
                    onThresholdChange(num);
                  }
                }}
                onBlur={() => commitThreshold(draftThreshold)}
                aria-label="Low-stock threshold units"
              />
              <span className="sidebar-meta-text">units</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
