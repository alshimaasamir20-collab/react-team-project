import { useState } from "react";
import { createProduct } from "../api/products.api";
import "./AddProduct.css";

const initialForm = {
  name: "",
  shortDescription: "",
  description: "",
  price: "",
  discountPrice: "",
  stock: "",
  sku: "",
  category: "electronics",
  subcategory: "",
  brand: "",
  featured: false,
  active: true,
};

export default function AddProduct() {
  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState([]);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((previous) => ({ ...previous, [name]: "" }));
    setMessage("");
  }

  function handleImages(event) {
    const files = Array.from(event.target.files);
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    const availableSlots = 5 - images.length;

    if (availableSlots <= 0) {
      setErrors((previous) => ({
        ...previous,
        images: "You can upload a maximum of 5 images.",
      }));
      event.target.value = "";
      return;
    }

    const validFiles = files.filter((file) => validTypes.includes(file.type));

    const selectedFiles = validFiles.slice(0, availableSlots);

    const newImages = selectedFiles.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setImages((previous) => [...previous, ...newImages]);

    if (files.some((file) => !validTypes.includes(file.type))) {
      setErrors((previous) => ({
        ...previous,
        images: "Only JPG, PNG, and WEBP images are allowed.",
      }));
    } else if (files.length > availableSlots) {
      setErrors((previous) => ({
        ...previous,
        images: "You can upload a maximum of 5 images.",
      }));
    } else {
      setErrors((previous) => ({ ...previous, images: "" }));
    }

    event.target.value = "";
  }

  function removeImage(index) {
    setImages((previous) => {
      URL.revokeObjectURL(previous[index].url);
      return previous.filter((_, i) => i !== index);
    });

    setErrors((previous) => ({ ...previous, images: "" }));
  }

  function addTag() {
    const value = tagInput.trim();
    if (!value) return;

    const exists = tags.some(
      (tag) => tag.toLowerCase() === value.toLowerCase(),
    );

    if (!exists) {
      setTags((previous) => [...previous, value]);
    }

    setTagInput("");
  }

  function handleTagKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      addTag();
    }
  }

  function removeTag(index) {
    setTags((previous) => previous.filter((_, i) => i !== index));
  }

  function validateForm() {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Product name is required.";
    }

    if (form.shortDescription.trim().length < 10) {
      newErrors.shortDescription = "Enter at least 10 characters.";
    }

    if (form.description.trim().length < 20) {
      newErrors.description = "Enter at least 20 characters.";
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0
    ) {
      newErrors.price = "Enter a valid price.";
    }

    if (
      form.discountPrice !== "" &&
      (!Number.isFinite(Number(form.discountPrice)) ||
        Number(form.discountPrice) < 0 ||
        Number(form.discountPrice) >= Number(form.price))
    ) {
      newErrors.discountPrice = "Discount must be lower than the price.";
    }

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      newErrors.stock = "Enter a valid whole stock quantity.";
    }

    if (!form.sku.trim()) {
      newErrors.sku = "SKU is required.";
    }

    if (!form.brand.trim()) {
      newErrors.brand = "Brand is required.";
    }

    if (!form.category.trim()) {
      newErrors.category = "Category is required.";
    }

    if (images.length === 0) {
      newErrors.images = "Please upload at least one image.";
    }

    if (images.length > 5) {
      newErrors.images = "You can upload a maximum of 5 images.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (loading || !validateForm()) return;

    try {
      setLoading(true);

      const productData = new FormData();

      productData.append("name", form.name.trim());
      productData.append("shortDescription", form.shortDescription.trim());
      productData.append("description", form.description.trim());
      productData.append("price", String(Number(form.price)));
      productData.append("stock", String(Number(form.stock)));
      productData.append("category", form.category);
      productData.append("featured", String(form.featured));
      productData.append("isActive", String(form.active));

      if (form.discountPrice !== "") {
        productData.append("discountPrice", String(Number(form.discountPrice)));
      }

      if (form.sku.trim()) {
        productData.append("sku", form.sku.trim());
      }

      if (form.subcategory.trim()) {
        productData.append("subcategory", form.subcategory.trim());
      }

      if (form.brand.trim()) {
        productData.append("brand", form.brand.trim());
      }

      images.forEach(({ file }) => {
        productData.append("images", file);
      });

      // productData.append("tags", JSON.stringify(tags));
      tags.forEach((tag) => { productData.append("tags[]", tag);  });

      const response = await createProduct(productData);
      const result = response.data;

      setMessage(result.message || "Product created successfully!");

      images.forEach(({ url }) => URL.revokeObjectURL(url));

      setImages([]);
      setTags([]);
      setTagInput("");
      setForm({ ...initialForm });
      setErrors({});
    } catch (error) {
      const status = error.response?.status;
      const responseData = error.response?.data;

      if (status === 401) {
        setMessage("Please log in to continue.");
      } else if (status === 403) {
        setMessage("Admin access is required to create products.");
      } else {
        setMessage(
          responseData?.errors?.join(" | ") ||
            responseData?.message ||
            "Could not create the product. Please try again.",
        );
      }

      console.error("Create product error:", responseData || error);
    } finally {
      setLoading(false);
    }
  }

  function handleCancel() {
    images.forEach(({ url }) => URL.revokeObjectURL(url));

    setImages([]);
    setTags([]);
    setTagInput("");
    setForm({ ...initialForm });
    setErrors({});
    setMessage("");
  }

  return (
    <main className="add-product-page">
      <header className="product-hero">
        <button
          type="button"
          className="back-button"
          onClick={() => window.history.back()}
        >
          <ArrowLeftIcon />
          Back to products
        </button>

        <div className="hero-content">
          <div className="hero-main">
            <span className="hero-icon">
              <BoxIcon />
            </span>

            <div>
              <p className="eyebrow">CREATE PRODUCT</p>
              <h1>Launch a polished product entry</h1>
            </div>
          </div>

          <div className="hero-status">
            <span className="status-label">
              {loading ? "SAVING..." : "READY"}
            </span>
            <p>Create, validate, and save with one click.</p>
          </div>
        </div>

        <p className="header-description">
          Add products with validation, image previews, multi-upload support,
          and smooth UX.
        </p>
      </header>

      {message && (
        <div className="product-message" role="status" aria-live="polite">
          {message}
        </div>
      )}

      <form className="product-layout" onSubmit={handleSubmit}>
        <section className="product-card gallery-card">
          <div className="card-heading">
            <span className="heading-icon">
              <ImageIcon />
            </span>

            <div>
              <h2>Gallery</h2>
              <p className="muted">
                Upload multiple images and preview instantly.
              </p>
            </div>
          </div>

          {images.length > 0 && (
            <div className="image-grid">
              {images.map((image, index) => (
                <figure className="image-preview" key={image.url}>
                  <div className="image-frame">
                    <img src={image.url} alt={`Product ${index + 1}`} />

                    <button
                      type="button"
                      className="remove-image"
                      onClick={() => removeImage(index)}
                      aria-label={`Remove image ${index + 1}`}
                    >
                      ×
                    </button>
                  </div>

                  <figcaption>IMAGE {index + 1}</figcaption>
                </figure>
              ))}
            </div>
          )}

          <label className="upload-area">
            <span className="upload-icon">
              <ImageIcon />
            </span>
            <strong>Upload images</strong>
            <span className="muted">PNG, JPG, WEBP • maximum 5 images</span>

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={handleImages}
              disabled={images.length >= 5 || loading}
            />
          </label>

          {errors.images && <p className="field-error">{errors.images}</p>}

          <div className="image-tip">
            <strong>Product images</strong>
            <p>Upload at least one image. You can add up to five images.</p>
          </div>
        </section>

        <section className="product-card">
          <div className="form-fields">
            <Field label="Product Name" error={errors.name}>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. iPhone 16 Pro"
              />
            </Field>

            <Field label="Short Description" error={errors.shortDescription}>
              <input
                name="shortDescription"
                value={form.shortDescription}
                onChange={handleChange}
                placeholder="Minimum 10 characters"
              />
            </Field>

            <Field label="Description" error={errors.description}>
              <textarea
                name="description"
                rows="4"
                value={form.description}
                onChange={handleChange}
                placeholder="Minimum 20 characters"
              />
            </Field>

            <div className="field-row">
              <Field label="Price" error={errors.price}>
                <input
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                />
              </Field>

              <Field label="Discount Price" error={errors.discountPrice}>
                <input
                  name="discountPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.discountPrice}
                  onChange={handleChange}
                />
              </Field>
            </div>

            <div className="field-row">
              <Field label="Stock" error={errors.stock}>
                <input
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                />
              </Field>

              <Field label="SKU" error={errors.sku}>
                <input name="sku" value={form.sku} onChange={handleChange} />
              </Field>
            </div>

            <div className="field-row">
              <Field label="Category" error={errors.category}>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  <option value="electronics">electronics</option>
                  <option value="fashion">fashion</option>
                  <option value="home">home</option>
                  <option value="beauty">beauty</option>
                  <option value="sports">sports</option>
                  <option value="books">books</option>
                </select>
              </Field>

              <Field label="Subcategory">
                <input
                  name="subcategory"
                  value={form.subcategory}
                  onChange={handleChange}
                />
              </Field>
            </div>

            <Field label="Brand" error={errors.brand}>
              <input name="brand" value={form.brand} onChange={handleChange} />
            </Field>

            <div className="tags-box">
              <label htmlFor="tag-input">Tags</label>

              <div className="tags-input-row">
                <input
                  id="tag-input"
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder="Type a tag and press +"
                />

                <button
                  type="button"
                  className="tag-add"
                  onClick={addTag}
                  aria-label="Add tag"
                >
                  +
                </button>
              </div>

              {tags.length > 0 && (
                <ul className="tag-list">
                  {tags.map((tag, index) => (
                    <li key={tag} className="tag-chip">
                      {tag}

                      <button
                        type="button"
                        onClick={() => removeTag(index)}
                        aria-label={`Remove tag ${tag}`}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <p className="muted tags-hint">
                Add one or more tags to organize the product.
              </p>
            </div>

            <div className="toggle-row">
              <label className="toggle-pill">
                <input
                  type="checkbox"
                  name="featured"
                  checked={form.featured}
                  onChange={handleChange}
                />
                Featured
              </label>

              <label className="toggle-pill">
                <input
                  type="checkbox"
                  name="active"
                  checked={form.active}
                  onChange={handleChange}
                />
                Active
              </label>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="button-secondary"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="button-primary"
                disabled={loading}
              >
                {loading ? "Creating..." : "Create Product"}
              </button>
            </div>
          </div>
        </section>
      </form>
    </main>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="form-field">
      <label>{label}</label>
      {children}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function ArrowLeftIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  );
}

function BoxIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
      <path d="M3.3 7.5L12 12.5l8.7-5M12 22V12.5" />
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7" />
      <path d="M16 5h6M19 2v6" />
      <circle cx="9" cy="9" r="1.5" />
      <path d="M21 15l-4.5-4.5L6 21" />
    </svg>
  );
}
