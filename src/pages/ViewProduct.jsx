

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImageOff,
  Pencil,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
} from "lucide-react";
import { getApiErrorMessage, getProduct } from "../api/products.api";
import BannerDecor from "../components/BannerDecor";
import {
  banner,
  buttonBase as buttonSmall,
  chip,
  errorBadge,
  eyebrow as eyebrowBase,
  featuredBadge,
  iconBox as iconBoxBase,
  imageBg,
  infoBox,
  mutedColor,
  neutralTone,
  pageBg,
  panel,
  primaryTone,
  roundImageButton,
  spinner,
  stockOk,
  stockOut,
  textColor,
  accentText,
} from "../styles/theme";

const PRODUCTS_PATH = "/products";

/* ---------- Helpers ---------- */

const nameOf = (value) => (typeof value === "string" ? value : value?.name ?? "");
const urlOf = (value) =>
  typeof value === "string" ? value : value?.url ?? value?.secure_url ?? "";
const toList = (value) => (Array.isArray(value) ? value : value ? [value] : []);
const toNumber = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const money = (value) => `$${toNumber(value).toFixed(2)}`;

function getImages(product) {
  const all = [
    ...toList(product?.images),
    ...toList(product?.gallery),
    ...toList(product?.image),
    ...toList(product?.thumbnail),
  ];

  return [...new Set(all.map(urlOf).filter(Boolean))];
}

/* ---------- Styles (shared light / dark theme: src/styles/theme.js) ---------- */

const card = `min-w-0 p-5 sm:p-6 ${panel}`;

const muted = `text-sm leading-[1.6] ${mutedColor}`;
const title = ` ${textColor}`;
const eyebrow = eyebrowBase;

const iconBox = iconBoxBase;

const buttonBase = `${buttonSmall} px-4 py-2.5`;

const neutralButton = `${buttonBase} ${neutralTone}`;

const primaryButton = `${buttonBase} ${primaryTone}`;

const pageBackground = pageBg;

/* ---------- Small components ---------- */

