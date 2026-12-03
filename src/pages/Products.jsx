import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  Boxes,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImageOff,
  Package,
  PackagePlus,
  PackageX,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Star,
  Tag,
  Trash2,
  TrendingUp,
  X,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  deleteProduct,
  getApiErrorMessage,
  getProducts,
} from "../api/products.api.js";
import BannerDecor from "../components/BannerDecor";
import {
  backdrop,
  banner,
  buttonBase,
  chip,
  cx,
  dangerButton,
  divider,
  eyebrow,
  featuredBadge,
  iconBox,
  imageBg,
  input as inputClass,
  mutedColor,
  neutralButton,
  optionClass,
  pageBg,
  panel,
  primaryButton as primaryBase,
  searchWrap,
  spinner,
  errorBadge,
  stockOk,
  stockOut,
  textColor,
  accentText,
  neutralTone,
  roundImageButton,
} from "../styles/theme";

/* ---------- Constants ---------- */

const PAGE_SIZE = 12;
const ROTATE_MS = 4000;
const TOAST_MS = 4000;

const PRODUCTS_PATH = "/products";
const ADD_PRODUCT_PATH = "/products/add";
const BASE_CATEGORIES = [
  "electronics",
  "phones",
  "fashion",
  "home",
  "beauty",
  "sports",
];

/* ---------- Helpers ---------- */

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const toList = (value) => {
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
};

const nameOf = (value) =>
  typeof value === "string" ? value : value?.name ?? "";

const urlOf = (value) =>
  typeof value === "string"
    ? value
    : value?.url ?? value?.secure_url ?? "";

const formatPrice = (value) => `$${toNumber(value).toFixed(2)}`;

const getProductPath = (id, action) =>
  `${PRODUCTS_PATH}/${encodeURIComponent(id ?? "unknown")}/${action}`;

/* ---------- Product getters ---------- */

const getId = (p) => p?._id ?? p?.id ?? p?.productId;
const getName = (p) => p?.name || p?.title || "Unnamed Product";
const getPrice = (p) => toNumber(p?.price ?? p?.regularPrice);
const getSale = (p) => toNumber(p?.discountPrice ?? p?.salePrice);
const getStock = (p) =>
  toNumber(p?.stock ?? p?.quantity ?? p?.countInStock);
const isFeatured = (p) => Boolean(p?.featured ?? p?.isFeatured);
const getBrand = (p) => nameOf(p?.brand) || "Unbranded";
const getTags = (p) =>
  Array.isArray(p?.tags) ? p.tags.map(nameOf).filter(Boolean) : [];

const getImages = (p) => {
  const all = [
    ...toList(p?.images),
    ...toList(p?.gallery),
    ...toList(p?.photos),
    ...toList(p?.imageUrls),
    ...toList(p?.image),
    ...toList(p?.thumbnail),
  ];

  return [...new Set(all.map(urlOf).filter(Boolean))];
};

const getCategoryPath = (p) => {
  const category = p?.category;
  const names = [];

  if (Array.isArray(p?.categories)) {
    names.push(...p.categories.map(nameOf));
  } else if (category && typeof category === "object") {
    if (category.parent && typeof category.parent === "object") {
      names.push(nameOf(category.parent));
    }
    names.push(nameOf(category));
  } else if (category) {
    names.push(nameOf(category));
  }

  const sub = p?.subCategory ?? p?.subcategory;
  if (sub) names.push(nameOf(sub));

  return names.filter(Boolean);
};

const getCategory = (p) =>
  getCategoryPath(p)[0] ?? "Uncategorized";

const getSubCategory = (p) =>
  getCategoryPath(p).slice(1).join(" ");

/* ---------- Filtering ---------- */

