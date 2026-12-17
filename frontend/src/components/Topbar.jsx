import { MenuIcon, RefreshIcon } from "./Icons";

const PAGE_META = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Live overview of inventory health, stock value, and recent activity.",
  },
  products: {
    title: "Products Management",
    subtitle: "Create, edit, search, filter, and export your product catalog.",
  },
  inventory: {
    title: "Inventory Management",
    subtitle: "Monitor stock availability, low-stock warnings, and record adjustments.",
  },
  history: {
    title: "Stock Movement History",
    subtitle: "Audit trail of stock additions, reductions, and catalog changes.",
  },
};

export default function Topbar({
  activePage,
  onOpenMenu,
  onRefresh,
  isRefreshing,
}) {
  const meta = PAGE_META[activePage] || PAGE_META.dashboard;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <MenuIcon className="icon-md" />
        </button>
        <div>
          <h1 className="topbar-title">{meta.title}</h1>
          <p className="topbar-subtitle">{meta.subtitle}</p>
        </div>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Sync products and movements from MongoDB"
        >
          <RefreshIcon className={`icon-xs ${isRefreshing ? "spin" : ""}`} />
          <span>{isRefreshing ? "Syncing..." : "Refresh"}</span>
        </button>
        <div className="user-avatar" title="StockWise Admin">
          S
        </div>
      </div>
    </header>
  );
}
