import { useEffect, useState } from "react";
import { CloseIcon } from "./Icons";

export default function StockMovementModal({
  isOpen,
  products = [],
  initialProduct = null,
  isSubmitting = false,
  serverError = "",
  onClose,
  onSubmit,
}) {
  const [productId, setProductId] = useState("");
  const [movementType, setMovementType] = useState("IN");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setProductId(initialProduct?._id || products[0]?._id || "");
    setMovementType("IN");
    setQuantity("");
    setNote("");
    setFieldErrors({});
  }, [isOpen, initialProduct, products]);

  if (!isOpen) return null;

  const selectedProduct = products.find((p) => p._id === productId) || null;
  const parsedQty = Number(quantity);
  const validPreviewQty =
    quantity !== "" && Number.isInteger(parsedQty) && parsedQty > 0
      ? parsedQty
      : 0;

  const projectedStock = selectedProduct
    ? movementType === "IN"
      ? selectedProduct.quantity + validPreviewQty
      : selectedProduct.quantity - validPreviewQty
    : null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = {};

    if (!productId) {
      errors.productId = "Please select a product.";
    }

    if (quantity === "") {
      errors.quantity = "Quantity is required.";
    } else if (!Number.isFinite(parsedQty) || !Number.isInteger(parsedQty) || parsedQty <= 0) {
      errors.quantity = "Enter a positive whole number.";
    } else if (
      movementType === "OUT" &&
      selectedProduct &&
      parsedQty > selectedProduct.quantity
    ) {
      errors.quantity = `Cannot reduce more than available stock (${selectedProduct.quantity} units).`;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    await onSubmit({
      productId,
      movementType,
      quantity: parsedQty,
      note: note.trim(),
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movement-modal-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h3 id="movement-modal-title" className="modal-title">
              Record Stock Movement
            </h3>
            <p className="modal-subtitle">
              Add or remove stock units and log an entry in Stock Movement History.
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close movement modal"
          >
            <CloseIcon className="icon-sm" />
          </button>
        </div>

        {serverError && (
          <div className="form-alert" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="product-form" noValidate>
          <div className="form-group">
            <label htmlFor="movement-product" className="form-label">
              Product <span className="required-mark">*</span>
            </label>
            <select
              id="movement-product"
              className={`form-input ${fieldErrors.productId ? "input-error" : ""}`}
              value={productId}
              onChange={(e) => {
                setProductId(e.target.value);
                setFieldErrors((prev) => ({ ...prev, productId: "" }));
              }}
              disabled={isSubmitting}
            >
              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.name} ({product.sku}) — {product.quantity} in stock
                </option>
              ))}
            </select>
            {fieldErrors.productId && (
              <p className="field-error">{fieldErrors.productId}</p>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <span className="form-label">
                Movement Type <span className="required-mark">*</span>
              </span>
              <div className="movement-type-toggle" role="group" aria-label="Movement type">
                <button
                  type="button"
                  className={`type-option ${movementType === "IN" ? "active-in" : ""}`}
                  onClick={() => setMovementType("IN")}
                  disabled={isSubmitting}
                >
                  + Stock In
                </button>
                <button
                  type="button"
                  className={`type-option ${movementType === "OUT" ? "active-out" : ""}`}
                  onClick={() => setMovementType("OUT")}
                  disabled={isSubmitting}
                >
                  − Stock Out
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="movement-quantity" className="form-label">
                Quantity <span className="required-mark">*</span>
              </label>
              <input
                id="movement-quantity"
                type="number"
                min="1"
                step="1"
                className={`form-input ${fieldErrors.quantity ? "input-error" : ""}`}
                placeholder="Enter units"
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, quantity: "" }));
                }}
                disabled={isSubmitting}
              />
              {fieldErrors.quantity && (
                <p className="field-error">{fieldErrors.quantity}</p>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="movement-note" className="form-label">
              Note (Optional)
            </label>
            <input
              id="movement-note"
              type="text"
              maxLength={240}
              className="form-input"
              placeholder={
                movementType === "IN"
                  ? "e.g. Supplier restock shipment"
                  : "e.g. Customer order or damaged units"
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          {selectedProduct && (
            <div className="movement-preview-box">
              <span>
                Current stock: <strong>{selectedProduct.quantity}</strong> units
              </span>
              <span>
                Projected stock:{" "}
                <strong
                  className={projectedStock < 0 ? "delta-out" : "cell-strong"}
                >
                  {projectedStock}
                </strong>{" "}
                units
              </span>
            </div>
          )}

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Recording..." : "Save Movement"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
