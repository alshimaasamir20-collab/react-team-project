import { useState } from "react";
import { createProduct } from "../api/products.api";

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

/* ---------- Shared Tailwind class strings ---------- */

const card =
  "min-w-0 rounded-[20px] border border-[#e5e7eb] bg-white p-[18px] shadow-[0_4px_18px_rgb(31_41_55/4%)] min-[521px]:p-6 dark:border-[#31564c] dark:bg-[#1b3b33]";

const muted = "text-sm leading-[1.6] text-[#64748b] dark:text-[#cbd5d1]";
const mutedSm = "text-[13px] leading-[1.6] text-[#64748b] dark:text-[#cbd5d1]";

const control =
  "w-full min-w-0 rounded-xl border border-[#e5e7eb] bg-white px-3.5 py-3 text-sm text-[#1f2937] placeholder:text-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#187a63] dark:border-[#31564c] dark:bg-[#123c35] dark:text-[#f9fafb]";

const iconBox =
  "grid shrink-0 place-items-center bg-[#e8f4ef] text-[#187a63] dark:bg-[#234d41]";

const actionButton =
  "flex-1 cursor-pointer rounded-xl px-[22px] py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 min-[521px]:flex-none";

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

      tags.forEach((tag) => {
        productData.append("tags[]", tag);
      });

      // const response = await createProduct(productData);
      // const result = response.data;

      // setMessage(result.message || "Product created successfully!");
       await createProduct(productData);

      setMessage("Product created successfully!");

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
    <main className="min-h-screen bg-[#fffdf7] p-[18px] font-[Arial,sans-serif] text-[#1f2937] min-[851px]:p-8 dark:bg-[#102a25] dark:text-[#f9fafb]">
      <header className="mb-6 rounded-3xl border border-[#e5e7eb] bg-[linear-gradient(135deg,#ffffff,#e8f4ef)] px-7 py-[26px] shadow-[0_4px_18px_rgb(31_41_55/4%)] dark:border-[#31564c] dark:bg-[linear-gradient(135deg,#123c35,#1b3b33)]">
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e5e7eb] bg-white px-4 py-2 text-[13px] font-semibold text-[#1f2937] hover:border-[#187a63] hover:text-[#187a63] dark:border-[#31564c] dark:bg-[#1b3b33] dark:text-[#f9fafb] dark:hover:border-[#187a63] dark:hover:text-[#187a63]"
          onClick={() => window.history.back()}
        >
          <ArrowLeftIcon />
          Back to products
        </button>

        <div className="mt-[18px] flex flex-col items-start justify-between gap-5 min-[851px]:flex-row min-[851px]:items-center">
          <div className="flex min-w-0 items-center gap-4">
            <span
              className={`h-[52px] w-[52px] rounded-[14px] border border-[#e5e7eb] dark:border-[#31564c] ${iconBox}`}
            >
              <BoxIcon />
            </span>

            <div>
              <p className="mb-1.5 text-xs font-bold tracking-[2px] text-[#187a63]">
                CREATE PRODUCT
              </p>
              <h1 className="text-2xl font-bold leading-[1.2] min-[521px]:text-[30px]">
                Launch a polished product entry
              </h1>
            </div>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-[#e5e7eb] bg-white px-[18px] py-3.5 min-[851px]:w-auto min-[851px]:max-w-60 dark:border-[#31564c] dark:bg-[#1b3b33]">
            <span className="text-[11px] font-bold tracking-[1.5px] text-[#187a63]">
              {loading ? "SAVING..." : "READY"}
            </span>
            <p className="mt-1.5 text-[13px] leading-normal">
              Create, validate, and save with one click.
            </p>
          </div>
        </div>

        <p className={`mt-3.5 ${muted}`}>
          Add products with validation, image previews, multi-upload support,
          and smooth UX.
        </p>
      </header>

      {message && (
        <div
          className="mb-6 rounded-xl border border-[#a7cfc2] bg-[#e8f4ef] px-4 py-3 text-sm dark:border-[#3c7565] dark:bg-[#234d41]"
          role="status"
          aria-live="polite"
        >
          {message}
        </div>
      )}

      <form
        className="grid grid-cols-1 items-start gap-6 min-[851px]:grid-cols-[minmax(260px,0.85fr)_minmax(0,1.5fr)]"
        onSubmit={handleSubmit}
      >
        <section className={card}>
          <div className="mb-5 flex items-center gap-3">
            <span className={`h-10 w-10 rounded-xl ${iconBox}`}>
              <ImageIcon />
            </span>

            <div>
              <h2 className="text-lg font-bold">Gallery</h2>
              <p className={`mt-0.5 ${mutedSm}`}>
                Upload multiple images and preview instantly.
              </p>
            </div>
          </div>

          {images.length > 0 && (
            <div className="mb-4 grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3.5">
              {images.map((image, index) => (
                <figure
                  className="overflow-hidden rounded-[14px] border border-[#e5e7eb] bg-white dark:border-[#31564c] dark:bg-[#1b3b33]"
                  key={image.url}
                >
                  <div className="relative h-[140px]">
                    <img
                      className="block h-full w-full object-cover"
                      src={image.url}
                      alt={`Product ${index + 1}`}
                    />

                    <button
                      type="button"
                      className="absolute right-1.5 top-1.5 h-[26px] w-[26px] cursor-pointer rounded-full bg-white text-xl leading-none text-[#dc2626]"
                      onClick={() => removeImage(index)}
                      aria-label={`Remove image ${index + 1}`}
                    >
                      ×
                    </button>
                  </div>

                  <figcaption className="px-3 py-2 text-[11px] font-bold tracking-[1.5px] text-[#64748b] dark:text-[#cbd5d1]">
                    IMAGE {index + 1}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#a7cfc2] bg-[#f7fbf8] p-6 text-center focus-within:border-[#187a63] hover:border-[#187a63] dark:border-[#3c7565] dark:bg-[#17372f] dark:focus-within:border-[#187a63] dark:hover:border-[#187a63]">
            <span className={`h-[42px] w-[42px] rounded-full ${iconBox}`}>
              <ImageIcon />
            </span>
            <strong>Upload images</strong>
            <span className={mutedSm}>PNG, JPG, WEBP • maximum 5 images</span>

            <input
              className="hidden"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={handleImages}
              disabled={images.length >= 5 || loading}
            />
          </label>

          {errors.images && (
            <p className="mt-2 text-xs text-[#dc2626]">{errors.images}</p>
          )}

          <div className="mt-[18px] rounded-[14px] border border-[#a7cfc2] bg-[#e8f4ef] px-4 py-[15px] text-[13px] leading-[1.6] dark:border-[#3c7565] dark:bg-[#234d41]">
            <strong className="text-[#187a63]">Product images</strong>
            <p className="mt-1.5">
              Upload at least one image. You can add up to five images.
            </p>
          </div>
        </section>

        <section className={card}>
          <div className="flex flex-col gap-[18px]">
            <Field label="Product Name" error={errors.name}>
              <input
                className={control}
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. iPhone 16 Pro"
              />
            </Field>

            <Field label="Short Description" error={errors.shortDescription}>
              <input
                className={control}
                name="shortDescription"
                value={form.shortDescription}
                onChange={handleChange}
                placeholder="Minimum 10 characters"
              />
            </Field>

            <Field label="Description" error={errors.description}>
              <textarea
                className={`${control} resize-y`}
                name="description"
                rows="4"
                value={form.description}
                onChange={handleChange}
                placeholder="Minimum 20 characters"
              />
            </Field>

            <div className="flex flex-col gap-4 min-[521px]:flex-row">
              <Field label="Price" error={errors.price}>
                <input
                  className={control}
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
                  className={control}
                  name="discountPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.discountPrice}
                  onChange={handleChange}
                />
              </Field>
            </div>

            <div className="flex flex-col gap-4 min-[521px]:flex-row">
              <Field label="Stock" error={errors.stock}>
                <input
                  className={control}
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                />
              </Field>

              <Field label="SKU" error={errors.sku}>
                <input
                  className={control}
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                />
              </Field>
            </div>

            <div className="flex flex-col gap-4 min-[521px]:flex-row">
              <Field label="Category" error={errors.category}>
                <select
                  className={control}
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
                  className={control}
                  name="subcategory"
                  value={form.subcategory}
                  onChange={handleChange}
                />
              </Field>
            </div>

            <Field label="Brand" error={errors.brand}>
              <input
                className={control}
                name="brand"
                value={form.brand}
                onChange={handleChange}
              />
            </Field>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-[#e5e7eb] bg-[#e8f4ef] p-4 dark:border-[#31564c] dark:bg-[#234d41]">
              <label htmlFor="tag-input" className="text-[13px] font-semibold">
                Tags
              </label>

              <div className="flex gap-2.5">
                <input
                  id="tag-input"
                  className={control}
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder="Type a tag and press +"
                />

                <button
                  type="button"
                  className="w-[46px] shrink-0 cursor-pointer rounded-xl bg-[#187a63] text-[22px] text-white hover:bg-[#12634f]"
                  onClick={addTag}
                  aria-label="Add tag"
                >
                  +
                </button>
              </div>

              {tags.length > 0 && (
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                  {tags.map((tag, index) => (
                    <li
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#187a63] bg-white py-[5px] pl-3 pr-1.5 text-[13px] dark:bg-[#1b3b33]"
                    >
                      {tag}

                      <button
                        type="button"
                        className="h-5 w-5 cursor-pointer rounded-full bg-transparent text-base leading-none text-[#64748b] hover:text-[#dc2626] dark:text-[#cbd5d1] dark:hover:text-[#dc2626]"
                        onClick={() => removeTag(index)}
                        aria-label={`Remove tag ${tag}`}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <p className={mutedSm}>
                Add one or more tags to organize the product.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm font-semibold has-[:checked]:border-[#187a63] dark:border-[#31564c] dark:bg-[#123c35] dark:has-[:checked]:border-[#187a63]">
                <input
                  className="h-4 w-4 accent-[#187a63]"
                  type="checkbox"
                  name="featured"
                  checked={form.featured}
                  onChange={handleChange}
                />
                Featured
              </label>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm font-semibold has-[:checked]:border-[#187a63] dark:border-[#31564c] dark:bg-[#123c35] dark:has-[:checked]:border-[#187a63]">
                <input
                  className="h-4 w-4 accent-[#187a63]"
                  type="checkbox"
                  name="active"
                  checked={form.active}
                  onChange={handleChange}
                />
                Active
              </label>
            </div>

            <div className="flex justify-end gap-3 border-t border-[#e5e7eb] pt-[18px] dark:border-[#31564c]">
              <button
                type="button"
                className={`${actionButton} border border-[#e5e7eb] bg-white text-[#1f2937] hover:border-[#187a63] dark:border-[#31564c] dark:bg-[#1b3b33] dark:text-[#f9fafb] dark:hover:border-[#187a63]`}
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={`${actionButton} border border-[#187a63] bg-[#187a63] text-white hover:bg-[#12634f]`}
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
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <label className="text-[13px] font-semibold">{label}</label>
      {children}
      {error && <p className="text-xs text-[#dc2626]">{error}</p>}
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
