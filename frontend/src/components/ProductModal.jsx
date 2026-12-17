import { useEffect, useState } from "react";
import { CloseIcon } from "./Icons";

const EMPTY_FORM = {
  name: "",
  sku: "",
  category: "",
  quantity: "",
  price: "",
};

function validateForm(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = "Product name is required.";
  }
  if (!values.sku.trim()) {
    errors.sku = "SKU is required.";
  }
  if (!values.category.trim()) {
    errors.category = "Category is required.";
  }

  if (values.quantity === "" || values.quantity === null) {
    errors.quantity = "Quantity is required.";
  } else {
    const qty = Number(values.quantity);
    if (!Number.isFinite(qty) || qty < 0 || !Number.isInteger(qty)) {
      errors.quantity = "Quantity must be a whole number (0 or greater).";
    }
  }

  if (values.price === "" || values.price === null) {
    errors.price = "Price is required.";
  } else {
    const price = Number(values.price);
    if (!Number.isFinite(price) || price < 0) {
      errors.price = "Price must be a number (0 or greater).";
    }
  }

  return errors;
}

export default function ProductModal({
  isOpen,
  mode = "add",
  initialProduct = null,
  categories = [],
  isSubmitting = false,
  serverError = "",
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;

    if (mode === "edit" && initialProduct) {
      setValues({
        name: initialProduct.name ?? "",
        sku: initialProduct.sku ?? "",
        category: initialProduct.category ?? "",
        quantity: String(initialProduct.quantity ?? 0),
        price: String(initialProduct.price ?? 0),
      });
    } else {
      setValues(EMPTY_FORM);
    }
    setFieldErrors({});
  }, [isOpen, mode, initialProduct]);

  if (!isOpen) return null;

  const handleChange = (field) => (event) => {
    const nextValue = event.target.value;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    await onSubmit({
      name: values.name.trim(),
      sku: values.sku.trim(),
      category: values.category.trim(),
      quantity: Number(values.quantity),
      price: Number(values.price),
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h3 id="product-modal-title" className="modal-title">
              {mode === "edit" ? "Edit Product" : "Add New Product"}
            </h3>
            <p className="modal-subtitle">
              {mode === "edit"
                ? "Update product details and save changes to MongoDB."
                : "Enter product details to add it to your inventory."}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close product form"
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
            <label htmlFor="product-name" className="form-label">
              Product Name <span className="required-mark">*</span>
            </label>
            <input
              id="product-name"
              type="text"
              className={`form-input ${fieldErrors.name ? "input-error" : ""}`}
              placeholder="e.g. Mechanical Keyboard"
              value={values.name}
              onChange={handleChange("name")}
              disabled={isSubmitting}
            />
            {fieldErrors.name && (
              <p className="field-error">{fieldErrors.name}</p>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="product-sku" className="form-label">
                SKU <span className="required-mark">*</span>
              </label>
              <input
                id="product-sku"
                type="text"
                className={`form-input ${fieldErrors.sku ? "input-error" : ""}`}
                placeholder="e.g. KB-204"
                value={values.sku}
                onChange={handleChange("sku")}
                disabled={isSubmitting}
              />
              {fieldErrors.sku && (
                <p className="field-error">{fieldErrors.sku}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="product-category" className="form-label">
                Category <span className="required-mark">*</span>
              </label>
              <input
                id="product-category"
                type="text"
                list="existing-category-options"
                className={`form-input ${
                  fieldErrors.category ? "input-error" : ""
                }`}
                placeholder="e.g. Electronics"
                value={values.category}
                onChange={handleChange("category")}
                disabled={isSubmitting}
              />
              <datalist id="existing-category-options">
                {categories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
              {fieldErrors.category && (
                <p className="field-error">{fieldErrors.category}</p>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="product-quantity" className="form-label">
                Quantity <span className="required-mark">*</span>
              </label>
              <input
                id="product-quantity"
                type="number"
                min="0"
                step="1"
                className={`form-input ${
                  fieldErrors.quantity ? "input-error" : ""
                }`}
                placeholder="0"
                value={values.quantity}
                onChange={handleChange("quantity")}
                disabled={isSubmitting}
              />
              {fieldErrors.quantity && (
                <p className="field-error">{fieldErrors.quantity}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="product-price" className="form-label">
                Price (₹) <span className="required-mark">*</span>
              </label>
              <input
                id="product-price"
                type="number"
                min="0"
                step="0.01"
                className={`form-input ${fieldErrors.price ? "input-error" : ""}`}
                placeholder="0.00"
                value={values.price}
                onChange={handleChange("price")}
                disabled={isSubmitting}
              />
              {fieldErrors.price && (
                <p className="field-error">{fieldErrors.price}</p>
              )}
            </div>
          </div>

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
              {isSubmitting
                ? mode === "edit"
                  ? "Saving..."
                  : "Adding..."
                : mode === "edit"
                ? "Save Changes"
                : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
