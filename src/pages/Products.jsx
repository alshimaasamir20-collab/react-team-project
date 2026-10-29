import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Boxes,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImageOff,
  Package,
  PackageX,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
  Tag,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import api from "../services/api";

/* ------------------------------------------------------------------ */
/* Palette (light / dark). Page background: #FFFDF7 / #102A25.        */
/* Dark mode follows the same `dark` variant the Layout switcher uses. */
/* ------------------------------------------------------------------ */
const CARD = "bg-white dark:bg-[#1B3B33]";
const BORDER = "border-[#E5E7EB] dark:border-[#31564C]";
const TEXT = "text-[#1F2937] dark:text-[#F9FAFB]";
const MUTED = "text-[#64748B] dark:text-[#CBD5D1]";
const SOFT = "bg-slate-50 dark:bg-white/5";
const PLACEHOLDER = "placeholder:text-[#64748B] dark:placeholder:text-[#CBD5D1]";

const BASE_CATEGORIES = ["electronics", "phones", "fashion", "home", "beauty", "sports"];
const PAGE_SIZE = 12;
// Auto-change of product images (ms). Set to 0 to use arrows and dots only.
const AUTO_ROTATE_MS = 4000;

/* ------------------------------------------------------------------ */
/* Data helpers (defensive: exact API field names may differ)          */
/* ------------------------------------------------------------------ */
const extractProducts = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.data?.products)) return data.data.products;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
};

const getId = (product) => product?._id ?? product?.id ?? product?.productId;
const getName = (product) => product?.name ?? product?.title ?? "Unnamed Product";
const getPrice = (product) => Number(product?.price ?? product?.regularPrice ?? 0);
const getSalePrice = (product) => Number(product?.discountPrice ?? product?.salePrice ?? 0);
const getStock = (product) =>
  Number(product?.stock ?? product?.quantity ?? product?.countInStock ?? 0);
const isFeatured = (product) => Boolean(product?.featured ?? product?.isFeatured);

const nameOf = (value) => (typeof value === "string" ? value : value?.name ?? "");

const urlOf = (image) =>
  typeof image === "string" ? image : image?.url ?? image?.secure_url ?? "";

const getImages = (product) => {
  const toList = (value) => (Array.isArray(value) ? value : value ? [value] : []);
  const list = [
    ...toList(product?.images),
    ...toList(product?.gallery),
    ...toList(product?.photos),
    ...toList(product?.imageUrls),
    ...toList(product?.image),
    ...toList(product?.thumbnail),
  ];
  return [...new Set(list.map(urlOf).filter(Boolean))];
};

// ["electronics", "accessories"]
const getCategoryPath = (product) => {
  const names = [];
  const category = product?.category;

  if (Array.isArray(product?.categories)) {
    names.push(...product.categories.map(nameOf));
  } else if (category && typeof category === "object") {
    if (category.parent && typeof category.parent === "object") {
      names.push(nameOf(category.parent));
    }
    names.push(nameOf(category));
  } else if (category) {
    names.push(category);
  }

  const sub = product?.subCategory ?? product?.subcategory;
  if (sub) names.push(nameOf(sub));

  return names.filter(Boolean);
};

const getCategory = (product) => getCategoryPath(product)[0] ?? "Uncategorized";
const getSubCategory = (product) => getCategoryPath(product).slice(1).join(" ");
const getBrand = (product) => nameOf(product?.brand) || "Unbranded";

const getTags = (product) =>
  Array.isArray(product?.tags) ? product.tags.map(nameOf).filter(Boolean) : [];

const formatPrice = (value) => `$${Number(Number(value).toFixed(2))}`;

/* ------------------------------------------------------------------ */
/* Stat card                                                           */
/* ------------------------------------------------------------------ */
const STAT_TONES = {
  cyan: "bg-cyan-500/15 text-cyan-500",
  amber: "bg-amber-400/20 text-amber-500",
  green: "bg-emerald-500/15 text-emerald-500",
  rose: "bg-rose-500/15 text-rose-500",
};

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <article className={`min-w-0 rounded-2xl border ${BORDER} ${CARD} p-4 shadow-sm sm:p-5`}>
      <div
        className={`mb-4 flex h-9 w-9 items-center justify-center rounded-xl ${STAT_TONES[tone]}`}
      >
        <Icon size={16} />
      </div>
      <p className="text-2xl font-extrabold leading-none">{value}</p>
      <p className={`mt-1.5 text-xs ${MUTED}`}>{label}</p>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Product card                                                        */
