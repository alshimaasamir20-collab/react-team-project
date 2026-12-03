import {
  ShoppingCart,
  Clock,
  Wallet,
  CalendarDays,
  Trophy,
  Users,
  TrendingUp,
  Package,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import useDashboardData from "../hooks/useDashboardData";

// ==========================================
// COLORS & STYLES
// ==========================================

const statusConfig = [
  { title: "Pending", key: "pending", color: "var(--warning)" },
  { title: "Processing", key: "processing", color: "var(--success)" },
  { title: "Confirmed", key: "confirmed", color: "var(--brand-color)" },
  { title: "Shipped", key: "shipped", color: "var(--text-secondary)" },
  { title: "Delivered", key: "delivered", color: "var(--success)" },
  { title: "Cancelled", key: "cancelled", color: "var(--danger)" },
];

const panelStyle = `
  min-w-0 rounded-2xl
  border border-[var(--card-border)]
  bg-[var(--card-bg)]
  p-4 sm:p-5
  shadow-sm
  transition-all duration-300
  hover:border-[var(--card-hover-border)]
  hover:shadow-lg
`;

const headingText = "text-[var(--text-primary)]";
const secondaryText = "text-[var(--text-secondary)]";
const goldText = "text-[var(--accent)]";

// ==========================================
// 1. STATS CARDS
// ==========================================

function StatsCards({ stats }) {
  const progressColors = [
    "var(--brand-color)",
    "var(--warning)",
    "var(--success)",
    "var(--accent)",
    "var(--success)",
    "var(--brand-color)",
  ];

  return (
    <section className="grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat, index) => (
        <article
          key={stat.title}
          className="
            group relative min-w-0 overflow-hidden
            rounded-2xl border border-[var(--card-border)]
            bg-[var(--card-bg)] p-5
            shadow-sm transition-all duration-300
            hover:-translate-y-1
            hover:border-[var(--card-hover-border)]
            hover:shadow-lg
          "
        >
          {/* Decorative Background */}
          <div
            className="
              pointer-events-none absolute -right-10 -top-10
              h-32 w-32 rounded-full
              bg-[var(--panel-bg)] opacity-60
              transition-all duration-300
              group-hover:scale-125
            "
          />

          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className={`text-xs font-semibold ${secondaryText}`}>
                {stat.title}
              </p>

              <h2
                className={`mt-3 break-words text-2xl font-extrabold tracking-tight ${headingText}`}
              >
                {stat.value}
              </h2>

              <p className={`mt-2 text-[11px] ${secondaryText}`}>
                {stat.description}
              </p>
            </div>

            <div
              className="
                flex h-12 w-12 shrink-0
                items-center justify-center
                rounded-xl border border-[var(--card-border)]
                bg-[var(--panel-bg)]
                text-[var(--brand-color)]
                transition-all duration-300
                group-hover:scale-110
              "
            >
              {stat.icon}
            </div>
          </div>

          {/* Progress */}
          <div className="relative mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--progress-bg)]">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${[85, 65, 90, 70, 75, 80][index]}%`,
                backgroundColor: progressColors[index],
              }}
            />
          </div>

          <div className="mt-2 flex justify-end">
            <span className={`text-[10px] font-semibold ${secondaryText}`}>
              Overview
            </span>
          </div>
        </article>
      ))}
    </section>
  );
}

// ==========================================
// 2. ORDER STATUS
// ==========================================

function OrderStatus({ orderStatuses }) {
  return (
    <section className={panelStyle}>
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-[var(--accent)]" />

          <p
            className={`text-[10px] font-bold uppercase tracking-[0.25em] ${goldText}`}
          >
            Orders Overview
          </p>
        </div>

        <h2 className={`text-xl font-bold ${headingText}`}>
          Order Status
        </h2>

        <p className={`mt-1 text-xs ${secondaryText}`}>
          Track your store orders and their progress.
        </p>
      </div>

      <div className="space-y-5">
        {orderStatuses.map((status) => (
          <div key={status.key}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className={`text-sm font-semibold ${headingText}`}>
                {status.title}
              </span>

              <span className={`text-sm font-bold ${goldText}`}>
                {status.value}
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--progress-bg)]">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${status.percentage}%`,
                  backgroundColor: status.color,
                }}
              />
            </div>

            <p className={`mt-1 text-right text-[10px] ${secondaryText}`}>
              {status.percentage.toFixed(1)}%
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

// ==========================================
// 3. BEST SELLERS
// ==========================================

function BestSellers({ products }) {
  const maxSold = Math.max(
    ...products.map((product) => Number(product.totalSold) || 0),
    1
  );

  const progressColors = [
    "var(--success)",
    "var(--accent)",
    "var(--brand-color)",
    "var(--warning)",
    "var(--success)",
  ];

  return (
    <section className={panelStyle}>
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <Trophy size={15} className={goldText} />

          <p
            className={`text-[10px] font-bold uppercase tracking-[0.25em] ${goldText}`}
          >
            Best Sellers
          </p>
        </div>

        <h2 className={`text-xl font-bold ${headingText}`}>
          Top Products
        </h2>

        <p className={`mt-1 text-xs ${secondaryText}`}>
          Your most popular products by sales.
        </p>
      </div>

      <div className="space-y-4">
        {products.map((product, index) => (
          <div
            key={product._id}
            className="
              rounded-xl border border-transparent p-3
              transition-all duration-300
              hover:border-[var(--card-border)]
              hover:bg-[var(--panel-bg)]
            "
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-xl border border-[var(--card-border)]
                    bg-[var(--panel-bg)]
                    text-sm font-extrabold text-[var(--brand-color)]
                  "
                >
                  {index + 1}
                </div>

                <p
                  className={`min-w-0 truncate text-sm font-semibold ${headingText}`}
                >
                  {product.name}
                </p>
              </div>

              <span className={`shrink-0 text-xs font-semibold ${secondaryText}`}>
                {product.totalSold} sold
              </span>
            </div>

            <div className="ml-12 h-2 overflow-hidden rounded-full bg-[var(--progress-bg)]">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${
                    ((Number(product.totalSold) || 0) / maxSold) * 100
                  }%`,
                  backgroundColor:
                    progressColors[index % progressColors.length],
                }}
              />
            </div>
          </div>
        ))}

        {products.length === 0 && (
          <p className={`py-8 text-center text-sm ${secondaryText}`}>
            No products available yet.
          </p>
        )}
      </div>
    </section>
  );
}

// ==========================================
// 4. RECENT ORDERS
// ==========================================

function RecentOrders({ recentOrders }) {
  const statusColors = {
    pending: "var(--warning)",
    processing: "var(--success)",
    confirmed: "var(--brand-color)",
    shipped: "var(--text-secondary)",
    delivered: "var(--success)",
    cancelled: "var(--danger)",
  };

  return (
    <section className={panelStyle}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <ShoppingCart size={15} className={goldText} />

            <p
              className={`text-[10px] font-bold uppercase tracking-[0.25em] ${goldText}`}
            >
              Recent Orders
            </p>
          </div>

          <h2 className={`text-xl font-bold ${headingText}`}>
            Latest Transactions
          </h2>

          <p className={`mt-1 text-xs ${secondaryText}`}>
            Overview of your latest customer orders.
          </p>
        </div>

        <div
          className="
            rounded-xl border border-[var(--card-border)]
            bg-[var(--panel-bg)] px-4 py-2
            text-xs font-bold text-[var(--brand-color)]
          "
        >
          {recentOrders?.length ?? 0} Orders
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[650px] text-left">
          <thead>
            <tr
              className="
                border-b border-[var(--card-border)]
                bg-[var(--panel-bg)]
                text-[11px] font-bold uppercase
                tracking-wider text-[var(--text-primary)]
              "
            >
              <th className="px-4 py-4">Order ID</th>
              <th className="px-4 py-4">Customer</th>
              <th className="px-4 py-4">Product</th>
              <th className="px-4 py-4">Amount</th>
              <th className="px-4 py-4">Status</th>
            </tr>
          </thead>

          <tbody>
            {(recentOrders ?? []).map((order) => {
              const firstItem = order.items?.[0];
              const status = (order.status ?? "pending").toLowerCase();
              const statusColor =
                statusColors[status] ?? "var(--text-secondary)";

              return (
                <tr
                  key={order._id}
                  className="
                    border-b border-[var(--card-border)]
                    text-xs transition-colors duration-300
                    hover:bg-[var(--panel-bg)]
                  "
                >
                  <td
                    className={`max-w-[130px] truncate px-4 py-5 font-semibold ${headingText}`}
                  >
                    #{String(order._id).slice(-8)}
                  </td>

                  <td className={`whitespace-nowrap px-4 py-5 ${secondaryText}`}>
                    {order.shippingAddress?.fullName ??
                      order.user?.username ??
                      "Customer"}
                  </td>

                  <td className={`px-4 py-5 ${secondaryText}`}>
                    {firstItem?.name ?? "—"}

                    {order.items?.length > 1
                      ? ` +${order.items.length - 1} more`
                      : ""}
                  </td>

                  <td
                    className={`whitespace-nowrap px-4 py-5 font-bold ${headingText}`}
                  >
                    {order.totalPrice != null
                      ? `$${Number(order.totalPrice).toFixed(2)}`
                      : "—"}
                  </td>

                  <td className="px-4 py-5">
                    <span
                      className="
                        inline-block rounded-full border
                        border-[var(--card-border)]
                        bg-[var(--panel-bg)]
                        px-3 py-1.5 text-[10px]
                        font-bold capitalize
                      "
                      style={{ color: statusColor }}
                    >
                      {status}
                    </span>
                  </td>
                </tr>
              );
            })}

            {(!recentOrders || recentOrders.length === 0) && (
              <tr>
                <td
                  colSpan="5"
                  className={`py-10 text-center text-sm ${secondaryText}`}
                >
                  No recent orders available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ==========================================
// 5. MAIN DASHBOARD
// ==========================================

function Dashboard() {
  const { user } = useAuth();

  const isAdmin = user?.role?.toLowerCase() === "admin";

  const { dashboardData, loading, error, fetchDashboard } =
    useDashboardData(isAdmin);

  // ACCESS CONTROL

  if (!isAdmin) {
    return (
      <div
        className="
          flex min-h-[400px] w-full
          items-center justify-center
          bg-[var(--page-bg)]
        "
      >
        <div
          className="
            rounded-2xl border border-[var(--card-border)]
            bg-[var(--card-bg)] p-10 text-center shadow-sm
          "
        >
          <Package
            size={40}
            className="mx-auto mb-4 text-[var(--warning)]"
          />

          <h1 className="text-2xl font-bold text-[var(--danger)]">
            Access Denied
          </h1>

          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            You don't have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  // LOADING

  if (loading) {
    return (
      <div
        className="
          flex min-h-[400px] items-center justify-center
          bg-[var(--page-bg)]
        "
      >
        <div className="flex flex-col items-center gap-4">
          <RefreshCw
            size={32}
            className="animate-spin text-[var(--brand-color)]"
          />

          <p className={`font-semibold ${headingText}`}>
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  // ERROR

  if (error && !dashboardData) {
    return (
      <div
        className="
          flex min-h-[400px] flex-col
          items-center justify-center gap-4
          bg-[var(--page-bg)] p-5
        "
      >
        <div
          className="
            rounded-2xl border border-[var(--card-border)]
            bg-[var(--card-bg)] p-8 text-center shadow-sm
          "
        >
          <p className="mb-5 text-[var(--danger)]">{error}</p>

          <button
            onClick={fetchDashboard}
            className="
              rounded-xl bg-[var(--primary-btn)]
              px-6 py-3 font-semibold text-white
              transition-all hover:brightness-110
            "
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ========================================
  // ORDER STATUS DATA
  // ========================================

  const orderTotal = Number(dashboardData?.orders?.total) || 0;

  const orderStatuses = statusConfig.map((status) => {
    const value = Number(dashboardData?.orders?.[status.key]) || 0;

    return {
      ...status,
      value,
      percentage: orderTotal > 0 ? (value / orderTotal) * 100 : 0,
    };
  });

  // ========================================
  // STATS DATA
  // ========================================

  const formatCurrency = (value) => {
    if (value == null) return "—";

    return `$${Number(value).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const stats = [
    {
      title: "Total Orders",
      value: dashboardData?.orders?.total ?? "—",
      description: "All orders received",
      icon: <ShoppingCart size={22} />,
    },
    {
      title: "Pending Orders",
      value: dashboardData?.orders?.pending ?? "—",
      description: "Awaiting action",
      icon: <Clock size={22} />,
    },
    {
      title: "Revenue",
      value: formatCurrency(dashboardData?.revenue?.total),
      description: "Total gross revenue",
      icon: <Wallet size={22} />,
    },
    {
      title: "This Month",
      value: formatCurrency(dashboardData?.revenue?.thisMonth),
      description: "Monthly revenue",
      icon: <CalendarDays size={22} />,
    },
    {
      title: "Top Product",
      value: dashboardData?.topProducts?.[0]?.name ?? "—",
      description:
        dashboardData?.topProducts?.[0]?.totalSold != null
          ? `${dashboardData.topProducts[0].totalSold} sold`
          : "Best-selling product",
      icon: <Trophy size={22} />,
    },
    {
      title: "Users",
      value: dashboardData?.totalCustomers ?? "—",
      description: "Registered customers",
      icon: <Users size={22} />,
    },
  ];

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <div
      className="
        min-h-screen w-full min-w-0
        space-y-6 rounded-2xl
        bg-[var(--page-bg)]
        p-4 text-[var(--page-text)]
        sm:p-6
      "
    >
      {/* DASHBOARD HEADER */}

      <div
        className="
          relative overflow-hidden
          rounded-2xl border border-[var(--card-border)]
          bg-[var(--card-bg)]
          p-6 shadow-sm sm:p-8
        "
      >
        <div
          className="
            pointer-events-none absolute -right-12 -top-16
            h-48 w-48 rounded-full
            bg-[var(--panel-bg)] opacity-70 blur-3xl
          "
        />

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Package size={16} className="text-[var(--brand-color)]" />

              <p
                className="
                  text-[10px] font-bold uppercase
                  tracking-[0.3em] text-[var(--brand-color)]
                "
              >
                NEXORA · ADMIN DASHBOARD
              </p>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Dashboard
            </h1>

            <p className={`mt-2 text-xs sm:text-sm ${secondaryText}`}>
              Welcome back! Here's what's happening with your store.
            </p>
          </div>

          <div
            className="
              flex h-16 w-16 items-center justify-center
              rounded-2xl border border-[var(--card-border)]
              bg-[var(--panel-bg)]
              text-[var(--brand-color)]
              shadow-sm
            "
          >
            <TrendingUp size={28} />
          </div>
        </div>

        {/* Decorative Bottom Line */}
        <div className="absolute bottom-0 left-0 h-1 w-full bg-[var(--progress-bg)]">
          <div className="h-full w-1/3 rounded-r-full bg-[var(--brand-color)]" />
        </div>
      </div>

      {/* STATS */}

      <StatsCards stats={stats} />

      {/* ORDER STATUS + BEST SELLERS */}

      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
        <OrderStatus orderStatuses={orderStatuses} />

        <BestSellers products={dashboardData?.topProducts ?? []} />
      </div>

      {/* RECENT ORDERS */}

      <RecentOrders recentOrders={dashboardData?.recentOrders ?? []} />
    </div>
  );
}

export default Dashboard;
