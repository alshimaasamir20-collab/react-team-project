import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Boxes, ChevronLeft, ChevronRight, Eye, ImageOff, Package,
  PackageX, Pencil, Plus, Search, SlidersHorizontal, Star,
  Tag, Trash2, TrendingUp, X
} from "lucide-react";
import api from "../services/api";

const C = {
  deep: "#123C35",
  green: "#187A63",
  mint: "#E9F5EF",
  cream: "#FFFDF7",
  gold: "#D6A85C"
};

const PAGE_SIZE = 12;
const ROTATE_MS = 4000;
const BASE_CATEGORIES = ["electronics", "phones", "fashion", "home", "beauty", "sports"];

const extractProducts = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.data?.products)) return data.data.products;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
};

const getId = (p) => p?._id ?? p?.id ?? p?.productId;
const getName = (p) => p?.name ?? p?.title ?? "Unnamed Product";
const getPrice = (p) => Number(p?.price ?? p?.regularPrice ?? 0);
const getSale = (p) => Number(p?.discountPrice ?? p?.salePrice ?? 0);
const getStock = (p) => Number(p?.stock ?? p?.quantity ?? p?.countInStock ?? 0);
const isFeatured = (p) => Boolean(p?.featured ?? p?.isFeatured);
const nameOf = (v) => typeof v === "string" ? v : v?.name ?? "";
const urlOf = (v) => typeof v === "string" ? v : v?.url ?? v?.secure_url ?? "";

const getImages = (p) => {
  const list = (v) => Array.isArray(v) ? v : v ? [v] : [];
  return [...new Set([
    ...list(p?.images), ...list(p?.gallery), ...list(p?.photos),
    ...list(p?.imageUrls), ...list(p?.image), ...list(p?.thumbnail)
  ].map(urlOf).filter(Boolean))];
};

