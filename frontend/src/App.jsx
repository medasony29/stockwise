import { useCallback, useEffect, useMemo, useState } from "react";
import "./App.css";
import DashboardView from "./components/DashboardView";
import InventoryView from "./components/InventoryView";
import ProductsView from "./components/ProductsView";
import Sidebar from "./components/Sidebar";
import ToastContainer from "./components/ToastContainer";
import Topbar from "./components/Topbar";
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from "./services/productApi";
import { computeInventoryMetrics } from "./utils/inventory";

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3500);
    },
    [dismissToast]
  );

  const loadProducts = useCallback(
    async ({ isManualRefresh = false, silent = false } = {}) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else if (!silent) {
        setLoading(true);
      }
      setError("");

      try {
        const data = await getProducts();
        setProducts(Array.isArray(data) ? data : []);
        if (isManualRefresh) {
          addToast("Inventory synced with database.", "success");
        }
      } catch (err) {
        const message = err.message || "Unable to fetch products.";
        setError(message);
        if (isManualRefresh) {
          addToast(message, "error");
        }
      } finally {
        if (!silent) {
          setLoading(false);
        }
        setRefreshing(false);
      }
    },
    [addToast]
  );

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleCreateProduct = useCallback(
    async (payload) => {
      try {
        const created = await createProduct(payload);
        await loadProducts({ silent: true });
        addToast(`Added "${created.name}" to inventory.`, "success");
      } catch (err) {
        addToast(err.message || "Failed to add product.", "error");
        throw err;
      }
    },
    [addToast, loadProducts]
  );

  const handleUpdateProduct = useCallback(
    async (id, payload) => {
      try {
        const updated = await updateProduct(id, payload);
        await loadProducts({ silent: true });
        addToast(`Updated "${updated.name}".`, "success");
      } catch (err) {
        addToast(err.message || "Failed to update product.", "error");
        throw err;
      }
    },
    [addToast, loadProducts]
  );

  const handleDeleteProduct = useCallback(
    async (product) => {
      try {
        await deleteProduct(product._id);
        await loadProducts({ silent: true });
        addToast(`Deleted "${product.name}".`, "success");
      } catch (err) {
        addToast(err.message || "Failed to delete product.", "error");
        throw err;
      }
    },
    [addToast, loadProducts]
  );

  const handleAdjustStock = useCallback(
    async (product, nextQuantity) => {
      try {
        const updated = await updateProduct(product._id, {
          quantity: nextQuantity,
        });
        await loadProducts({ silent: true });
        addToast(
          `Stock for "${updated.name}" updated to ${updated.quantity} units.`,
          "success"
        );
      } catch (err) {
        addToast(err.message || "Failed to update stock.", "error");
      }
    },
    [addToast, loadProducts]
  );

  const metrics = useMemo(() => computeInventoryMetrics(products), [products]);

  const renderPage = () => {
    if (activePage === "products") {
      return (
        <ProductsView
          products={products}
          loading={loading}
          onCreateProduct={handleCreateProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
        />
      );
    }

    if (activePage === "inventory") {
      return (
        <InventoryView
          products={products}
          metrics={metrics}
          loading={loading}
          onAdjustStock={handleAdjustStock}
        />
      );
    }

    return (
      <DashboardView
        products={products}
        metrics={metrics}
        loading={loading}
        onNavigate={setActivePage}
      />
    );
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        attentionCount={metrics.attentionCount}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="main-workspace">
        <Topbar
          activePage={activePage}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onRefresh={() => loadProducts({ isManualRefresh: true })}
          isRefreshing={refreshing}
        />

        <main className="main-content">
          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => loadProducts({ isManualRefresh: true })}
              >
                Retry
              </button>
            </div>
          )}

          {renderPage()}
        </main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
