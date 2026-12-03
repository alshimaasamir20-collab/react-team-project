import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import api from "../api/axios";

const readDark = () => {
  for (const n of [document.documentElement, document.body]) {
    const attr = n.dataset.theme || n.dataset.mode || n.getAttribute("data-bs-theme");
    if (n.classList.contains("dark") || attr === "dark") return true;
    if (n.classList.contains("light") || attr === "light") return false;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};

function useIsDark() {
  const [isDark, setIsDark] = useState(readDark);

  useEffect(() => {
    const update = () => setIsDark(readDark());
    const observer = new MutationObserver(update);

    const opts = {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-mode", "data-bs-theme"],
    };

    observer.observe(document.documentElement, opts);
    observer.observe(document.body, opts);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", update);

    return () => {
      observer.disconnect();
      mq.removeEventListener("change", update);
    };
  }, []);

  return isDark;
}

const themes = {
  light: {
    page: "bg-[#F5F9F6]",
    text: "text-[#1F2937]",
    muted: "text-[#64748B]",
    card: "bg-white border-[#E2EAE5]",
    soft: "bg-[#F0F7F3] border-[#DCEBE3]",
    head: "bg-[#E9F5EF] text-[#123C35]",
    row: "border-[#E8EEE9] hover:bg-[#F0F7F3]",
    field: "border-[#DCE5DF] bg-white text-[#1F2937] placeholder:text-[#94A3B8]",
    divider: "border-[#E2EAE5]",
    accent: "text-[#187A63]",
  },

  dark: {
    page: "bg-[#0C1714]",
    text: "text-[#F1F5F3]",
    muted: "text-[#B6C8C0]",
    card: "bg-[#172D26] border-[#31564C]",
    soft: "bg-[#1B382F] border-[#31564C]",
    head: "bg-[#123C35] text-[#D5EEE3]",
    row: "border-[#31564C] hover:bg-[#1B382F]",
    field: "border-[#31564C] bg-[#172D26] text-[#F1F5F3] placeholder:text-[#91A99E]",
    divider: "border-[#31564C]",
    accent: "text-[#63C6A2]",
  },
};

const gold = {
  bg: "bg-[#D6A85C]/20",
  light: "text-[#9A6F1E]",
  dark: "text-[#D6A85C]",
};

const green = {
  bg: "bg-[#187A63]/15",
  light: "text-[#187A63]",
  dark: "text-emerald-300",
};

const red = {
  bg: "bg-red-500/15",
  light: "text-red-600",
  dark: "text-red-400",
};

const slate = {
  bg: "bg-slate-500/15",
  light: "text-slate-600",
  dark: "text-slate-300",
};

const statusMap = {
  delivered: green,
  confirmed: green,
  shipped: green,
  processing: gold,
  pending: gold,
  returned: slate,
  cancelled: red,
};

const paymentMap = {
  paid: green,
  pending: gold,
  unpaid: gold,
  failed: red,
  refunded: slate,
};

const Badge = ({ map, value, isDark }) => {
  const c = map[value] ?? slate;

  return (
    <span
      className={`rounded-full px-3 py-1 text-sm font-medium capitalize ${c.bg} ${
        isDark ? c.dark : c.light
      }`}
    >
      {value}
    </span>
  );
};

const isMongoId = (s) => /^[0-9a-f]{24}$/i.test(s);

const pickName = (v) => {
  if (!v) return undefined;
  if (typeof v === "string") return isMongoId(v) ? undefined : v;
  return v.name ?? v.fullName ?? v.username ?? v.email ?? undefined;
};

const pickText = (v) => {
  if (!v) return "";
  if (typeof v === "string") return v;
  return v.status ?? v.name ?? v.type ?? v.method ?? "";
};

const normalize = (o) => ({
  id: String(o.id ?? o._id ?? ""),
  customer:
    pickName(o.customer) ??
    pickName(o.user) ??
    o.customerName ??
    o.userName ??
    pickName(o.shippingAddress) ??
    "—",
  date: (o.date ?? o.createdAt ?? "").toString().slice(0, 10),
  total: Number(o.total ?? o.totalPrice ?? o.totalAmount ?? o.amount ?? 0),
  status: String(o.status ?? o.orderStatus ?? "pending").toLowerCase(),
  payment: String(
    pickText(o.paymentStatus) || pickText(o.payment) || "pending"
  ).toLowerCase(),
  method: String(
    pickText(o.paymentMethod) || pickText(o.method) || ""
  ).toLowerCase(),
  raw: o,
});

const unique = (list, key) => [
  ...new Set(list.map((o) => o[key]).filter(Boolean)),
];

const getItems = (o) =>
  o.items ?? o.orderItems ?? o.products ?? o.cart?.items ?? [];

const itemName = (i) =>
  i.name ?? i.title ?? i.product?.name ?? i.product?.title ?? "Item";

const itemQty = (i) => Number(i.quantity ?? i.qty ?? 1);

const itemPrice = (i) => Number(i.price ?? i.product?.price ?? 0);

const itemImage = (i) => {
  const img =
    i.image ?? i.product?.image ?? i.product?.images?.[0] ?? i.images?.[0];
  return typeof img === "string" ? img : img?.url;
};

const addressLines = (a) => {
  if (!a) return [];
  if (typeof a === "string") return [a];

  return Object.entries(a)
    .filter(
      ([k, v]) =>
        !["_id", "id"].includes(k) &&
        ["string", "number"].includes(typeof v)
    )
    .map(([, v]) => String(v));
};

const Section = ({ title, t, children }) => (
  <section className={`rounded-xl border p-4 ${t.soft}`}>
    <h3 className={`mb-2 text-xs font-semibold uppercase tracking-wider ${t.accent}`}>
      {title}
    </h3>
    {children}
  </section>
);

function OrderDetails({ order, onClose, t, isDark }) {
  const [data, setData] = useState(order.raw);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    api
      .get(`/orders/admin/${order.id}`)
      .then((res) => {
        const d = res.data?.order ?? res.data?.data ?? res.data;
        console.log("ORDER DETAILS:", d);
        if (!cancelled && d) setData({ ...order.raw, ...d });
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [order]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const d = normalize(data);
  const items = getItems(data);
  const address = addressLines(
    data.shippingAddress ?? data.address ?? data.shipping
  );
  const email = data.user?.email ?? data.email;
  const phone =
    data.user?.phone ?? data.phone ?? data.shippingAddress?.phone;
  const when = data.createdAt
    ? new Date(data.createdAt).toLocaleString()
    : d.date;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <aside
        className={`relative h-full w-full max-w-md space-y-4 overflow-y-auto border-l p-5 shadow-2xl ${t.card} ${t.text}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold" title={d.id}>
              Order #{d.id.slice(-6)}
            </h2>
            <p className={`text-sm ${t.muted}`}>{when}</p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close"
            className={`rounded-lg border p-2 transition hover:bg-[#187A63]/10 ${t.divider} ${t.accent}`}
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge map={statusMap} value={d.status} isDark={isDark} />
          <Badge map={paymentMap} value={d.payment} isDark={isDark} />

          {d.method && (
            <span className={`text-sm capitalize ${t.muted}`}>
              via {d.method}
            </span>
          )}
        </div>

        <Section title="Customer" t={t}>
          <p className="font-medium">{d.customer}</p>
          {email && <p className={`text-sm ${t.muted}`}>{email}</p>}
          {phone && <p className={`text-sm ${t.muted}`}>{phone}</p>}
        </Section>

        <Section title={`Items (${items.length})`} t={t}>
          {loading && items.length === 0 ? (
            <p className={`text-sm ${t.muted}`}>Loading...</p>
          ) : items.length === 0 ? (
            <p className={`text-sm ${t.muted}`}>No items found</p>
          ) : (
            <ul className="space-y-3">
              {items.map((it, idx) => {
                const img = itemImage(it);

                return (
                  <li
                    key={it._id ?? idx}
                    className="flex items-center gap-3"
                  >
                    {img && (
                      <img
                        src={img}
                        alt=""
                        className={`h-12 w-12 rounded-lg border object-cover ${
                          isDark
                            ? "border-[#31564C]"
                            : "border-[#E2EAE5]"
                        }`}
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{itemName(it)}</p>
                      <p className={`text-sm ${t.muted}`}>
                        Qty: {itemQty(it)} × ${itemPrice(it).toFixed(2)}
                      </p>
                    </div>

                    <p className="font-semibold">
                      ${(itemQty(it) * itemPrice(it)).toFixed(2)}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>

        {address.length > 0 && (
          <Section title="Shipping address" t={t}>
            {address.map((line, i) => (
              <p key={i} className="text-sm">
                {line}
              </p>
            ))}
          </Section>
        )}

        <div
          className={`flex items-center justify-between border-t pt-4 ${t.divider}`}
        >
          <span className={t.muted}>Total</span>
          <span className={`text-2xl font-bold ${t.accent}`}>
            ${d.total.toFixed(2)}
          </span>
        </div>
      </aside>
    </div>
  );
}

export default function Orders() {
  const isDark = useIsDark();
  const t = themes[isDark ? "dark" : "light"];

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [method, setMethod] = useState("all");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api
      .get("/orders/admin")
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data
          : res.data.orders ?? res.data.data ?? [];

        setOrders(list.map(normalize));
      })
      .catch((err) =>
        setError(err.response?.data?.message || err.message)
      )
      .finally(() => setLoading(false));
  }, []);

  const filtered = orders.filter(
    (o) =>
      (status === "all" || o.status === status) &&
      (payment === "all" || o.payment === payment) &&
      (method === "all" || o.method === method) &&
      `${o.id} ${o.customer}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const fieldClass = `rounded-xl border px-4 py-3 outline-none transition focus:border-[#187A63] focus:ring-2 focus:ring-[#187A63]/30 ${t.field}`;

  const messageRow = (text, className = t.muted) => (
    <tr>
      <td colSpan={6} className={`px-4 py-10 text-center ${className}`}>
        {text}
      </td>
    </tr>
  );

  return (
    <div
      className={`min-h-screen space-y-5 p-4 md:p-8 ${t.page} ${t.text}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#D6A85C]">
            ADMIN · MANAGEMENT
          </p>
          <h1 className="text-3xl font-bold">Orders</h1>
        </div>

        <div className={`rounded-2xl border px-4 py-3 shadow-sm ${t.soft}`}>
          <span className={`text-2xl font-bold ${t.accent}`}>
            {orders.length}
          </span>{" "}
          <span className={`text-sm ${t.muted}`}>total orders</span>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className={`absolute left-4 top-1/2 -translate-y-1/2 ${t.accent}`}
        />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search ID, customer..."
          className={`${fieldClass} w-full pl-11`}
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          className={fieldClass}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All statuses</option>
          {unique(orders, "status").map((v) => (
            <option key={v} value={v} className="capitalize">
              {v}
            </option>
          ))}
        </select>

        <select
          className={fieldClass}
          value={payment}
          onChange={(e) => setPayment(e.target.value)}
        >
          <option value="all">All payments</option>
          {unique(orders, "payment").map((v) => (
            <option key={v} value={v} className="capitalize">
              {v}
            </option>
          ))}
        </select>

        <select
          className={fieldClass}
          value={method}
          onChange={(e) => setMethod(e.target.value)}
        >
          <option value="all">All methods</option>
          {unique(orders, "method").map((v) => (
            <option key={v} value={v} className="capitalize">
              {v}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className={`overflow-x-auto rounded-2xl border shadow-sm ${t.card}`}>
        <table className="w-full min-w-[640px] text-left">
          <thead className={`text-xs uppercase tracking-wider ${t.head}`}>
            <tr>
              {["Order", "Customer", "Date", "Total", "Status", "Payment"].map(
                (h) => (
                  <th key={h} className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>

          <tbody>
            {loading
              ? messageRow("Loading orders...")
              : error
              ? messageRow(`Failed to load orders: ${error}`, "text-red-500")
              : filtered.length === 0
              ? messageRow("No orders found")
              : filtered.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => setSelected(o)}
                    className={`cursor-pointer border-t transition-colors ${t.row}`}
                  >
                    <td className="px-4 py-3 font-semibold" title={o.id}>
                      #{o.id.slice(-6)}
                    </td>

                    <td className="px-4 py-3">{o.customer}</td>

                    <td className={`px-4 py-3 ${t.muted}`}>{o.date}</td>

                    <td className="px-4 py-3 font-medium">
                      ${o.total.toFixed(2)}
                    </td>

                    <td className="px-4 py-3">
                      <Badge
                        map={statusMap}
                        value={o.status}
                        isDark={isDark}
                      />
                    </td>

                    <td
                      className={`px-4 py-3 font-medium capitalize ${
                        (paymentMap[o.payment] ?? slate)[
                          isDark ? "dark" : "light"
                        ]
                      }`}
                    >
                      {o.payment}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <OrderDetails
          order={selected}
          onClose={() => setSelected(null)}
          t={t}
          isDark={isDark}
        />
      )}
    </div>
  );
}