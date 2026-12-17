import { useMemo, useState } from "react";
import { formatCurrency } from "../utils/inventory";
import ConfirmDialog from "./ConfirmDialog";
import {
  CloseIcon,
  EditIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "./Icons";
import ProductModal from "./ProductModal";
import { EmptyState, LoadingState } from "./StateViews";
import StatusBadge from "./StatusBadge";

export default function ProductsView({
  products,
  loading,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [editingProduct, setEditingProduct] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const categories = useMemo(() => {
    const set = new Set();
    for (const product of products) {
      if (product.category?.trim()) {
        set.add(product.category.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category?.trim().toLowerCase() ===
          selectedCategory.toLowerCase();

      if (!matchesCategory) return false;
      if (!query) return true;

      const nameMatch = product.name?.toLowerCase().includes(query);
      const skuMatch = product.sku?.toLowerCase().includes(query);
      return nameMatch || skuMatch;
    });
  }, [products, searchQuery, selectedCategory]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCategory !== "All";

  const openAddModal = () => {
    setModalMode("add");
    setEditingProduct(null);
    setModalError("");
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setModalMode("edit");
    setEditingProduct(product);
    setModalError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setModalError("");
  };

  const handleModalSubmit = async (payload) => {
    setSubmitting(true);
    setModalError("");
    try {
      if (modalMode === "edit" && editingProduct) {
        await onUpdateProduct(editingProduct._id, payload);
      } else {
        await onCreateProduct(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setModalError(err.message || "Unable to save product.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteProduct(deleteTarget);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
  };

  return (
    <div className="view-stack">
      <section className="panel-card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <div className="search-input-wrap">
              <SearchIcon className="icon-xs search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search by product name or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products by name or SKU"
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

            <select
              className="filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="toolbar-actions">
            <span className="result-count">
              Showing {filteredProducts.length} of {products.length}
            </span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openAddModal}
            >
              <PlusIcon className="icon-xs" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading product catalog..." />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products added yet"
            description="Add your first product to start tracking inventory in MongoDB."
            action={
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={openAddModal}
              >
                <PlusIcon className="icon-xs" />
                <span>Add Product</span>
              </button>
            }
          />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            title="No matching products"
            description="Try a different name, SKU, or category filter."
            action={
              hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={clearFilters}
                >
                  Reset Filters
                </button>
              )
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
                  <th>Price</th>
                  <th>Total Value</th>
                  <th>Status</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const totalValue =
                    (Number(product.quantity) || 0) *
                    (Number(product.price) || 0);
                  return (
                    <tr key={product._id}>
                      <td className="cell-strong">{product.name}</td>
                      <td>
                        <span className="sku-code">{product.sku}</span>
                      </td>
                      <td>{product.category}</td>
                      <td>{product.quantity}</td>
                      <td>{formatCurrency(product.price)}</td>
                      <td>{formatCurrency(totalValue)}</td>
                      <td>
                        <StatusBadge quantity={product.quantity} />
                      </td>
                      <td className="td-actions">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="action-btn action-edit"
                            onClick={() => openEditModal(product)}
                            title={`Edit ${product.name}`}
                          >
                            <EditIcon className="icon-xs" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="action-btn action-delete"
                            onClick={() => setDeleteTarget(product)}
                            title={`Delete ${product.name}`}
                          >
                            <TrashIcon className="icon-xs" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ProductModal
        isOpen={modalOpen}
        mode={modalMode}
        initialProduct={editingProduct}
        categories={categories}
        isSubmitting={submitting}
        serverError={modalError}
        onClose={closeModal}
        onSubmit={handleModalSubmit}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Product"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}" (SKU: ${deleteTarget.sku})? This will permanently remove it from MongoDB.`
            : ""
        }
        confirmLabel="Delete Product"
        isProcessing={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