function InfoCard({ label, value, accent }) {
  return (
    <div className={card}>
      <p className={eyebrow}>{label}</p>
      <p
        className={`mt-3 break-words text-2xl font-extrabold tracking-tight ${
          accent ?? title
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function Gallery({ images, name }) {
  const [selected, setSelected] = useState(0);
  const [broken, setBroken] = useState({});

  const visible = images.filter((src) => !broken[src]);
  const active = visible.length ? selected % visible.length : 0;

  const go = (step) => {
    if (visible.length > 1) setSelected((active + step + visible.length) % visible.length);
  };

  const arrow = `${roundImageButton} absolute top-1/2 h-10 w-10 -translate-y-1/2`;

  return (
    <div className="flex flex-col gap-4">
      <div className={`relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 ${imageBg}`}>
        {visible.length > 0 ? (
          <img
            src={visible[active]}
            alt={name}
            onError={() => setBroken((p) => ({ ...p, [visible[active]]: true }))}
            className="h-full w-full object-contain"
          />
        ) : (
          <div className={`flex h-full flex-col items-center justify-center gap-2 ${muted}`}>
            <ImageOff size={38} />
            <span className="text-xs">No image available</span>
          </div>
        )}

        {visible.length > 1 && (
          <>
            <button type="button" aria-label="Previous image" onClick={() => go(-1)} className={`${arrow} left-3`}>
              <ChevronLeft size={20} />
            </button>
            <button type="button" aria-label="Next image" onClick={() => go(1)} className={`${arrow} right-3`}>
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      {visible.length > 1 && (
        <div className="flex flex-wrap gap-3">
          {visible.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setSelected(i)}
              aria-label={`Show image ${i + 1}`}
              className={`h-20 w-28 cursor-pointer overflow-hidden rounded-xl border-2 bg-white transition ${
                i === active
                  ? "border-emerald-500 dark:border-emerald-400"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Page ---------- */

export default function ViewProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({ key: "", product: null, error: "" });

  const requestKey = `${id}:${reloadKey}`;
  const loading = state.key !== requestKey;
  const { product } = state;
  const error = state.key === requestKey ? state.error : "";

  useEffect(() => {
    const controller = new AbortController();
    const key = `${id}:${reloadKey}`;

    getProduct(id, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setState({ key, product: data, error: "" });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          product: null,
          error: getApiErrorMessage(err, "Could not load this product."),
        });
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  const backButton = (
    <button type="button" onClick={() => navigate(PRODUCTS_PATH)} className={neutralButton}>
      <ArrowLeft size={14} /> Back to products
    </button>
  );

  if (loading) {
    return (
      <main className={pageBackground}>
        <div className={`${card} flex min-h-72 flex-col items-center justify-center p-8`}>
          <div className={`h-10 w-10 ${spinner}`} />
          <p className={`mt-4 text-sm font-bold ${title}`}>Loading product...</p>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className={pageBackground}>
        <div role="alert" className={`${card} p-8 text-center`}>
          <div className={`mx-auto h-12 w-12 ${errorBadge}`}>
            !
          </div>
          <h2 className={`mt-3 text-lg font-extrabold ${title}`}>Could not load this product</h2>
          <p className={`mx-auto mt-2 max-w-lg break-words ${muted}`}>{error}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {backButton}
            <button type="button" onClick={() => setReloadKey((k) => k + 1)} className={primaryButton}>
              <RefreshCw size={14} /> Try again
            </button>
          </div>
        </div>
      </main>
    );
  }

  const name = product.name || product.title || "Unnamed Product";
  const price = toNumber(product.price ?? product.regularPrice);
  const sale = toNumber(product.discountPrice ?? product.salePrice);
  const hasDiscount = sale > 0 && sale < price;
  const stock = toNumber(product.stock ?? product.quantity ?? product.countInStock);
  const featured = Boolean(product.featured ?? product.isFeatured);
  const active = product.isActive ?? product.active ?? true;
  const tags = Array.isArray(product.tags) ? product.tags.map(nameOf).filter(Boolean) : [];
  const category = nameOf(product.category);
  const subcategory = nameOf(product.subcategory ?? product.subCategory);
  const brand = nameOf(product.brand);
  const categoryLine = [category, subcategory, brand].filter(Boolean).join(" • ");
  const productId = product._id ?? product.id ?? id;

  return (
    <main className={pageBackground}>
      {/* Header */}
      <header className={banner}>
        <BannerDecor />
        {backButton}

        <div className="mt-[18px] flex flex-col items-start justify-between gap-5 min-[851px]:flex-row min-[851px]:items-center">
          <div className="flex min-w-0 items-center gap-4">
            <span className={`h-14 w-14 rounded-2xl ${iconBox}`}>
              <Eye size={26} />
            </span>

            <div className="min-w-0">
              <p className={eyebrow}>PRODUCT DETAILS</p>
              <h1 className={`mt-1 break-words text-2xl font-extrabold tracking-tight min-[521px]:text-3xl ${title}`}>
                {name}
              </h1>
              <p className={`mt-1 ${muted}`}>Product details overview</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to={`${PRODUCTS_PATH}/${encodeURIComponent(productId)}/quick-edit`} className={neutralButton}>
              <SlidersHorizontal size={14} /> Quick edit
            </Link>
            <Link to={`${PRODUCTS_PATH}/${encodeURIComponent(productId)}/edit`} className={primaryButton}>
              <Pencil size={14} /> Edit product
            </Link>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: images */}
        <Gallery images={getImages(product)} name={name} />

        {/* Right: details */}
        <div className="flex flex-col gap-5">
          <section className={card}>
            <div className="flex flex-wrap items-center gap-2">
              <p className={eyebrow}>OVERVIEW</p>

              {featured && (
                <span className={`px-3 py-1 text-[11px] ${featuredBadge}`}>
                  <Star size={11} fill="currentColor" /> Featured
                </span>
              )}

              <span
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  active ? stockOk : stockOut
                }`}
              >
                {active ? "Active" : "Inactive"}
              </span>
            </div>

            <h2 className={`mt-3 break-words text-2xl font-extrabold tracking-tight ${title}`}>{name}</h2>

            <p className={`mt-4 whitespace-pre-line break-words ${muted}`}>
              {product.description || "No description available."}
            </p>
          </section>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <InfoCard label="PRICE" value={money(price)} />
            <InfoCard
              label="DISCOUNT PRICE"
              value={hasDiscount ? money(sale) : "—"}
              accent={hasDiscount ? "text-emerald-600 dark:text-emerald-400" : undefined}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <InfoCard
              label="STOCK"
              value={stock > 0 ? `${stock} in stock` : "Out of stock"}
              accent={stock > 0 ? undefined : "text-rose-500 dark:text-rose-300"}
            />
            <InfoCard label="SKU" value={product.sku || "—"} />
          </div>

          <section className={card}>
            <div className="flex items-center gap-2">
              <Tag size={18} className={accentText} />
              <h3 className={`font-extrabold ${title}`}>Tags</h3>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {tags.length > 0 ? (
                tags.map((tag, i) => (
                  <span
                    key={`${tag}-${i}`}
                    className={`rounded-full px-3 py-1.5 text-xs ${chip}`}
                  >
                    #{tag}
                  </span>
                ))
              ) : (
                <p className={muted}>No tags.</p>
              )}
            </div>
          </section>

          <section className={card}>
            <div className="flex items-center gap-2">
              <Boxes size={18} className={accentText} />
              <h3 className={`font-extrabold ${title}`}>Category Info</h3>
            </div>
            <p className={`mt-3 ${muted}`}>{categoryLine || "Uncategorized"}</p>
          </section>

          <section className={`rounded-2xl p-5 sm:p-6 ${infoBox}`}>
            <div className="flex items-center gap-2">
              <Sparkles size={18} className={accentText} />
              <h3 className={`font-extrabold ${title}`}>Highlights</h3>
            </div>
            <p className="mt-3 text-sm leading-[1.6]">
              {product.shortDescription || "No highlights added."}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}