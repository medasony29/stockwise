import {
  DEFAULT_LOW_STOCK_THRESHOLD,
  formatCurrency,
  formatDateTime,
} from "../utils/inventory";
import CategoryChart from "./CategoryChart";
import {
  AlertIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CurrencyIcon,
  LayersIcon,
  ProductsIcon,
} from "./Icons";
import InventoryOverview from "./InventoryOverview";
import StatCard from "./StatCard";
import { EmptyState, LoadingState } from "./StateViews";
import StatusBadge from "./StatusBadge";

const RECENT_LIMIT = 6;
const RECENT_MOVEMENTS_LIMIT = 5;

export default function DashboardView({
  products,
  movements = [],
  metrics,
  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,
  loading,
  movementsLoading,
  onNavigate,
}) {
  const recentProducts = products.slice(0, RECENT_LIMIT);
  const recentMovements = movements.slice(0, RECENT_MOVEMENTS_LIMIT);

  return (
    <div className="dashboard-stack">
      <section className="stats-grid">
        <StatCard
          label="Total Products"
          value={metrics.totalProducts}
          hint={`${metrics.categories.length} ${
            metrics.categories.length === 1 ? "category" : "categories"
          } in catalog`}
          icon={ProductsIcon}
          tone="blue"
        />
        <StatCard
          label="Total Stock Quantity"
          value={metrics.totalQuantity.toLocaleString("en-IN")}
          hint="Available units across all items"
          icon={LayersIcon}
          tone="indigo"
        />
        <StatCard
          label="Total Inventory Value"
          value={formatCurrency(metrics.totalValue)}
          hint="Live unit price × stock quantity"
          icon={CurrencyIcon}
          tone="emerald"
        />
        <StatCard
          label="Low-Stock Products"
          value={metrics.lowStockCount}
          hint={`Quantity ≤ ${lowStockThreshold} units · ${metrics.outOfStockCount} out of stock`}
          icon={AlertIcon}
          tone="amber"
        />
      </section>

      <div className="dashboard-analytics-grid">
        <InventoryOverview
          metrics={metrics}
          loading={loading}
          lowStockThreshold={lowStockThreshold}
          onViewInventory={() => onNavigate("inventory")}
        />
        <CategoryChart categories={metrics.categories} loading={loading} />
      </div>

      <section className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Recent Products</h2>
            <p className="panel-subtitle">
              {products.length > RECENT_LIMIT
                ? `Showing latest ${recentProducts.length} of ${products.length} products`
                : `Live catalog items (${products.length} total)`}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate("products")}
          >
            Manage Products
          </button>
        </div>

        {loading ? (
          <LoadingState />
        ) : recentProducts.length === 0 ? (
          <EmptyState
            title="No products in inventory"
            description="Your MongoDB catalog is currently empty. Add products to start tracking stock and value."
            action={
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate("products")}
              >
                Go to Products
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
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Stock Value</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentProducts.map((product) => (
                  <tr key={product._id}>
                    <td className="cell-strong">{product.name}</td>
                    <td>
                      <span className="sku-code">{product.sku}</span>
                    </td>
                    <td>{product.category}</td>
                    <td className="num-cell">{product.quantity}</td>
                    <td className="num-cell">{formatCurrency(product.price)}</td>
                    <td className="num-cell">
                      {formatCurrency(
                        (Number(product.quantity) || 0) *
                          (Number(product.price) || 0)
                      )}
                    </td>
                    <td>
                      <StatusBadge
                        quantity={product.quantity}
                        threshold={lowStockThreshold}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Recent Stock Movements</h2>
            <p className="panel-subtitle">
              Latest stock additions and reductions logged in MongoDB
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate("history")}
          >
            View All History
          </button>
        </div>

        {movementsLoading && recentMovements.length === 0 ? (
          <LoadingState message="Loading stock movements..." />
        ) : recentMovements.length === 0 ? (
          <EmptyState
            title="No stock movements recorded yet"
            description="Stock additions and reductions will appear here as inventory changes."
          />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Movement</th>
                  <th>Qty Change</th>
                  <th>Stock Level</th>
                </tr>
              </thead>
              <tbody>
                {recentMovements.map((mov) => {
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
                        {isAddition ? `+${mov.quantityChange}` : `−${mov.quantityChange}`}
                      </td>
                      <td className="num-cell">
                        {mov.previousQuantity} → {mov.newQuantity}
                      </td>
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
