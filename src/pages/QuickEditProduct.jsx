

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ImageOff, Pencil, X } from "lucide-react";
import { getApiErrorMessage, getProduct, updateProduct } from "../api/products.api";
import {
  accentText,
  backdrop,
  bigButton,
  buttonBase,
  checkLabel as checkLabelTone,
  divider,
  errorBadge,
  infoBox,
  input,
  labelColor,
  errorText,
  mutedColor,
  neutralTone,
  optionClass as optionTone,
  panel,
  primaryTone,
  spinner,
  textColor,
  thumbCard,
} from "../styles/theme";

const PRODUCTS_PATH = "/products";
const CATEGORIES = ["electronics", "phones", "fashion", "home", "beauty", "sports", "books"];

/* ---------- Helpers ---------- */

const nameOf = (value) => (typeof value === "string" ? value : value?.name ?? "");
const urlOf = (value) =>
  typeof value === "string" ? value : value?.url ?? value?.secure_url ?? "";
const toList = (value) => (Array.isArray(value) ? value : value ? [value] : []);
const toField = (value) => (value === undefined || value === null ? "" : String(value));

function productToForm(product) {
  const discount = Number(product?.discountPrice ?? product?.salePrice ?? 0);

  return {
    name: product?.name ?? product?.title ?? "",
    shortDescription: product?.shortDescription ?? "",
    description: product?.description ?? "",
    price: toField(product?.price ?? product?.regularPrice),
    discountPrice: discount > 0 ? String(discount) : "",
    stock: toField(product?.stock ?? product?.quantity ?? product?.countInStock),
    sku: product?.sku ?? "",
    category: nameOf(product?.category) || "electronics",
    subcategory: nameOf(product?.subcategory ?? product?.subCategory),
    brand: nameOf(product?.brand),
    tags: Array.isArray(product?.tags) ? product.tags.map(nameOf).filter(Boolean).join(", ") : "",
    featured: Boolean(product?.featured ?? product?.isFeatured),
    active: product?.isActive ?? product?.active ?? true,
  };
}

function getImages(product) {
  const all = [...toList(product?.images), ...toList(product?.image), ...toList(product?.thumbnail)];
  return [...new Set(all.map(urlOf).filter(Boolean))];
}

/* ---------- Styles (shared light / dark theme: src/styles/theme.js) ---------- */

const muted = `text-sm leading-[1.6] ${mutedColor}`;
const title = ` ${textColor}`;

const control = input;

const optionClass = optionTone;

const checkLabel = checkLabelTone;

const neutralButton = `${buttonBase} ${bigButton} ${neutralTone}`;

const primaryButton = `${buttonBase} ${bigButton} ${primaryTone}`;

/* ---------- Page ---------- */