const matchesSearch = (product, query) => {
  if (!query) return true;

  const searchable = [
    getName(product),
    ...getCategoryPath(product),
    getBrand(product),
    product?.description,
    ...getTags(product),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return searchable.includes(query);
};

const matchesCategory = (product, category) => {
  if (category === "all") return true;

  return getCategoryPath(product).some(
    (name) => name.toLowerCase() === category.toLowerCase()
  );
};

const matchesSubCategory = (product, subQuery) => {
  if (!subQuery) return true;
  return getSubCategory(product).toLowerCase().includes(subQuery);
};

/* ---------- Styles ---------- */

const text = ` ${textColor}`;
const muted = ` ${mutedColor}`;

const primaryButton = `${primaryBase} px-5 py-3 text-sm font-bold`;

const arrowButton = `${roundImageButton} absolute top-1/2 h-9 w-9 -translate-y-1/2 opacity-0 transition-all duration-200 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100`;

/* ---------- Hooks ---------- */

function useImageSlider(count, paused) {
  const [index, setIndex] = useState(0);
  const active = count ? index % count : 0;

  useEffect(() => {
    if (paused || count < 2) return undefined;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setIndex((current) => (current + 1) % count);
    }, ROTATE_MS);

    return () => clearTimeout(timer);
  }, [count, active, paused]);

  const previous = () => {
    if (count > 1) setIndex((active - 1 + count) % count);
  };

  const next = () => {
    if (count > 1) setIndex((active + 1) % count);
  };

  return { active, setIndex, previous, next };
}

/* ---------- Small components ---------- */

function StatCard({
  icon: Icon,
  label,
  value,
  badge,
  percent = 0,
  trend = "up",
}) {
  const TrendIcon = trend === "down" ? ArrowDown : ArrowUp;

  return (
    <article className="relative min-w-0 overflow-hidden rounded-2xl border border-[#DCE9E3] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#187A63] hover:shadow-lg dark:border-[#28534B] dark:bg-[#102B28] dark:hover:border-[#D6A85C]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E9F5EF] text-[#123C35] shadow-sm dark:bg-[#1B443B] dark:text-[#D6A85C]">
          <Icon size={20} />
        </div>

        {badge && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#D6A85C]/40 bg-[#FFF8E9] px-2.5 py-1 text-[11px] font-bold text-[#8A682E] dark:border-[#D6A85C]/30 dark:bg-[#D6A85C]/10 dark:text-[#E8C77F]">
            {badge !== "All" && (
              <TrendIcon size={11} strokeWidth={3} />
            )}
            {badge}
          </span>
        )}
      </div>

      <p className="text-3xl font-extrabold tracking-tight text-[#123C35] dark:text-[#F4F7F5]">
        {value}
      </p>

      <p className="mt-1.5 text-sm text-[#71847C] dark:text-[#A9BCB5]">
        {label}
      </p>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#E9F5EF] dark:bg-[#25443D]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#123C35] to-[#187A63] dark:from-[#187A63] dark:to-[#D6A85C]"
          style={{
            width: `${Math.max(0, Math.min(100, percent))}%`,
          }}
        />
      </div>
    </article>
  );
}

function Toast({ toast, onClose }) {
  if (!toast || typeof document === "undefined") return null;

  const isError = toast.type === "error";

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[9999] flex justify-center px-4">
      <div
        role="status"
        className={cx(
          "pointer-events-auto flex w-max max-w-[calc(100vw-32px)] items-center gap-3 rounded-2xl border p-4 text-sm shadow-2xl backdrop-blur-xl",
          isError
            ? "border-rose-300 bg-white text-rose-700 dark:border-rose-400/30 dark:bg-[#0A2025] dark:text-rose-200"
            : "border-emerald-300 bg-white text-slate-800 dark:border-emerald-400/40 dark:bg-[#0A2025] dark:text-emerald-50"
        )}
      >
        <span
          className={cx(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold",
            isError
              ? "bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300"
              : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
          )}
        >
          {isError ? "!" : "✓"}
        </span>

        <span className="break-words">{toast.message}</span>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="cursor-pointer text-slate-400 hover:text-emerald-600 dark:text-[#9DB7B4] dark:hover:text-emerald-300"
        >
          <X size={16} />
        </button>
      </div>
    </div>,
    document.body
  );
}

/* ---------- Product card ---------- */