/* ------------------------------------------------------------------ */
const ACTION_BUTTON = `inline-flex items-center gap-1.5 rounded-lg border ${BORDER} px-3 py-1.5 text-[11px] font-medium ${MUTED} transition hover:border-cyan-500 hover:text-cyan-500`;

function ProductCard({ product, deletingId, onDelete, onView, onEdit, onQuickEdit }) {
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState({});
  const [hovered, setHovered] = useState(false);

  const id = getId(product);
  const name = getName(product);
  const stock = getStock(product);
  const images = getImages(product).filter((src) => !broken[src]);
  const hasImages = images.length > 0;
  const active = hasImages ? index % images.length : 0;

  // Auto-change (paused while the card is hovered). The delay differs a little
  // per card so they don't all change at the same moment.
  const delay = AUTO_ROTATE_MS + (String(id ?? name).length % 5) * 300;
  useEffect(() => {
    if (!AUTO_ROTATE_MS || hovered || images.length < 2) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setTimeout(() => setIndex((active + 1) % images.length), delay);
    return () => clearTimeout(timer);
  }, [images.length, active, delay, hovered]);

  const showPrevious = () => setIndex((active - 1 + images.length) % images.length);
  const showNext = () => setIndex((active + 1) % images.length);

  const price = getPrice(product);
  const sale = getSalePrice(product);
  const hasDiscount = sale > 0 && sale < price;
  const finalPrice = hasDiscount ? sale : price;

  const path = [...getCategoryPath(product), getBrand(product)].filter(
    (item) => item !== "Unbranded"
  );
  const tags = getTags(product).slice(0, 4);
  const isDeleting = deletingId === String(id);

  return (
    <article
      className={`group flex min-w-0 flex-col overflow-hidden rounded-2xl border ${BORDER} ${CARD} shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-cyan-500/50 hover:shadow-xl hover:shadow-cyan-500/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={`relative aspect-[1.4/1] overflow-hidden ${SOFT}`}>
        {hasImages ? (
          <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
            {images.map((src, imageIndex) => (
              <img
                key={src}
                src={src}
                alt={imageIndex === active ? name : ""}
                loading="lazy"
                onError={() => setBroken((previous) => ({ ...previous, [src]: true }))}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  imageIndex === active ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>
        ) : (
          <div className={`flex h-full flex-col items-center justify-center gap-2 ${MUTED}`}>
            <ImageOff size={32} />
            <span className="text-xs">No image available</span>
          </div>
        )}

        {isFeatured(product) && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-1 text-[10px] font-bold text-amber-950">
            <Star size={10} />
            Featured
          </span>
        )}

        <span
          className={`absolute bottom-3 right-3 rounded-full px-2.5 py-1 text-[10px] font-bold ${
            stock > 0 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-600"
          }`}
        >
          {stock > 0 ? `${stock} in stock` : "Out of Stock"}
        </span>

        <div className="pointer-events-none absolute inset-x-3 top-1/2 flex -translate-y-1/2 items-center justify-between transition-opacity md:opacity-0 md:focus-within:opacity-100 md:group-hover:opacity-100">
          <button
            type="button"
            aria-label="Previous image"
            disabled={images.length < 2}
            onClick={showPrevious}
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#1F2937] shadow-md backdrop-blur-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white/85"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            aria-label="Next image"
            disabled={images.length < 2}
            onClick={showNext}
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#1F2937] shadow-md backdrop-blur-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white/85"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
          {(images.length ? images : [null]).map((src, dot) => (
            <button
              key={src ?? "no-image"}
              type="button"
              aria-label={`Show image ${dot + 1}`}
              aria-current={dot === active}
              disabled={images.length < 2}
              onClick={() => setIndex(dot)}
              className={`h-2 w-2 rounded-full transition disabled:cursor-default ${
                dot === active ? "bg-cyan-400" : "bg-white/70 hover:bg-white"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 title={name} className="line-clamp-2 break-words text-[15px] font-extrabold leading-snug">
          {name}
        </h3>

        {path.length > 0 && (
          <p className={`mt-1 truncate text-[10px] uppercase tracking-wide ${MUTED}`}>
            {path.join(" · ")}
          </p>
        )}

        <p className={`mt-3 line-clamp-2 min-h-[2.5rem] text-xs leading-5 ${MUTED}`}>
          {product?.description || "No description available."}
        </p>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-2xl font-extrabold leading-none">{formatPrice(finalPrice)}</span>
          {hasDiscount && (
            <>
              <span className={`text-xs line-through ${MUTED}`}>{formatPrice(price)}</span>
              <span className="text-[11px] font-bold text-emerald-500">
                −{formatPrice(price - sale)} off
              </span>
            </>
          )}
        </div>

        <div className="mt-3 flex min-h-[1.75rem] flex-wrap gap-1.5">
          {tags.map((tag, tagIndex) => (
            <span
              key={`${tag}-${tagIndex}`}
              className={`max-w-full truncate rounded-md border ${BORDER} ${SOFT} px-2 py-1 text-[10px] ${MUTED}`}
            >
              {tag}
            </span>
          ))}
        </div>

        <div className={`mt-auto border-t ${BORDER} pt-4`}>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => onView(product)} className={ACTION_BUTTON}>
              <Eye size={12} />
              View
            </button>
            <button type="button" onClick={() => onEdit(product)} className={ACTION_BUTTON}>
              <Pencil size={12} />
              Edit
            </button>
            <button type="button" onClick={() => onQuickEdit(product)} className={ACTION_BUTTON}>
              <SlidersHorizontal size={12} />
              Quick Edit
            </button>
          </div>

          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              disabled={isDeleting || id == null}
              onClick={() => onDelete(product)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300/60 bg-rose-500/10 px-3 py-1.5 text-[11px] font-semibold text-rose-500 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={12} />
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function Products() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [subCategoryFilter, setSubCategoryFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [page, setPage] = useState(1);

  const notify = (message, type = "success") => setToast({ message, type });

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/products");
      setProducts(extractProducts(response.data));
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Could not load products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Fixed list first, plus any extra category found in the data
  const categoryOptions = useMemo(() => {
    const seen = new Map();
    [
      ...BASE_CATEGORIES,
      ...products.map(getCategory).filter((category) => category !== "Uncategorized"),
    ].forEach((category) => {
      const key = category.toLowerCase();
      if (!seen.has(key)) seen.set(key, category);
    });
    return [...seen.values()];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const subQuery = subCategoryFilter.trim().toLowerCase();

    return products.filter((product) => {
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

      return (
        (!query || searchable.includes(query)) &&
        (categoryFilter === "all" ||
          getCategoryPath(product).some(
            (name) => name.toLowerCase() === categoryFilter.toLowerCase()
          )) &&
        (!subQuery || getSubCategory(product).toLowerCase().includes(subQuery))
      );
    });
  }, [products, search, categoryFilter, subCategoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const featuredCount = products.filter(isFeatured).length;
  const inStockCount = products.filter((product) => getStock(product) > 0).length;
  const outOfStockCount = products.length - inStockCount;

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setSubCategoryFilter("");
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const id = getId(deleteTarget);
    if (id == null) {
      notify("This product has no valid ID.", "error");
      setDeleteTarget(null);
      return;
    }

    setDeletingId(String(id));

    try {
      await api.delete(`/products/${id}`);
      setProducts((previous) =>
        previous.filter((product) => String(getId(product)) !== String(id))
      );
      setDeleteTarget(null);
      notify("Product deleted successfully.");
    } catch (err) {
      notify(err.response?.data?.message || err.message || "Could not delete this product.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const goToProduct = (product, suffix = "") => {
    const id = getId(product);
    if (id == null) {
      notify("This product has no valid ID.", "error");
      return;
    }
    navigate(`/dashboard/products/${id}${suffix}`);
  };

  const panel = `rounded-2xl border ${BORDER} ${CARD}`;
  const fieldClass = `w-full rounded-xl border ${BORDER} ${SOFT} px-3 py-3 text-xs outline-none transition focus:border-cyan-500 ${TEXT} [color-scheme:light] dark:[color-scheme:dark] ${PLACEHOLDER}`;
  const optionClass = "bg-white text-[#1F2937] dark:bg-[#1B3B33] dark:text-[#F9FAFB]";
  const labelClass = `flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide ${MUTED}`;

  return (
    <div
      className={`min-h-screen w-full min-w-0 space-y-5 bg-[#FFFDF7] p-4 dark:bg-[#102A25] sm:p-6 ${TEXT}`}
    >
      {/* Hero */}
      <section
        className={`flex flex-wrap items-center gap-4 rounded-3xl border ${BORDER} bg-gradient-to-r from-white to-cyan-500/10 p-5 shadow-[0_0_40px_rgba(6,182,212,0.12)] dark:from-[#1B3B33] sm:p-6`}
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/15 text-cyan-500">
          <Package size={22} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold tracking-[0.3em] text-cyan-500">
            PRODUCT DASHBOARD
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Products</h1>
        </div>

        <button
          type="button"
          onClick={() => navigate("/dashboard/products/new")}
          className="group inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/30 transition hover:bg-cyan-600"
        >
          <Plus size={16} className="transition-transform duration-300 group-hover:rotate-90" />
          Add Product
        </button>
      </section>

      {/* Stats */}
      <section
        className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
        aria-label="Product statistics"
      >
        <StatCard icon={Package} label="Total" value={products.length} tone="cyan" />
        <StatCard icon={Star} label="Featured" value={featuredCount} tone="amber" />
        <StatCard icon={TrendingUp} label="In Stock" value={inStockCount} tone="green" />
        <StatCard icon={PackageX} label="Out of Stock" value={outOfStockCount} tone="rose" />
      </section>

      {/* Search + filters */}
      <section className={`${panel} p-4`}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
          }}
          className="flex flex-wrap items-center gap-3"
        >
          <label
            className={`flex min-w-[200px] flex-1 items-center gap-3 rounded-xl border ${BORDER} ${SOFT} px-3 focus-within:border-cyan-500`}
          >
            <Search size={16} className={MUTED} />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search products..."
              aria-label="Search products"
              className={`min-w-0 flex-1 bg-transparent py-3 text-xs outline-none ${PLACEHOLDER}`}
            />
          </label>

          <button
            type="button"
            onClick={() => setShowFilters((previous) => !previous)}
            aria-expanded={showFilters}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition ${
              showFilters
                ? "border-cyan-300 bg-cyan-500/10 text-cyan-600 dark:border-cyan-500/50 dark:text-cyan-400"
                : `${BORDER} ${MUTED}`
            }`}
          >
            <SlidersHorizontal size={14} />
            Filters
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-xs font-bold text-white shadow-md shadow-cyan-500/30 transition hover:bg-cyan-600"
          >
            <Search size={14} />
            Search
          </button>
        </form>

        {showFilters && (
          <div className={`mt-4 grid grid-cols-1 gap-4 border-t ${BORDER} pt-4 md:grid-cols-2`}>
            <label className="flex flex-col gap-2">
              <span className={labelClass}>
                <Boxes size={13} />
                Category
              </span>
              <select
                value={categoryFilter}
                onChange={(event) => {
                  setCategoryFilter(event.target.value);
                  setPage(1);
                }}
                className={fieldClass}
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
                <Tag size={13} />
                Subcategory
              </span>
              <input
                type="text"
                value={subCategoryFilter}
                onChange={(event) => {
                  setSubCategoryFilter(event.target.value);
                  setPage(1);
                }}
                placeholder="e.g. smartphones"
                className={fieldClass}
              />
            </label>
          </div>
        )}
      </section>

      {/* Loading */}
      {loading && (
        <div className={`${panel} flex min-h-72 flex-col items-center justify-center`}>
          <div className={`h-10 w-10 animate-spin rounded-full border-4 ${BORDER} border-t-cyan-500`} />
          <p className="mt-4 text-sm font-semibold">Loading products...</p>
          <p className={`mt-1 text-xs ${MUTED}`}>Fetching your inventory.</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div role="alert" className={`${panel} p-8 text-center`}>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/15 text-xl font-bold text-rose-500">
            !
          </div>
          <h3 className="mt-3 text-lg font-extrabold">Could not load products</h3>
          <p className={`mx-auto mt-2 max-w-lg break-words text-sm ${MUTED}`}>{error}</p>
          <button
            type="button"
            onClick={loadProducts}
            className="mt-5 rounded-xl bg-cyan-500 px-5 py-3 text-xs font-bold text-white transition hover:bg-cyan-600"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filteredProducts.length === 0 && (
        <div
          className={`flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed ${BORDER} bg-white/60 p-8 text-center dark:bg-white/[0.03]`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-500">
            <Package size={26} />
          </div>
          <h3 className="mt-4 text-lg font-extrabold">
            {products.length === 0
              ? "No products yet"
              : categoryFilter !== "all"
                ? `No products in “${categoryFilter}”`
                : "No matching products"}
          </h3>
          <p className={`mt-2 max-w-sm text-sm ${MUTED}`}>
            {products.length === 0
              ? "Add your first product to start building the catalog."
              : categoryFilter !== "all"
                ? "Nothing is listed under this category yet. Choose another category or reset the filters."
                : "Try a different search or reset the filters."}
          </p>
          {products.length === 0 ? (
            <button
              type="button"
              onClick={() => navigate("/dashboard/products/new")}
              className="mt-4 rounded-xl bg-cyan-500 px-5 py-3 text-xs font-bold text-white transition hover:bg-cyan-600"
            >
              Add product
            </button>
          ) : (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-xl border border-cyan-500 px-4 py-2.5 text-xs font-bold text-cyan-500 transition hover:bg-cyan-500/10"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {/* Grid */}
      {!loading && !error && filteredProducts.length > 0 && (
        <>
          <section
            className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
            aria-label="Products"
          >
            {visibleProducts.map((product, index) => (
              <ProductCard
                key={getId(product) ?? `${getName(product)}-${index}`}
                product={product}
                deletingId={deletingId}
                onDelete={setDeleteTarget}
                onView={(item) => goToProduct(item)}
                onEdit={(item) => goToProduct(item, "/edit")}
                onQuickEdit={(item) => goToProduct(item, "/quick-edit")}
              />
            ))}
          </section>

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className={`${panel} flex flex-wrap items-center justify-between gap-3 p-4`}
            >
              <p className={`text-xs ${MUTED}`}>
                Page {currentPage} of {totalPages} · {filteredProducts.length} products
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                  className={`rounded-lg border ${BORDER} px-3 py-2 text-xs disabled:opacity-40`}
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (number) =>
                      number === 1 ||
                      number === totalPages ||
                      Math.abs(number - currentPage) <= 1
                  )
                  .map((number) => (
                    <button
                      key={number}
                      type="button"
                      onClick={() => setPage(number)}
                      className={`h-9 min-w-9 rounded-lg px-3 text-xs font-bold ${
                        number === currentPage ? "bg-cyan-500 text-white" : `border ${BORDER}`
                      }`}
                    >
                      {number}
                    </button>
                  ))}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage(currentPage + 1)}
                  className={`rounded-lg border ${BORDER} px-3 py-2 text-xs disabled:opacity-40`}
                >
                  Next
                </button>
              </div>
            </nav>
          )}
        </>
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deletingId) setDeleteTarget(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className={`w-full max-w-md rounded-2xl border ${BORDER} ${CARD} p-6 shadow-2xl`}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/15 text-rose-500">
              <Trash2 size={24} />
            </div>

            <h2 id="delete-title" className="mt-4 text-center text-xl font-extrabold">
              Delete this product?
            </h2>

            <p className={`mt-3 break-words text-center text-sm leading-6 ${MUTED}`}>
              <strong className={TEXT}>{getName(deleteTarget)}</strong> will be removed
              permanently. This can't be undone.
            </p>

            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setDeleteTarget(null)}
                className={`rounded-xl border ${BORDER} px-5 py-3 text-xs font-bold disabled:opacity-50`}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={handleDelete}
                className="rounded-xl bg-rose-600 px-5 py-3 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
              >
                {deletingId ? "Deleting..." : "Delete product"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[60] flex max-w-[calc(100vw-40px)] items-center gap-3 rounded-xl border ${BORDER} ${CARD} p-4 text-sm shadow-xl`}
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              toast.type === "error"
                ? "bg-rose-500/15 text-rose-500"
                : "bg-emerald-500/15 text-emerald-500"
            }`}
          >
            {toast.type === "error" ? "!" : "✓"}
          </span>

          <span className="break-words">{toast.message}</span>

          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Close notification"
            className={`ml-1 ${MUTED}`}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}