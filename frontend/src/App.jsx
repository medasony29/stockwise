import { useCallback, useEffect, useMemo, useState } from "react";
import "./App.css";
import DashboardView from "./components/DashboardView";
import InventoryView from "./components/InventoryView";
import ProductsView from "./components/ProductsView";
import Sidebar from "./components/Sidebar";
import StockHistoryView from "./components/StockHistoryView";
import ToastContainer from "./components/ToastContainer";
import Topbar from "./components/Topbar";
import {
  createProduct,
  deleteProduct,
  getProducts,
  getStockMovements,
  recordStockMovement,
  updateProduct,
} from "./services/productApi";
import {
  computeInventoryMetrics,
  getStoredLowStockThreshold,
  saveLowStockThreshold,
} from "./utils/inventory";

function App() {
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [movementsLoading, setMovementsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [lowStockThreshold, setLowStockThreshold] = useState(() =>
    getStoredLowStockThreshold()
  );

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

  const handleThresholdChange = useCallback((nextThreshold) => {
    const saved = saveLowStockThreshold(nextThreshold);
    setLowStockThreshold(saved);
  }, []);

  const loadAllData = useCallback(
    async ({ isManualRefresh = false, silent = false } = {}) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else if (!silent) {
        setLoading(true);
        setMovementsLoading(true);
      }
      setError("");

      try {
        const [productsData, movementsData] = await Promise.all([
          getProducts(),
          getStockMovements(),
        ]);
        setProducts(Array.isArray(productsData) ? productsData : []);
        setMovements(Array.isArray(movementsData) ? movementsData : []);
        if (isManualRefresh) {
          addToast("Inventory and movement history synced.", "success");
        }
      } catch (err) {
        const message = err.message || "Unable to fetch inventory data.";
        setError(message);
        if (isManualRefresh) {
          addToast(message, "error");
        }
      } finally {
        if (!silent) {
          setLoading(false);
          setMovementsLoading(false);
        }
        setRefreshing(false);
      }
    },
    [addToast]
  );

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleCreateProduct = useCallback(
    async (payload) => {
      try {
        const created = await createProduct(payload);
        await loadAllData({ silent: true });
        addToast(`Added "${created.name}" to inventory.`, "success");
      } catch (err) {
        addToast(err.message || "Failed to add product.", "error");
        throw err;
      }
    },
    [addToast, loadAllData]
  );

  const handleUpdateProduct = useCallback(
    async (id, payload) => {
      try {
        const updated = await updateProduct(id, payload);
        await loadAllData({ silent: true });
        addToast(`Updated "${updated.name}".`, "success");
      } catch (err) {
        addToast(err.message || "Failed to update product.", "error");
        throw err;
      }
    },
    [addToast, loadAllData]
  );

  const handleDeleteProduct = useCallback(
    async (product) => {
      try {
        await deleteProduct(product._id);
        await loadAllData({ silent: true });
        addToast(`Deleted "${product.name}".`, "success");
      } catch (err) {
        addToast(err.message || "Failed to delete product.", "error");
        throw err;
      }
    },
    [addToast, loadAllData]
  );

  // Full validated PUT payload matching backend extractProductPayload requirements
  const handleAdjustStock = useCallback(
    async (product, nextQuantity) => {
      try {
        const updated = await updateProduct(product._id, {
          name: product.name,
          sku: product.sku,
          category: product.category,
          quantity: nextQuantity,
          price: product.price,
        });
        await loadAllData({ silent: true });
        addToast(
          `Stock for "${updated.name}" updated to ${updated.quantity} units.`,
          "success"
        );
      } catch (err) {
        addToast(err.message || "Failed to update stock.", "error");
      }
    },
    [addToast, loadAllData]
  );

  const handleRecordMovement = useCallback(
    async (payload) => {
      try {
        const result = await recordStockMovement(payload);
        await loadAllData({ silent: true });
        const actionLabel =
          payload.movementType === "IN" ? "Added" : "Removed";
        addToast(
          `${actionLabel} ${payload.quantity} units for "${result.product.name}".`,
          "success"
        );
      } catch (err) {
        addToast(err.message || "Failed to record stock movement.", "error");
        throw err;
      }
    },
    [addToast, loadAllData]
  );

  const metrics = useMemo(
    () => computeInventoryMetrics(products, lowStockThreshold),
    [products, lowStockThreshold]
  );

  const renderPage = () => {
    if (activePage === "products") {
      return (
        <ProductsView
          products={products}
          loading={loading}
          lowStockThreshold={lowStockThreshold}
          onCreateProduct={handleCreateProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onNotify={addToast}
        />
      );
    }

    if (activePage === "inventory") {
      return (
        <InventoryView
          products={products}
          metrics={metrics}
          loading={loading}
          lowStockThreshold={lowStockThreshold}
          onAdjustStock={handleAdjustStock}
          onRecordMovement={handleRecordMovement}
          onNotify={addToast}
        />
      );
    }

    if (activePage === "history") {
      return (
        <StockHistoryView
          movements={movements}
          loading={movementsLoading}
        />
      );
    }

    return (
      <DashboardView
        products={products}
        movements={movements}
        metrics={metrics}
        lowStockThreshold={lowStockThreshold}
        loading={loading}
        movementsLoading={movementsLoading}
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
        lowStockThreshold={lowStockThreshold}
        onThresholdChange={handleThresholdChange}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="main-workspace">
        <Topbar
          activePage={activePage}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onRefresh={() => loadAllData({ isManualRefresh: true })}
          isRefreshing={refreshing}
        />

        <main className="main-content">
          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => loadAllData({ isManualRefresh: true })}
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
