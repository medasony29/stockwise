import {
  CloseIcon,
  DashboardIcon,
  InventoryIcon,
  LogoIcon,
  ProductsIcon,
} from "./Icons";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: DashboardIcon },
  { id: "products", label: "Products", icon: ProductsIcon },
  { id: "inventory", label: "Inventory", icon: InventoryIcon },
];

export default function Sidebar({
  activePage,
  onNavigate,
  attentionCount,
  isOpen,
  onClose,
}) {
  const handleSelect = (pageId) => {
    onNavigate(pageId);
    onClose();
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
            <p className="sidebar-meta-title">Stock Threshold</p>
            <p className="sidebar-meta-text">Low stock alert at ≤ 10 units</p>
          </div>
        </div>
      </aside>
    </>
  );
}
