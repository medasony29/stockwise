import {
  AlertIcon,
  CurrencyIcon,
  LayersIcon,
  ProductsIcon,
} from "./Icons";
import CategoryChart from "./CategoryChart";
import InventoryOverview from "./InventoryOverview";
import StatCard from "./StatCard";
import { EmptyState, LoadingState } from "./StateViews";
import StatusBadge from "./StatusBadge";
import { formatCurrency, LOW_STOCK_THRESHOLD } from "../utils/inventory";

const RECENT_LIMIT = 6;

export default function DashboardView({
  products,
  metrics,
  loading,
  onNavigate,
}) {
  const recentProducts = products.slice(0, RECENT_LIMIT);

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
          hint={`Quantity ≤ ${LOW_STOCK_THRESHOLD} units · ${metrics.outOfStockCount} out of stock`}
          icon={AlertIcon}
          tone="amber"
        />
      </section>

      <div className="dashboard-analytics-grid">
        <InventoryOverview
          metrics={metrics}
          loading={loading}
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
                    <td>{product.quantity}</td>
                    <td>{formatCurrency(product.price)}</td>
                    <td>
                      {formatCurrency(
                        (Number(product.quantity) || 0) *
                          (Number(product.price) || 0)
                      )}
                    </td>
                    <td>
                      <StatusBadge quantity={product.quantity} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