function ProductImages({ product, images, slider, onImageError }) {
  const { active, setIndex, previous, next } = slider;
  const name = getName(product);
  const stock = getStock(product);
  const hasMany = images.length > 1;

  return (
    <div className={`relative aspect-[1.35/1] overflow-hidden ${imageBg}`}>
      {images.length > 0 ? (
        images.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={i === active ? name : ""}
            loading="lazy"
            onError={() => onImageError(src)}
            className={cx(
              "absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]",
              i === active ? "opacity-100" : "opacity-0"
            )}
          />
        ))
      ) : (
        <div className={`flex h-full flex-col items-center justify-center gap-2 ${muted}`}>
          <ImageOff size={34} />
          <span className="text-xs">No image available</span>
        </div>
      )}

      {isFeatured(product) && (
        <span className={`absolute left-3 top-3 px-3 py-1.5 text-[11px] ${featuredBadge}`}>
          <Star size={12} fill="currentColor" /> Featured
        </span>
      )}

      <span
        className={cx(
          "absolute bottom-3 right-3 rounded-full px-3 py-1.5 text-[11px] font-bold shadow-md",
          stock > 0 ? stockOk : stockOut
        )}
      >
        {stock > 0 ? `${stock} in stock` : "Out of stock"}
      </span>

      <button
        type="button"
        aria-label="Previous image"
        aria-disabled={!hasMany}
        onClick={previous}
        className={`${arrowButton} left-3`}
      >
        <ChevronLeft size={18} />
      </button>

      <button
        type="button"
        aria-label="Next image"
        aria-disabled={!hasMany}
        onClick={next}
        className={`${arrowButton} right-3`}
      >
        <ChevronRight size={18} />
      </button>

      {hasMany && (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show image ${i + 1}`}
              onClick={() => setIndex(i)}
              className={cx(
                "h-2 w-2 cursor-pointer rounded-full transition",
                i === active ? "bg-emerald-400" : "bg-white/80"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProductPrice({ product }) {
  const price = getPrice(product);
  const sale = getSale(product);
  const hasDiscount = sale > 0 && sale < price;
  const finalPrice = hasDiscount ? sale : price;

  return (
    <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className={`text-2xl font-extrabold ${text}`}>
        {formatPrice(finalPrice)}
      </span>

      {hasDiscount && (
        <>
          <span className={`text-sm line-through ${muted}`}>
            {formatPrice(price)}
          </span>
          <span className="text-xs font-bold text-[#187A63] dark:text-[#D6A85C]">
            Save {formatPrice(price - sale)}
          </span>
        </>
      )}
    </div>
  );
}

function ProductCard({ product, deletingId, onDelete }) {
  const [broken, setBroken] = useState({});
  const [hovered, setHovered] = useState(false);

  const id = getId(product);
  const isDeleting = deletingId === String(id);

  const images = getImages(product).filter((src) => !broken[src]);
  const slider = useImageSlider(images.length, hovered);

  const categoryBrand = [
    ...getCategoryPath(product),
    getBrand(product),
  ].filter((value) => value !== "Unbranded");

  const tags = getTags(product).slice(0, 3);

  const markBroken = (src) => {
    setBroken((previous) => ({ ...previous, [src]: true }));
  };

  return (
    <article
      className={`${panel} group flex min-w-0 flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-[#187A63] hover:shadow-xl dark:hover:border-[#D6A85C]/50 dark:hover:shadow-black/40`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <ProductImages
        product={product}
        images={images}
        slider={slider}
        onImageError={markBroken}
      />

      <div className="flex flex-1 flex-col p-5">
        <h3
          title={getName(product)}
          className={`line-clamp-2 break-words text-base font-extrabold leading-snug ${text}`}
        >
          {getName(product)}
        </h3>

        {categoryBrand.length > 0 && (
          <p className={`mt-2 truncate text-[11px] font-semibold uppercase tracking-wide ${muted}`}>
            {categoryBrand.join(" · ")}
          </p>
        )}

        <p className={`mt-3 line-clamp-2 min-h-10 text-sm leading-5 ${muted}`}>
          {product?.description ||
            product?.shortDescription ||
            "No description available."}
        </p>

        <ProductPrice product={product} />

        <div className="mt-3 flex min-h-7 flex-wrap gap-1.5">
          {tags.map((tag, i) => (
            <span
              key={`${tag}-${i}`}
              className={`max-w-full truncate rounded-lg px-2.5 py-1 text-[11px] ${chip}`}
            >
              {tag}
            </span>
          ))}
        </div>

        <div className={`mt-auto border-t pt-4 ${divider}`}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Link to={getProductPath(id, "view")} className={neutralButton}>
              <Eye size={14} /> View
            </Link>

            <Link to={getProductPath(id, "edit")} className={neutralButton}>
              <Pencil size={14} /> Edit
            </Link>

            <Link
              to={getProductPath(id, "quick-edit")}
              className={neutralButton}
            >
              <SlidersHorizontal size={14} /> Quick edit
            </Link>
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              disabled={isDeleting || id == null}
              onClick={() => onDelete(product)}
              className={dangerButton}
            >
              <Trash2 size={14} />
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ---------- Page sections ---------- */

function PageHeader() {
  return (
    <section className={`${banner} flex flex-wrap items-center gap-4`}>
      <BannerDecor />

      <div className={`h-14 w-14 rounded-2xl ${iconBox}`}>
        <Package size={27} />
      </div>

      <div className="min-w-0 flex-1">
        <p className={eyebrow}>NEXORA · PRODUCT DASHBOARD</p>
        <h1 className={`mt-1 text-3xl font-extrabold tracking-tight ${textColor}`}>
          Products
        </h1>
        <p className={`mt-1 text-sm ${mutedColor}`}>
          Manage your catalog, stock, and product details.
        </p>
      </div>

      <Link to={ADD_PRODUCT_PATH} className={`${primaryButton} group`}>
        <Plus
          size={17}
          className="transition-transform duration-300 ease-in-out group-hover:rotate-90"
        />
        Add Product
      </Link>
    </section>
  );
}

function SearchBar({
  search,
  onSearchChange,
  onSubmit,
  showFilters,
  onToggleFilters,
  onRefresh,
  loading,
}) {
  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-3">
      <label className={searchWrap}>
        <Search size={17} className="shrink-0 text-[#187A63] dark:text-[#D6A85C]" />

        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search products, brands, categories..."
          aria-label="Search products"
          className={`min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500 ${textColor}`}
        />

        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearchChange("")}
            className="cursor-pointer text-slate-400 hover:text-[#187A63] dark:text-[#9DB7B4] dark:hover:text-[#D6A85C]"
          >
            <X size={16} />
          </button>
        )}
      </label>

      <button
        type="button"
        onClick={onToggleFilters}
        aria-expanded={showFilters}
        className={cx(
          buttonBase,
          showFilters
            ? "border-[#187A63] bg-[#E9F5EF] text-[#123C35] dark:border-[#D6A85C]/60 dark:bg-[#D6A85C]/15 dark:text-white"
            : neutralTone
        )}
      >
        <SlidersHorizontal size={15} /> Filters
      </button>

      <button type="submit" className={primaryButton}>
        <Search size={15} /> Search
      </button>

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className={neutralButton}
      >
        <RefreshCw size={15} /> Refresh
      </button>
    </form>
  );
}

