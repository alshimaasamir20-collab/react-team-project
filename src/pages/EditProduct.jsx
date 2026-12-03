

import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getApiErrorMessage, getProduct, updateProduct } from "../api/products.api";
import BannerDecor from "../components/BannerDecor";
import {
  accentText,
  banner,
  checkLabel as checkLabelTone,
  divider,
  dropZone,
  errorBadge,
  errorText,
  eyebrow,
  iconAddButton,
  iconBox as iconBoxTone,
  infoBox,
  input,
  labelColor,
  mutedColor,
  neutralTone as neutralToneBase,
  optionClass as optionTone,
  pageBg,
  panel,
  primaryTone as primaryToneBase,
  roundImageButton,
  spinner,
  subPanel,
  tagPill,
  textColor,
  thumbCard,
  thumbCardNew,
} from "../styles/theme";

// لازم يتطابق مع الـ Router عندك (AppRoutes.jsx)
const PRODUCTS_PATH = "/products";
const MAX_IMAGES = 5;

// اسم الحقل اللي الـ API بيستقبل فيه الصور المحذوفة (public_id لكل صورة).
// لو الصور المحذوفة فضلت موجودة بعد الحفظ، اسأل صاحب الـ API عن الاسم الصح وغيّره هنا.
const REMOVE_IMAGES_FIELD = "removeImages";

const BASE_CATEGORIES = ["electronics", "phones", "fashion", "home", "beauty", "sports", "books"];

const emptyForm = {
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

/* ---------- Helpers ---------- */

const nameOf = (value) => (typeof value === "string" ? value : value?.name ?? "");
const urlOf = (value) => (typeof value === "string" ? value : value?.url ?? value?.secure_url ?? "");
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
    featured: Boolean(product?.featured ?? product?.isFeatured),
    active: product?.isActive ?? product?.active ?? true,
  };
}

function productImages(product) {
  const seen = new Set();

  return [...toList(product?.images), ...toList(product?.image), ...toList(product?.thumbnail)]
    .map((image) => ({
      id: typeof image === "string" ? image : image?.public_id ?? urlOf(image),
      url: urlOf(image),
    }))
    .filter((image) => {
      if (!image.url || seen.has(image.id)) return false;
      seen.add(image.id);
      return true;
    });
}

/* ---------- Styles (shared light / dark theme: src/styles/theme.js) ---------- */
// Same palette as Products / Add Product / View / Quick Edit.
// Dark mode = the `dark` class on <html> (moon / sun button in the Navbar).

const card = `min-w-0 p-[18px] min-[521px]:p-6 ${panel}`;

const muted = `text-sm leading-[1.6] ${mutedColor}`;
const mutedSm = `text-[13px] leading-[1.6] ${mutedColor}`;

const control = input;

const optionClass = optionTone;

const iconBox = iconBoxTone;

const neutralTone = `border transition duration-200 ${neutralToneBase}`;

const primaryTone = `border transition duration-200 ${primaryToneBase}`;

const actionButton =
  "inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-[22px] py-3 text-sm font-bold transition duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 disabled:cursor-not-allowed disabled:opacity-50 min-[521px]:flex-none";

const checkLabel = checkLabelTone;