const getCategoryPath = (p) => {
  const names = [];
  const category = p?.category;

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

const getCategory = (p) => getCategoryPath(p)[0] ?? "Uncategorized";
const getSubCategory = (p) => getCategoryPath(p).slice(1).join(" ");
const getBrand = (p) => nameOf(p?.brand) || "Unbranded";
const getTags = (p) => Array.isArray(p?.tags) ? p.tags.map(nameOf).filter(Boolean) : [];
const formatPrice = (v) => `$${Number(Number(v).toFixed(2))}`;

const panel = "rounded-2xl border border-white/10 bg-[#123C35]/70 shadow-lg shadow-black/10 backdrop-blur-sm";
const text = "text-[#FFFDF7]";
const muted = "text-[#B9D2C8]";

const buttonBase = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition duration-200 focus:outline-none focus:ring-2 focus:ring-[#D6A85C]/50 disabled:cursor-not-allowed disabled:opacity-50";

const neutralButton = `${buttonBase} border-white/15 bg-white/[0.04] text-[#E9F5EF] hover:border-[#D6A85C]/60 hover:bg-[#187A63]/30 hover:text-white`;

const primaryButton = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#187A63] bg-gradient-to-r from-[#187A63] to-[#209579] px-5 py-3 text-sm font-bold text-white shadow-md shadow-black/10 transition duration-200 hover:-translate-y-0.5 hover:from-[#209579] hover:to-[#187A63] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#D6A85C]/60 disabled:cursor-not-allowed disabled:opacity-50";

const inputClass = "w-full rounded-xl border border-white/15 bg-[#123C35]/80 px-3 py-3 text-sm text-[#FFFDF7] outline-none transition placeholder:text-[#A8C3B8] focus:border-[#D6A85C] focus:ring-2 focus:ring-[#D6A85C]/15";

function StatCard({ icon: Icon, label, value, tone }) {
  const tones = {
    green: "bg-[#187A63]/25 text-[#8DDFC3]",
    gold: "bg-[#D6A85C]/15 text-[#E8C681]",
    mint: "bg-[#E9F5EF]/10 text-[#CBEADE]",
    rose: "bg-rose-400/10 text-rose-300"
  };

  return (
    <article className={`${panel} min-w-0 p-5 transition duration-200 hover:-translate-y-1 hover:border-[#D6A85C]/30 hover:shadow-xl`}>
      <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${tones[tone]}`}>
        <Icon size={20} />
      </div>
      <p className={`text-3xl font-extrabold tracking-tight ${text}`}>{value}</p>
      <p className={`mt-1.5 text-sm ${muted}`}>{label}</p>
    </article>
  );
}

function ProductCard({
  product,
  deletingId,
  onDelete,
  onView,
  onEdit,
  onQuickEdit
}) {
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState({});
  const [hovered, setHovered] = useState(false);

  const id = getId(product);
  const name = getName(product);
  const stock = getStock(product);
  const images = getImages(product).filter((src) => !broken[src]);
  const active = images.length ? index % images.length : 0;
  const price = getPrice(product);
  const sale = getSale(product);
  const hasDiscount = sale > 0 && sale < price;
  const finalPrice = hasDiscount ? sale : price;

  const categoryBrand = [
    ...getCategoryPath(product),
    getBrand(product)
  ].filter((v) => v !== "Unbranded");

  const tags = getTags(product).slice(0, 3);
  const isDeleting = deletingId === String(id);
  const multipleImages = images.length > 1;

  useEffect(() => {
    if (hovered || !multipleImages) return undefined;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setIndex((current) => (current + 1) % images.length);
    }, ROTATE_MS);

    return () => clearTimeout(timer);
  }, [images.length, active, hovered, multipleImages]);

  const previousImage = () => {
    if (multipleImages) {
      setIndex((active - 1 + images.length) % images.length);
    }
  };

  const nextImage = () => {
    if (multipleImages) {
      setIndex((active + 1) % images.length);
    }
  };

  return (
    <article
      className={`${panel} group flex min-w-0 flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-[#187A63] hover:shadow-2xl hover:shadow-black/20`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[1.35/1] overflow-hidden bg-gradient-to-br from-[#123C35] to-[#187A63]/30">
        {images.length ? (
          images.map((src, i) => (
            <img
              key={src}
              src={src}
              alt={i === active ? name : ""}
              loading="lazy"
              onError={() =>
                setBroken((prev) => ({ ...prev, [src]: true }))
              }
              className={`absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03] ${i === active ? "opacity-100" : "opacity-0"
                }`}
            />
          ))
        ) : (
          <div className={`flex h-full flex-col items-center justify-center gap-2 ${muted}`}>
            <ImageOff size={34} />
            <span className="text-xs">No image available</span>
          </div>
        )}

        {isFeatured(product) && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#D6A85C] px-3 py-1.5 text-[11px] font-bold text-[#123C35] shadow-md">
            <Star size={12} fill="currentColor" /> Featured
          </span>
        )}

        <span
          className={`absolute bottom-3 right-3 rounded-full px-3 py-1.5 text-[11px] font-bold shadow-md ${stock > 0
              ? "bg-[#E9F5EF] text-[#187A63]"
              : "bg-rose-100 text-rose-700"
            }`}
        >
          {stock > 0 ? `${stock} in stock` : "Out of stock"}
        </span>

        {/* الأسهم تظهر عند الوقوف على الصورة حتى لو كانت صورة واحدة */}
        <button
          type="button"
          aria-label="Previous image"
          aria-disabled={!multipleImages}
          onClick={previousImage}
          className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#FFFDF7]/95 text-[#123C35] opacity-0 shadow-md transition-all duration-200 hover:bg-[#D6A85C] group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A85C]"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          aria-label="Next image"
          aria-disabled={!multipleImages}
          onClick={nextImage}
          className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#FFFDF7]/95 text-[#123C35] opacity-0 shadow-md transition-all duration-200 hover:bg-[#D6A85C] group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A85C]"
        >
          <ChevronRight size={18} />
        </button>

        {multipleImages && (
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                aria-label={`Show image ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 w-2 cursor-pointer rounded-full transition ${i === active ? "bg-[#D6A85C]" : "bg-white/80"
                  }`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3
          title={name}
          className={`line-clamp-2 break-words text-base font-extrabold leading-snug ${text}`}
        >
          {name}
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

        <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className={`text-2xl font-extrabold ${text}`}>
            {formatPrice(finalPrice)}
          </span>

          {hasDiscount && (
            <>
              <span className={`text-sm line-through ${muted}`}>
                {formatPrice(price)}
              </span>
              <span className="text-xs font-bold text-[#D6A85C]">
                Save {formatPrice(price - sale)}
              </span>
            </>
          )}
        </div>

        <div className="mt-3 flex min-h-7 flex-wrap gap-1.5">
          {tags.map((tag, i) => (
            <span
              key={`${tag}-${i}`}
              className="max-w-full truncate rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-[#CBEADE]"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-auto border-t border-white/10 pt-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onView(product)}
              className={neutralButton}
            >
              <Eye size={14} /> View
            </button>

            <button
              type="button"
              onClick={() => onEdit(product)}
              className={neutralButton}
            >
              <Pencil size={14} /> Edit
            </button>

            <button
              type="button"
              onClick={() => onQuickEdit(product)}
              className={neutralButton}
            >
              <SlidersHorizontal size={14} /> Quick edit
            </button>
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              disabled={isDeleting || id == null}
              onClick={() => onDelete(product)}
              className={`${buttonBase} border-rose-400/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20`}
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

function Toast({ toast, onClose }) {
  if (!toast || typeof document === "undefined") return null;

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[9999] flex justify-center px-4">
      <div
        role="status"
        className={`pointer-events-auto flex w-max max-w-[calc(100vw-32px)] items-center gap-3 rounded-2xl border p-4 text-sm shadow-2xl backdrop-blur-xl ${toast.type === "error"
            ? "border-rose-400/30 bg-[#123C35]/95 text-rose-200"
            : "border-[#187A63] bg-[#123C35]/95 text-[#E9F5EF]"
          }`}
      >
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${toast.type === "error"
              ? "bg-rose-500/10 text-rose-300"
              : "bg-[#187A63]/30 text-[#D6A85C]"
            }`}
        >
          {toast.type === "error" ? "!" : "✓"}
        </span>

        <span className="break-words">{toast.message}</span>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="cursor-pointer text-[#B9D2C8] hover:text-[#D6A85C]"
        >
          <X size={16} />
        </button>
      </div>
    </div>,
    document.body
  );
}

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

  const notify = (message, type = "success") => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => setToast(null), 4000);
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
        err.response?.data?.message ||
        err.message ||
        "Could not load products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const categoryOptions = useMemo(() => {
    const seen = new Map();

    [
      ...BASE_CATEGORIES,
      ...products.map(getCategory).filter((v) => v !== "Uncategorized")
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
        ...getTags(product)
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        (!query || searchable.includes(query)) &&
        (
          categoryFilter === "all" ||
          getCategoryPath(product).some(
            (v) => v.toLowerCase() === categoryFilter.toLowerCase()
          )
        ) &&
        (!subQuery || getSubCategory(product).toLowerCase().includes(subQuery))
      );
    });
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

  const featuredCount = products.filter(isFeatured).length;
  const inStockCount = products.filter((p) => getStock(p) > 0).length;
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
        previous.filter((p) => String(getId(p)) !== String(id))
      );

      setDeleteTarget(null);
      notify("Product deleted successfully.");
    } catch (err) {
      notify(
        err.response?.data?.message ||
        err.message ||
        "Could not delete this product.",
        "error"
      );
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

  const labelClass = `flex items-center gap-2 text-xs font-bold uppercase tracking-wide ${muted}`;

  return (
    <div className="min-h-screen w-full min-w-0 space-y-6 rounded-3xl bg-gradient-to-br from-[#123C35] via-[#154B40] to-[#187A63] p-4 text-[#FFFDF7] sm:p-6 lg:p-7">
      <section className="flex flex-wrap items-center gap-4 rounded-3xl border border-white/10 bg-gradient-to-r from-[#187A63]/35 via-[#123C35]/80 to-[#187A63]/20 p-5 shadow-lg sm:p-7">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#D6A85C]/25 bg-[#187A63]/30 text-[#D6A85C]">
          <Package size={27} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-extrabold tracking-[0.25em] text-[#D6A85C]">
            NEXORA · PRODUCT DASHBOARD
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#FFFDF7]">
            Products
          </h1>
          <p className={`mt-1 text-sm ${muted}`}>
            Manage your catalog, stock, and product details.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/dashboard/products/new")}
          className={`${primaryButton} group`}
        >
          <Plus
            size={17}
            className="transition-transform duration-300 ease-in-out group-hover:rotate-90"
          />
          Add Product
        </button>
      </section>

      <section
        className="grid grid-cols-2 gap-4 xl:grid-cols-4"
        aria-label="Product statistics"
      >
        <StatCard icon={Package} label="Total products" value={products.length} tone="green" />
        <StatCard icon={Star} label="Featured" value={featuredCount} tone="gold" />
        <StatCard icon={TrendingUp} label="In stock" value={inStockCount} tone="mint" />
        <StatCard icon={PackageX} label="Out of stock" value={outOfStockCount} tone="rose" />
      </section>

      <section className={`${panel} p-4 sm:p-5`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
          }}
          className="flex flex-wrap items-center gap-3"
        >
          <label className="flex min-w-[220px] flex-1 items-center gap-3 rounded-xl border border-white/15 bg-[#123C35]/70 px-3 transition focus-within:border-[#D6A85C] focus-within:ring-2 focus-within:ring-[#D6A85C]/15">
            <Search size={17} className="shrink-0 text-[#D6A85C]" />

            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products, brands, categories..."
              aria-label="Search products"
              className="min-w-0 flex-1 bg-transparent py-3 text-sm text-[#FFFDF7] outline-none placeholder:text-[#A8C3B8]"
            />

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="cursor-pointer text-[#B9D2C8] hover:text-[#D6A85C]"
              >
                <X size={16} />
              </button>
            )}
          </label>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className={`${buttonBase} ${showFilters
                ? "border-[#D6A85C]/50 bg-[#187A63]/30 text-[#FFFDF7]"
                : "border-white/15 bg-white/[0.04] text-[#CBEADE] hover:bg-white/10"
              }`}
          >
            <SlidersHorizontal size={15} /> Filters
          </button>

          <button type="submit" className={primaryButton}>
            <Search size={15} /> Search
          </button>
        </form>

        {showFilters && (
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-white/10 pt-5 md:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className={labelClass}>
                <Boxes size={14} /> Category
              </span>

              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                className={`${inputClass} cursor-pointer`}
                style={{ colorScheme: "dark" }}
              >
                <option
                  value="all"
                  style={{ backgroundColor: C.deep, color: C.cream }}
                >
                  All Categories
                </option>

                {categoryOptions.map((category) => (
                  <option
                    key={category}
                    value={category}
                    style={{ backgroundColor: C.deep, color: C.cream }}
                  >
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
                onChange={(e) => {
                  setSubCategoryFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. smartphones"
                className={inputClass}
              />
            </label>
          </div>
        )}

        {(search || categoryFilter !== "all" || subCategoryFilter) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className={`text-xs ${muted}`}>
              Showing {filteredProducts.length} matching product(s)
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="cursor-pointer text-xs font-bold text-[#D6A85C] hover:text-[#FFFDF7] hover:underline"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {loading && (
        <div className={`${panel} flex min-h-72 flex-col items-center justify-center p-8`}>
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-[#D6A85C]" />
          <p className="mt-4 text-sm font-bold text-[#FFFDF7]">
            Loading products...
          </p>
          <p className={`mt-1 text-xs ${muted}`}>
            Fetching your inventory.
          </p>
        </div>
      )}

      {!loading && error && (
        <div role="alert" className={`${panel} p-8 text-center`}>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10 text-xl font-bold text-rose-300">
            !
          </div>

          <h3 className="mt-3 text-lg font-extrabold text-[#FFFDF7]">
            Could not load products
          </h3>

          <p className={`mx-auto mt-2 max-w-lg break-words text-sm ${muted}`}>
            {error}
          </p>

          <button
            type="button"
            onClick={loadProducts}
            className={`${primaryButton} mt-5`}
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && filteredProducts.length === 0 && (
        <div className={`${panel} flex min-h-64 flex-col items-center justify-center p-8 text-center`}>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#187A63]/30 text-[#D6A85C]">
            <Package size={27} />
          </div>

          <h3 className="mt-4 text-lg font-extrabold text-[#FFFDF7]">
            {products.length === 0 ? "No products yet" : "No matching products"}
          </h3>

          <p className={`mt-2 max-w-sm text-sm ${muted}`}>
            {products.length === 0
              ? "Add your first product to start building the catalog."
              : "Try another search or reset the filters."}
          </p>

          {products.length === 0 ? (
            <button
              type="button"
              onClick={() => navigate("/dashboard/products/new")}
              className={`${primaryButton} mt-4`}
            >
              <Plus size={15} /> Add Product
            </button>
          ) : (
            <button
              type="button"
              onClick={resetFilters}
              className={`${neutralButton} mt-4`}
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {!loading && !error && filteredProducts.length > 0 && (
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
              <p className={`text-sm ${muted}`}>
                Page {currentPage} of {totalPages} · {filteredProducts.length} products
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                  className={neutralButton}
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (n) =>
                      n === 1 ||
                      n === totalPages ||
                      Math.abs(n - currentPage) <= 1
                  )
                  .map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setPage(n)}
                      className={`${buttonBase} h-9 min-w-9 ${n === currentPage
                          ? "border-[#187A63] bg-[#187A63] text-white"
                          : "border-white/15 text-[#CBEADE] hover:bg-white/10"
                        }`}
                    >
                      {n}
                    </button>
                  ))}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage(currentPage + 1)}
                  className={neutralButton}
                >
                  Next
                </button>
              </div>
            </nav>
          )}
        </>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#061D18]/80 p-4 backdrop-blur-md"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deletingId) {
              setDeleteTarget(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="my-auto w-full max-w-md rounded-3xl border border-white/15 bg-gradient-to-br from-[#123C35] to-[#17483D] p-6 text-[#FFFDF7] shadow-2xl shadow-black/40 sm:p-7"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-300">
              <Trash2 size={25} />
            </div>

            <h2 id="delete-title" className="mt-4 text-center text-xl font-extrabold">
              Delete this product?
            </h2>

            <p className="mt-3 break-words text-center text-sm leading-6 text-[#B9D2C8]">
              <strong className="text-[#FFFDF7]">
                {getName(deleteTarget)}
              </strong>{" "}
              will be removed permanently. This can't be undone.
            </p>

            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setDeleteTarget(null)}
                className={neutralButton}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={handleDelete}
                className={`${buttonBase} border-rose-500 bg-rose-600 px-5 py-3 text-white hover:bg-rose-700`}
              >
                <Trash2 size={14} />
                {deletingId ? "Deleting..." : "Delete product"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}