function FiltersPanel({
  categoryOptions,
  categoryFilter,
  onCategoryChange,
  subCategoryFilter,
  onSubCategoryChange,
}) {
  const labelClass = `flex items-center gap-2 text-xs font-bold uppercase tracking-wide ${mutedColor}`;

  return (
    <div className={`mt-5 grid grid-cols-1 gap-4 border-t pt-5 md:grid-cols-2 ${divider}`}>
      <label className="flex flex-col gap-2">
        <span className={labelClass}>
          <Boxes size={14} /> Category
        </span>

        <select
          value={categoryFilter}
          onChange={(e) => onCategoryChange(e.target.value)}
          className={`${inputClass} cursor-pointer`}
        >
          <option value="all" className={optionClass}>
            All Categories
          </option>

          {categoryOptions.map((category) => (
            <option key={category} value={category} className={optionClass}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>
          <Tag size={14} /> Subcategory
        </span>

        <input
          value={subCategoryFilter}
          onChange={(e) => onSubCategoryChange(e.target.value)}
          placeholder="e.g. smartphones"
          className={inputClass}
        />
      </label>
    </div>
  );
}

function LoadingState() {
  return (
    <div className={`${panel} flex min-h-72 flex-col items-center justify-center p-8`}>
      <div className={`h-10 w-10 ${spinner}`} />
      <p className={`mt-4 text-sm font-bold ${textColor}`}>
        Loading products...
      </p>
      <p className={`mt-1 text-xs ${muted}`}>
        Fetching your inventory.
      </p>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className={`${panel} p-8 text-center`}>
      <div className={`mx-auto h-12 w-12 ${errorBadge}`}>!</div>

      <h3 className={`mt-3 text-lg font-extrabold ${textColor}`}>
        Could not load products
      </h3>

      <p className={`mx-auto mt-2 max-w-lg break-words text-sm ${muted}`}>
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className={`${primaryButton} mt-5`}
      >
        Try again
      </button>
    </div>
  );
}

function EmptyState({ hasProducts, onReset }) {
  return (
    <div className={`${panel} flex min-h-64 flex-col items-center justify-center p-8 text-center`}>
      <div className={`h-14 w-14 rounded-2xl ${iconBox}`}>
        <Package size={27} />
      </div>

      <h3 className={`mt-4 text-lg font-extrabold ${textColor}`}>
        {hasProducts ? "No matching products" : "No products yet"}
      </h3>

      <p className={`mt-2 max-w-sm text-sm ${muted}`}>
        {hasProducts
          ? "Try another search or reset the filters."
          : "There are no products available to display."}
      </p>

      {hasProducts ? (
        <button
          type="button"
          onClick={onReset}
          className={`${neutralButton} mt-4`}
        >
          Reset filters
        </button>
      ) : (
        <Link to={ADD_PRODUCT_PATH} className={`${primaryButton} mt-4`}>
          <PackagePlus size={15} /> Add Product
        </Link>
      )}
    </div>
  );
}

function Pagination({ currentPage, totalPages, totalItems, onChange }) {
  const pageNumbers = Array.from(
    { length: totalPages },
    (_, i) => i + 1
  ).filter(
    (n) =>
      n === 1 ||
      n === totalPages ||
      Math.abs(n - currentPage) <= 1
  );

  return (
    <nav
      aria-label="Pagination"
      className={`${panel} flex flex-wrap items-center justify-between gap-3 p-4`}
    >
      <p className={`text-sm ${muted}`}>
        Page {currentPage} of {totalPages} · {totalItems} products
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => onChange(currentPage - 1)}
          className={neutralButton}
        >
          Previous
        </button>

        {pageNumbers.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={cx(
              buttonBase,
              "h-9 min-w-9",
              n === currentPage
                ? "border-[#123C35] bg-[#123C35] text-white dark:border-[#D6A85C] dark:bg-[#D6A85C] dark:text-[#123C35]"
                : neutralTone
            )}
          >
            {n}
          </button>
        ))}

        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => onChange(currentPage + 1)}
          className={neutralButton}
        >
          Next
        </button>
      </div>
    </nav>
  );
}