const pageBackground = pageBg;

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const redirectTimer = useRef(null);
  const newImagesRef = useRef([]);

  const [reloadKey, setReloadKey] = useState(0);
  const [loaded, setLoaded] = useState({ key: "", error: "" });

  const [form, setForm] = useState(emptyForm);
  const [hadDiscount, setHadDiscount] = useState(false);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [existingImages, setExistingImages] = useState([]);
  const [removedIds, setRemovedIds] = useState([]);
  const [newImages, setNewImages] = useState([]);

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const requestKey = `${id}:${reloadKey}`;
  const loading = loaded.key !== requestKey;
  const loadError = loaded.key === requestKey ? loaded.error : "";

  const keptExisting = existingImages.filter((image) => !removedIds.includes(image.id));
  const totalImages = keptExisting.length + newImages.length;

  /* ----- Load the product ----- */

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const product = await getProduct(id, { signal: controller.signal });
        if (controller.signal.aborted) return;

        const nextForm = productToForm(product);

        setForm(nextForm);
        setHadDiscount(Boolean(nextForm.discountPrice));
        setTags(
          Array.isArray(product?.tags) ? product.tags.map(nameOf).filter(Boolean) : [],
        );
        setExistingImages(productImages(product));
        setRemovedIds([]);
        setNewImages([]);
        setErrors({});
        setMessage("");
        setLoaded({ key: `${id}:${reloadKey}`, error: "" });
      } catch (error) {
        if (controller.signal.aborted) return;

        setLoaded({
          key: `${id}:${reloadKey}`,
          error: getApiErrorMessage(error, "Could not load this product."),
        });
      }
    }

    load();

    return () => controller.abort();
  }, [id, reloadKey]);

  // تنظيف: نلغي الـ redirect ونحرر روابط معاينة الصور لما نخرج من الصفحة
  useEffect(() => {
    newImagesRef.current = newImages;
  }, [newImages]);

  useEffect(
    () => () => {
      clearTimeout(redirectTimer.current);
      newImagesRef.current.forEach(({ url }) => URL.revokeObjectURL(url));
    },
    [],
  );

  /* ----- Form handlers ----- */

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
    const availableSlots = MAX_IMAGES - totalImages;

    event.target.value = "";

    if (availableSlots <= 0) {
      setErrors((previous) => ({
        ...previous,
        images: `You can have a maximum of ${MAX_IMAGES} images.`,
      }));
      return;
    }

    const validFiles = files.filter((file) => validTypes.includes(file.type));
    const selectedFiles = validFiles.slice(0, availableSlots);

    setNewImages((previous) => [
      ...previous,
      ...selectedFiles.map((file) => ({ file, url: URL.createObjectURL(file) })),
    ]);

    if (validFiles.length !== files.length) {
      setErrors((previous) => ({
        ...previous,
        images: "Only JPG, PNG, and WEBP images are allowed.",
      }));
    } else if (validFiles.length > availableSlots) {
      setErrors((previous) => ({
        ...previous,
        images: `You can have a maximum of ${MAX_IMAGES} images.`,
      }));
    } else {
      setErrors((previous) => ({ ...previous, images: "" }));
    }
  }

  function removeNewImage(index) {
    setNewImages((previous) => {
      URL.revokeObjectURL(previous[index].url);
      return previous.filter((_, i) => i !== index);
    });

    setErrors((previous) => ({ ...previous, images: "" }));
  }

  function toggleExistingImage(imageId) {
    setRemovedIds((previous) =>
      previous.includes(imageId)
        ? previous.filter((value) => value !== imageId)
        : [...previous, imageId],
    );

    setErrors((previous) => ({ ...previous, images: "" }));
  }

  function addTag() {
    const value = tagInput.trim();
    if (!value) return;

    const exists = tags.some((tag) => tag.toLowerCase() === value.toLowerCase());

    if (!exists) setTags((previous) => [...previous, value]);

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
    const next = {};

    if (!form.name.trim()) next.name = "Product name is required.";

    if (form.shortDescription.trim().length < 10) {
      next.shortDescription = "Enter at least 10 characters.";
    }

    if (form.description.trim().length < 20) {
      next.description = "Enter at least 20 characters.";
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0
    ) {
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

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      next.stock = "Enter a valid whole stock quantity.";
    }

    if (!form.sku.trim()) next.sku = "SKU is required.";
    if (!form.brand.trim()) next.brand = "Brand is required.";
    if (!form.category.trim()) next.category = "Category is required.";

    if (totalImages === 0) next.images = "The product needs at least one image.";
    if (totalImages > MAX_IMAGES) next.images = `You can have a maximum of ${MAX_IMAGES} images.`;

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (saving || !validateForm()) return;

    try {
      setSaving(true);

      const productData = new FormData();

      productData.append("name", form.name.trim());
      productData.append("shortDescription", form.shortDescription.trim());
      productData.append("description", form.description.trim());
      productData.append("price", String(Number(form.price)));
      productData.append("stock", String(Number(form.stock)));
      productData.append("sku", form.sku.trim());
      productData.append("category", form.category);
      productData.append("brand", form.brand.trim());
      productData.append("featured", String(form.featured));
      productData.append("isActive", String(form.active));

      if (form.subcategory.trim()) {
        productData.append("subcategory", form.subcategory.trim());
      }

      // لو الخصم اتشال بعد ما كان موجود، نبعت 0 عشان يتصفّر
      if (form.discountPrice !== "") {
        productData.append("discountPrice", String(Number(form.discountPrice)));
      } else if (hadDiscount) {
        productData.append("discountPrice", "0");
      }

      // نفس طريقة Add Product في إرسال الـ tags
      tags.forEach((tag) => productData.append("tags[]", tag));

      newImages.forEach(({ file }) => productData.append("images", file));

      removedIds.forEach((imageId) => productData.append(`${REMOVE_IMAGES_FIELD}[]`, imageId));

      await updateProduct(id, productData);

      setMessage("Product updated successfully!");

      // يرجع لصفحة المنتجات بعد ثانية ونص عشان رسالة النجاح تتشاف
      redirectTimer.current = setTimeout(() => navigate(PRODUCTS_PATH), 1200);
    } catch (error) {
      const responseData = error.response?.data;

      setMessage(
        responseData?.errors?.join(" | ") ||
          getApiErrorMessage(error, "Could not update the product. Please try again."),
      );

      console.error("Update product error:", responseData || error);
    } finally {
      setSaving(false);
    }
  }

  /* ----- Loading / error screens ----- */

  if (loading) {
    return (
      <main className={pageBackground}>
        <div className={`${card} flex min-h-72 flex-col items-center justify-center p-8`}>
          <div className={`h-10 w-10 ${spinner}`} />
          <p className={`mt-4 text-sm font-bold ${textColor}`}>Loading product...</p>
          <p className={`mt-1 text-xs ${muted}`}>Fetching the product details.</p>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className={pageBackground}>
        <div role="alert" className={`${card} p-8 text-center`}>
          <div className={`mx-auto h-12 w-12 ${errorBadge}`}>
            !
          </div>

          <h2 className={`mt-3 text-lg font-extrabold ${textColor}`}>Could not load this product</h2>

          <p className={`mx-auto mt-2 max-w-lg break-words ${muted}`}>{loadError}</p>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className={`${actionButton} ${neutralTone}`}
              onClick={() => navigate(PRODUCTS_PATH)}
            >
              Back to products
            </button>

            <button
              type="button"
              className={`${actionButton} ${primaryTone}`}
              onClick={() => setReloadKey((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        </div>
      </main>
    );
  }

  const categoryOptions = BASE_CATEGORIES.includes(form.category)
    ? BASE_CATEGORIES
    : [form.category, ...BASE_CATEGORIES];

  return (
    // الخلفية ورا الكروت: نفس خلفية صفحتي Products و Add Product
    <main className={pageBackground}>
      <header className={banner}>
        <BannerDecor />
        <button
          type="button"
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold ${neutralTone}`}
          onClick={() => navigate(PRODUCTS_PATH)}
        >
          <ArrowLeftIcon />
          Back to products
        </button>

        <div className="mt-[18px] flex flex-col items-start justify-between gap-5 min-[851px]:flex-row min-[851px]:items-center">
          <div className="flex min-w-0 items-center gap-4">
            <span className={`h-14 w-14 rounded-2xl ${iconBox}`}>
              <BoxIcon />
            </span>

            <div className="min-w-0">
              <p className={eyebrow}>
                NEXORA · EDIT PRODUCT
              </p>
              <h1 className={`mt-1 text-2xl font-extrabold tracking-tight min-[521px]:text-3xl ${textColor}`}>
                Update and refine the product
              </h1>
            </div>
          </div>

          <div className={`w-full shrink-0 px-[18px] py-3.5 min-[851px]:w-auto min-[851px]:max-w-60 ${subPanel}`}>
            <span className={eyebrow}>
              {saving ? "SAVING..." : "EDITING"}
            </span>
            <p className={`mt-1.5 truncate text-[13px] leading-normal ${textColor}`}>
              {form.name || "Untitled product"}
            </p>
          </div>
        </div>

        <p className={`mt-3.5 ${muted}`}>
          Review the current product data, add new images, remove existing ones,
          and save your updates safely.
        </p>
      </header>

      {message && (
        <div
          className={`rounded-xl px-4 py-3 text-sm shadow-sm ${infoBox}`}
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
              <h2 className={`text-lg font-extrabold ${textColor}`}>Product Gallery</h2>
              <p className={`mt-0.5 ${mutedSm}`}>
                {totalImages} of {MAX_IMAGES} images · keep, add, or remove before saving.
              </p>
            </div>
          </div>

          {existingImages.length > 0 && (
            <div className="mb-4 grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3.5">
              {existingImages.map((image, index) => {
                const removed = removedIds.includes(image.id);

                return (
                  <figure className={thumbCard} key={image.id}>
                    <div className="relative h-[140px]">
                      <img
                        className={`block h-full w-full object-cover transition ${removed ? "opacity-30 grayscale" : ""}`}
                        src={image.url}
                        alt={`Product ${index + 1}`}
                      />

                      <button
                        type="button"
                        className={`${roundImageButton} absolute right-1.5 top-1.5 h-[26px] w-[26px] text-lg leading-none`}
                        onClick={() => toggleExistingImage(image.id)}
                        aria-label={removed ? `Keep image ${index + 1}` : `Remove image ${index + 1}`}
                        title={removed ? "Keep this image" : "Remove this image"}
                      >
                        {removed ? "↺" : "×"}
                      </button>
                    </div>

                    <figcaption
                      className={`px-3 py-2 text-[11px] font-bold tracking-[0.15em] ${removed ? errorText : mutedColor}`}
                    >
                      {removed ? "WILL BE REMOVED" : `IMAGE ${index + 1}`}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          )}

          {newImages.length > 0 && (
            <div className="mb-4 grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3.5">
              {newImages.map((image, index) => (
                <figure className={thumbCardNew} key={image.url}>
                  <div className="relative h-[140px]">
                    <img
                      className="block h-full w-full object-cover"
                      src={image.url}
                      alt={`New product ${index + 1}`}
                    />

                    <button
                      type="button"
                      className={`${roundImageButton} absolute right-1.5 top-1.5 h-[26px] w-[26px] text-lg leading-none`}
                      onClick={() => removeNewImage(index)}
                      aria-label={`Remove new image ${index + 1}`}
                    >
                      ×
                    </button>
                  </div>

                  <figcaption className={`px-3 py-2 text-[11px] font-bold tracking-[0.15em] ${accentText}`}>
                    NEW {index + 1}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          <label className={dropZone}>
            <span className={`h-[42px] w-[42px] rounded-full ${iconBox}`}>
              <ImageIcon />
            </span>
            <strong>Add more images</strong>
            <span className={mutedSm}>PNG, JPG, WEBP • maximum {MAX_IMAGES} images</span>

            <input
              className="hidden"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={handleImages}
              disabled={totalImages >= MAX_IMAGES || saving}
            />
          </label>

          {errors.images && <p className={`mt-2 text-xs ${errorText}`}>{errors.images}</p>}

          <div className={`mt-[18px] rounded-2xl px-4 py-[15px] text-[13px] leading-[1.6] ${infoBox}`}>
            <strong className={accentText}>Gallery tip</strong>
            <p className="mt-1.5">
              Keep the existing images while adding new ones. Press × on an image
              to remove it, or ↺ to bring it back before saving.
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
                placeholder="Enter product name"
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
                <input className={control} name="sku" value={form.sku} onChange={handleChange} />
              </Field>
            </div>

            <div className="flex flex-col gap-4 min-[521px]:flex-row">
              <Field label="Category" error={errors.category}>
                <select
                  className={`${control} cursor-pointer`}
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  {categoryOptions.map((category) => (
                    <option className={optionClass} key={category} value={category}>
                      {category}
                    </option>
                  ))}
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
              <input className={control} name="brand" value={form.brand} onChange={handleChange} />
            </Field>

            <div className={`flex flex-col gap-2.5 rounded-2xl p-4 ${infoBox}`}>
              <label htmlFor="tag-input" className={`text-[13px] font-semibold ${labelColor}`}>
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
                  className={iconAddButton}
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
                      className={`inline-flex items-center gap-1.5 rounded-full py-[5px] pl-3 pr-1.5 text-[13px] ${tagPill}`}
                    >
                      {tag}

                      <button
                        type="button"
                        className="h-5 w-5 cursor-pointer rounded-full bg-transparent text-base leading-none text-slate-500 hover:text-rose-500 dark:text-[#9DB7B4] dark:hover:text-rose-300"
                        onClick={() => removeTag(index)}
                        aria-label={`Remove tag ${tag}`}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <p className={mutedSm}>Add one or more tags to organize the product.</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <label className={checkLabel}>
                <input
                  className="h-4 w-4 accent-emerald-600"
                  type="checkbox"
                  name="featured"
                  checked={form.featured}
                  onChange={handleChange}
                />
                Featured
              </label>

              <label className={checkLabel}>
                <input
                  className="h-4 w-4 accent-emerald-600"
                  type="checkbox"
                  name="active"
                  checked={form.active}
                  onChange={handleChange}
                />
                Active
              </label>
            </div>

            <div className={`flex justify-end gap-3 border-t pt-[18px] ${divider}`}>
              <button
                type="button"
                className={`${actionButton} ${neutralTone}`}
                onClick={() => navigate(PRODUCTS_PATH)}
                disabled={saving}
              >
                Cancel
              </button>

              <button type="submit" className={`${actionButton} ${primaryTone}`} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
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
      <label className={`text-[13px] font-semibold ${labelColor}`}>{label}</label>
      {children}
      {error && <p className={`text-xs ${errorText}`}>{error}</p>}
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
      width="24"
      height="24"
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