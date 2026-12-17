import { MenuIcon, RefreshIcon } from "./Icons";

const PAGE_META = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Overview of your inventory health, stock value, and recent products.",
  },
  products: {
    title: "Products Management",
    subtitle: "Create, edit, search, filter, and manage your product catalog.",
  },
  inventory: {
    title: "Inventory Management",
    subtitle: "Monitor stock availability, low-stock warnings, and out-of-stock items.",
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
          title="Refresh inventory data"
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