function DeleteModal({ product, deleting, onCancel, onConfirm }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape" && !deleting) onCancel();
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [deleting, onCancel]);

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !deleting) onCancel();
  };

  return (
    <div className={backdrop} onMouseDown={handleBackdropClick}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className={`${panel} my-auto w-full max-w-md !rounded-3xl p-6 shadow-2xl sm:p-7 ${textColor}`}
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
          <Trash2 size={25} />
        </div>

        <h2 id="delete-title" className="mt-4 text-center text-xl font-extrabold">
          Delete this product?
        </h2>

        <p className={`mt-3 break-words text-center text-sm leading-6 ${mutedColor}`}>
          <strong className={textColor}>{getName(product)}</strong> will be removed
          permanently. This can't be undone.
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className={neutralButton}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className={`${buttonBase} border-rose-500 bg-rose-600 px-5 py-3 text-white hover:bg-rose-700`}
          >
            <Trash2 size={14} />
            {deleting ? "Deleting..." : "Delete product"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [subCategoryFilter, setSubCategoryFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = (message, type = "success") =>
    setToast({ message, type });

  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  /* ----- Load products ----- */

  const loadProducts = useCallback(async (signal) => {
    setLoading(true);
    setError("");

    try {
      setProducts(await getProducts({ signal }));
    } catch (err) {
      if (!signal?.aborted) {
        setError(
          getApiErrorMessage(
            err,
            "Could not load products. Please try again."
          )
        );
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        loadProducts(controller.signal);
      }
    });

    return () => controller.abort();
  }, [loadProducts]);

  /* ----- Filters and pagination ----- */

  const categoryOptions = useMemo(() => {
    const seen = new Map();

    const fromProducts = products
      .map(getCategory)
      .filter((name) => name !== "Uncategorized");

    [...BASE_CATEGORIES, ...fromProducts].forEach((category) => {
      const key = category.toLowerCase();
      if (!seen.has(key)) seen.set(key, category);
    });

    return [...seen.values()];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const subQuery = subCategoryFilter.trim().toLowerCase();

    return products.filter(
      (product) =>
        matchesSearch(product, query) &&
        matchesCategory(product, categoryFilter) &&
        matchesSubCategory(product, subQuery)
    );
  }, [products, search, categoryFilter, subCategoryFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const isFiltering =
    Boolean(search || subCategoryFilter) ||
    categoryFilter !== "all";

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleCategoryChange = (value) => {
    setCategoryFilter(value);
    setPage(1);
  };

  const handleSubCategoryChange = (value) => {
    setSubCategoryFilter(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setSubCategoryFilter("");
    setPage(1);
  };

  /* ----- Stats ----- */

  const featuredCount = products.filter(isFeatured).length;
  const inStockCount = products.filter(
    (p) => getStock(p) > 0
  ).length;
  const outOfStockCount = products.length - inStockCount;

  const percentOf = (count) =>
    products.length
      ? Math.round((count / products.length) * 100)
      : 0;

  /* ----- Delete ----- */

  const closeDeleteModal = useCallback(
    () => setDeleteTarget(null),
    []
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const id = getId(deleteTarget);

    if (id == null || String(id).trim() === "") {
      notify("This product has no valid ID.", "error");
      setDeleteTarget(null);
      return;
    }

    setDeletingId(String(id));

    try {
      await deleteProduct(id);

      setProducts((previous) =>
        previous.filter(
          (p) => String(getId(p)) !== String(id)
        )
      );

      setDeleteTarget(null);
      notify("Product deleted successfully.");
    } catch (err) {
      notify(
        getApiErrorMessage(err, "Could not delete this product."),
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  };

  /* ----- Render ----- */

  const showContent = !loading && !error;
  const hasResults = filteredProducts.length > 0;

  return (
    <div className={pageBg}>
      <PageHeader />

      <section
        className="grid grid-cols-2 gap-4 xl:grid-cols-4"
        aria-label="Product statistics"
      >
        <StatCard
          icon={Package}
          label="Total products"
          value={products.length}
          trend="up"
          badge="All"
          percent={products.length ? 100 : 0}
        />

        <StatCard
          icon={Star}
          label="Featured"
          value={featuredCount}
          trend="up"
          badge={`${percentOf(featuredCount)}%`}
          percent={percentOf(featuredCount)}
        />

        <StatCard
          icon={TrendingUp}
          label="In stock"
          value={inStockCount}
          trend="up"
          badge={`${percentOf(inStockCount)}%`}
          percent={percentOf(inStockCount)}
        />

        <StatCard
          icon={PackageX}
          label="Out of stock"
          value={outOfStockCount}
          trend="down"
          badge={`${percentOf(outOfStockCount)}%`}
          percent={percentOf(outOfStockCount)}
        />
      </section>

      <section className={`${panel} p-4 sm:p-5`}>
        <SearchBar
          search={search}
          onSearchChange={handleSearchChange}
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
          }}
          showFilters={showFilters}
          onToggleFilters={() =>
            setShowFilters((value) => !value)
          }
          onRefresh={() => loadProducts()}
          loading={loading}
        />

        {showFilters && (
          <FiltersPanel
            categoryOptions={categoryOptions}
            categoryFilter={categoryFilter}
            onCategoryChange={handleCategoryChange}
            subCategoryFilter={subCategoryFilter}
            onSubCategoryChange={handleSubCategoryChange}
          />
        )}

        {isFiltering && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className={`text-xs ${muted}`}>
              Showing {filteredProducts.length} matching product(s)
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className={`cursor-pointer text-xs font-bold hover:underline ${accentText}`}
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {loading && <LoadingState />}

      {!loading && error && (
        <ErrorState
          message={error}
          onRetry={() => loadProducts()}
        />
      )}

      {showContent && !hasResults && (
        <EmptyState
          hasProducts={products.length > 0}
          onReset={resetFilters}
        />
      )}

      {showContent && hasResults && (
        <>
          <section
            className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3"
            aria-label="Products"
          >
            {visibleProducts.map((product, i) => (
              <ProductCard
                key={getId(product) ?? `${getName(product)}-${i}`}
                product={product}
                deletingId={deletingId}
                onDelete={setDeleteTarget}
              />
            ))}
          </section>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredProducts.length}
              onChange={setPage}
            />
          )}
        </>
      )}

      {deleteTarget && (
        <DeleteModal
          product={deleteTarget}
          deleting={Boolean(deletingId)}
          onCancel={closeDeleteModal}
          onConfirm={handleDelete}
        />
      )}

      <Toast
        toast={toast}
        onClose={() => setToast(null)}
      />
    </div>
  );
}