export default function QuickEditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const redirectTimer = useRef(null);

  const [reloadKey, setReloadKey] = useState(0);
  const [loaded, setLoaded] = useState({ key: "", error: "" });
  const [form, setForm] = useState(null);
  const [hadDiscount, setHadDiscount] = useState(false);
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const requestKey = `${id}:${reloadKey}`;
  const loading = loaded.key !== requestKey;
  const loadError = loaded.key === requestKey ? loaded.error : "";

  const close = () => navigate(PRODUCTS_PATH);

  /* ----- Load the product ----- */

  useEffect(() => {
    const controller = new AbortController();
    const key = `${id}:${reloadKey}`;

    getProduct(id, { signal: controller.signal })
      .then((product) => {
        if (controller.signal.aborted) return;

        const next = productToForm(product);
        setForm(next);
        setHadDiscount(Boolean(next.discountPrice));
        setImages(getImages(product));
        setErrors({});
        setMessage("");
        setLoaded({ key, error: "" });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setLoaded({ key, error: getApiErrorMessage(error, "Could not load this product.") });
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  useEffect(() => () => clearTimeout(redirectTimer.current), []);

  // قفل النافذة بزرار Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !saving) navigate(PRODUCTS_PATH);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saving, navigate]);

  /* ----- Handlers ----- */

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
    setMessage("");
  }

  function validate() {
    const next = {};

    if (!form.name.trim()) next.name = "Product name is required.";
    if (form.shortDescription.trim().length < 10) next.shortDescription = "Enter at least 10 characters.";
    if (form.description.trim().length < 20) next.description = "Enter at least 20 characters.";

    if (form.price === "" || !Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
      next.price = "Enter a valid price.";
    }

    if (
      form.discountPrice !== "" &&
      (!Number.isFinite(Number(form.discountPrice)) ||
        Number(form.discountPrice) < 0 ||
        Number(form.discountPrice) >= Number(form.price))
    ) {
      next.discountPrice = "Discount must be lower than the price.";
    }

    if (form.stock === "" || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) {
      next.stock = "Enter a valid whole stock quantity.";
    }

    if (!form.sku.trim()) next.sku = "SKU is required.";
    if (!form.brand.trim()) next.brand = "Brand is required.";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (saving || !validate()) return;

    try {
      setSaving(true);

      const data = new FormData();

      data.append("name", form.name.trim());
      data.append("shortDescription", form.shortDescription.trim());
      data.append("description", form.description.trim());
      data.append("price", String(Number(form.price)));
      data.append("stock", String(Number(form.stock)));
      data.append("sku", form.sku.trim());
      data.append("category", form.category);
      data.append("brand", form.brand.trim());
      data.append("featured", String(form.featured));
      data.append("isActive", String(form.active));

      if (form.subcategory.trim()) data.append("subcategory", form.subcategory.trim());

      if (form.discountPrice !== "") {
        data.append("discountPrice", String(Number(form.discountPrice)));
      } else if (hadDiscount) {
        data.append("discountPrice", "0");
      }

      form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .forEach((tag) => data.append("tags[]", tag));

      await updateProduct(id, data);

      setMessage("Product updated successfully!");
      redirectTimer.current = setTimeout(() => navigate(PRODUCTS_PATH), 1000);
    } catch (error) {
      const responseData = error.response?.data;

      setMessage(
        responseData?.errors?.join(" | ") ||
          getApiErrorMessage(error, "Could not update the product. Please try again."),
      );
      console.error("Quick edit error:", responseData || error);
    } finally {
      setSaving(false);
    }
  }

  /* ----- Render ----- */

  const categories = form && !CATEGORIES.includes(form.category) ? [form.category, ...CATEGORIES] : CATEGORIES;

  return (
    <div
      className={backdrop}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-edit-title"
        className={`${panel} my-auto w-full max-w-5xl !rounded-3xl shadow-2xl ${textColor}`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between gap-3 border-b px-5 py-4 sm:px-7 ${divider}`}>
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]" />
            <h1 id="quick-edit-title" className="text-lg font-extrabold">
              Quick Edit
            </h1>
          </div>

          <button
            type="button"
            onClick={close}
            disabled={saving}
            aria-label="Close"
            className={`grid h-9 w-9 cursor-pointer place-items-center rounded-xl border transition ${neutralTone}`}
          >
            <X size={18} />
          </button>
        </div>

        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center p-8">
            <div className={`h-10 w-10 ${spinner}`} />
            <p className={`mt-4 text-sm font-bold ${title}`}>Loading product...</p>
          </div>
        )}

        {!loading && loadError && (
          <div role="alert" className="p-8 text-center">
            <div className={`mx-auto h-12 w-12 ${errorBadge}`}>
              !
            </div>
            <h2 className={`mt-3 text-lg font-extrabold ${title}`}>Could not load this product</h2>
            <p className={`mx-auto mt-2 max-w-lg break-words ${muted}`}>{loadError}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={close} className={neutralButton}>
                Back to products
              </button>
              <button type="button" onClick={() => setReloadKey((k) => k + 1)} className={primaryButton}>
                Try again
              </button>
            </div>
          </div>
        )}

        {!loading && !loadError && form && (
          <form onSubmit={handleSubmit} noValidate>
            {message && (
              <div
                role="status"
                aria-live="polite"
                className={`mx-5 mt-5 rounded-xl px-4 py-3 text-sm sm:mx-7 ${infoBox}`}
              >
                {message}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 md:grid-cols-[minmax(220px,0.8fr)_minmax(0,1.5fr)]">
              {/* Left: images (read only) */}
              <div>
                <h2 className="text-base font-extrabold">Product Gallery</h2>
                <p className={`mt-0.5 text-[13px] ${muted}`}>Current images</p>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {images.length > 0 ? (
                    images.map((src, i) => (
                      <div
                        key={src}
                        className={`aspect-[4/3] !rounded-xl ${thumbCard}`}
                      >
                        <img src={src} alt={`Product ${i + 1}`} className="h-full w-full object-cover" />
                      </div>
                    ))
                  ) : (
                    <div className={`col-span-2 flex h-32 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-white/20 ${muted}`}>
                      <ImageOff size={26} />
                      <span className="text-xs">No images</span>
                    </div>
                  )}
                </div>

                <Link
                  to={`${PRODUCTS_PATH}/${encodeURIComponent(id)}/edit`}
                  className={`mt-4 inline-flex items-center gap-2 text-xs font-bold hover:underline ${accentText}`}
                >
                  <Pencil size={13} /> Add or remove images in full edit
                </Link>
              </div>

              {/* Right: fields */}
              <div className="flex flex-col gap-4">
                <Field label="Product Name" error={errors.name}>
                  <input className={control} name="name" value={form.name} onChange={handleChange} />
                </Field>

                <Field label="Short Description" error={errors.shortDescription}>
                  <input className={control} name="shortDescription" value={form.shortDescription} onChange={handleChange} />
                </Field>

                <Field label="Description" error={errors.description}>
                  <textarea className={`${control} resize-y`} name="description" rows="4" value={form.description} onChange={handleChange} />
                </Field>

                <div className="flex flex-col gap-4 sm:flex-row">
                  <Field label="Price" error={errors.price}>
                    <input className={control} name="price" type="number" min="0.01" step="0.01" value={form.price} onChange={handleChange} />
                  </Field>
                  <Field label="Discount Price" error={errors.discountPrice}>
                    <input className={control} name="discountPrice" type="number" min="0" step="0.01" value={form.discountPrice} onChange={handleChange} />
                  </Field>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row">
                  <Field label="Stock" error={errors.stock}>
                    <input className={control} name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} />
                  </Field>
                  <Field label="SKU" error={errors.sku}>
                    <input className={control} name="sku" value={form.sku} onChange={handleChange} />
                  </Field>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row">
                  <Field label="Category">
                    <select className={`${control} cursor-pointer`} name="category" value={form.category} onChange={handleChange}>
                      {categories.map((category) => (
                        <option className={optionClass} key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Subcategory">
                    <input className={control} name="subcategory" value={form.subcategory} onChange={handleChange} />
                  </Field>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row">
                  <Field label="Brand" error={errors.brand}>
                    <input className={control} name="brand" value={form.brand} onChange={handleChange} />
                  </Field>
                  <Field label="Tags (comma separated)">
                    <input className={control} name="tags" value={form.tags} onChange={handleChange} placeholder="laptop, dell, oled" />
                  </Field>
                </div>

                <div className="flex flex-wrap gap-3">
                  <label className={checkLabel}>
                    <input className="h-4 w-4 accent-emerald-600" type="checkbox" name="featured" checked={form.featured} onChange={handleChange} />
                    Featured
                  </label>
                  <label className={checkLabel}>
                    <input className="h-4 w-4 accent-emerald-600" type="checkbox" name="active" checked={form.active} onChange={handleChange} />
                    Active
                  </label>
                </div>

                <div className={`flex justify-end gap-3 border-t pt-4 ${divider}`}>
                  <button type="button" onClick={close} disabled={saving} className={neutralButton}>
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className={primaryButton}>
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <label className={`text-[13px] font-bold ${labelColor}`}>{label}</label>
      {children}
      {error && <p className={`text-xs ${errorText}`}>{error}</p>}
    </div>
  );
}