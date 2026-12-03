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
// COLORS
// ==========================================

const statusConfig = [
  { title: "Pending", key: "pending", color: "bg-[#D6A85C]" },
  { title: "Processing", key: "processing", color: "bg-[#8DD9BE]" },
  { title: "Confirmed", key: "confirmed", color: "bg-[#D6A85C]" },
  { title: "Shipped", key: "shipped", color: "bg-[#B8D5CC]" },
  { title: "Delivered", key: "delivered", color: "bg-[#8DD9BE]" },
  { title: "Cancelled", key: "cancelled", color: "bg-[#D6A85C]" },
];

const panelStyle = `
  min-w-0 rounded-2xl
  border
  border-[var(--card-border)]
  bg-[var(--card-bg)]
  p-4 sm:p-5
  shadow-lg
  transition-all duration-300
  hover:border-[var(--card-hover-border)]
`;

const headingText = "text-[var(--text-primary)]";
const secondaryText = "text-[var(--text-secondary)]";
const goldText = "text-[var(--accent)]";

// ==========================================
// 1. STATS CARDS
// ==========================================

function StatsCards({ stats }) {
  return (
    <section className="grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat, index) => (
        <article
          key={stat.title}
          className="
            group relative overflow-hidden
            rounded-2xl border border-[var(--card-border)]
            bg-[var(--card-bg)] p-5
            shadow-md transition-all duration-300
            hover:-translate-y-1
            hover:border-[var(----card-hover-border)]/60
            hover:shadow-xl
          "
        >
          <div
            className="
            absolute -right-10 -top-10
            h-32 w-32 rounded-full
            transition-all group-hover:bg-[#8DD9BE]/15
          "
          />

          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className={`text-xs font-medium ${secondaryText}`}>
                {stat.title}
              </p>

              <h2
                className={`mt-3 break-words text-2xl font-extrabold ${headingText}`}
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
              rounded-xl border border-[#8DD9BE]/30
              bg-[#123C35] text-[#D6A85C]
              transition-all duration-300
              group-hover:scale-110
              group-hover:bg-[#17433B]
            "
            >
              {stat.icon}
            </div>
          </div>

          <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--progress-bg)]">
            <div
              className={`h-full rounded-full ${
                index % 2 === 0 ? "bg-[#8DD9BE]" : "bg-[#D6A85C]"
              }`}
              style={{
                width: `${[85, 65, 90, 70, 75, 80][index]}%`,
              }}
            />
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
          <div className="h-2 w-2 rounded-full bg-[#D6A85C]" />

          <p
            className={`text-[10px] font-bold uppercase tracking-[0.25em] ${goldText}`}
          >
            Orders Overview
          </p>
        </div>

        <h2 className={`text-xl font-bold ${headingText}`}>Order Status</h2>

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

            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--sidebar-bg)]">
              <div
                className={`
                  h-full rounded-full
                  transition-all duration-700
                  ${status.color}
                `}
                style={{
                  width: `${status.percentage}%`,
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
    1,
  );

  const colors = [
    "bg-[#8DD9BE]",
    "bg-[#D6A85C]",
    "bg-[#B8D5CC]",
    "bg-[#4FAE91]",
    "bg-[#D6A85C]",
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

        <h2 className={`text-xl font-bold ${headingText}`}>Top Products</h2>

        <p className={`mt-1 text-xs ${secondaryText}`}>
          Your most popular products by sales.
        </p>
      </div>

      <div className="space-y-5">
        {products.map((product, index) => (
          <div
            key={product._id}
            className="
              rounded-xl p-2
              transition-all duration-300
              hover:bg-[var(--mint-mist)]
            "
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="
                  flex h-8 w-8 shrink-0
                  items-center justify-center
                  rounded-lg bg-[#123C35]
                  text-xs font-bold text-[#D6A85C]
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

              <span className={`shrink-0 text-xs font-medium ${secondaryText}`}>
                {product.totalSold} sold
              </span>
            </div>

            <div className="ml-11 h-2 overflow-hidden rounded-full bg-[#173D37]">
              <div
                className={`
                  h-full rounded-full
                  transition-all duration-700
                  ${colors[index % colors.length]}
                `}
                style={{
                  width: `${
                    ((Number(product.totalSold) || 0) / maxSold) * 100
                  }%`,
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
    pending: "bg-[#D6A85C]/15 text-[#D6A85C] border-[#D6A85C]/30",

    processing: "bg-[#8DD9BE]/15 text-[#8DD9BE] border-[#8DD9BE]/30",

    confirmed: "bg-[#8DD9BE]/15 text-[#8DD9BE] border-[#8DD9BE]/30",

    shipped: "bg-[#B8D5CC]/15 text-[#B8D5CC] border-[#24564C]",

    delivered: "bg-[#8DD9BE]/15 text-[#8DD9BE] border-[#8DD9BE]/30",

    cancelled: "bg-[#D6A85C]/15 text-[#D6A85C] border-[#D6A85C]/30",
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
          rounded-xl border border-[#24564C]
          bg-[#123C35] px-4 py-2
          text-xs font-semibold text-[#8DD9BE]
        "
        >
          {recentOrders?.length ?? 0} Orders
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[650px]  text-left">
          <thead>
            <tr
              className="
              border-b border-[var( --card-border)]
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

              return (
                <tr
                  key={order._id}
                  className="
                    border-b border-[#173D37]
                    text-xs transition-colors duration-300
                    hover:bg-[var(--mint-mist)]
                  "
                >
                  <td
                    className={`max-w-[130px] truncate px-4 py-5 font-semibold ${headingText}`}
                  >
                    #{String(order._id).slice(-8)}
                  </td>

                  <td
                    className={`whitespace-nowrap px-4 py-5 ${secondaryText}`}
                  >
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
                      className={`
                        inline-block rounded-full border
                        px-3 py-1.5
                        text-[10px] font-bold capitalize
                        ${
                          statusColors[status] ??
                          "bg-[#B8D5CC]/15 text-[#B8D5CC] border-[#24564C]"
                        }
                      `}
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
        bg-[#F9F5EF] dark:bg-[#020914]
      "
      >
        <h1 className="text-2xl font-bold text-red-500">Access Denied</h1>
      </div>
    );
  }

  // LOADING

  if (loading) {
    return (
      <div
        className="
        flex min-h-[400px] items-center justify-center
        bg-[#F9F5EF] dark:bg-[#020914]
      "
      >
        <div className="flex flex-col items-center gap-4">
          <RefreshCw
            size={32}
            className="animate-spin text-[#187A63] dark:text-[#8DD9BE]"
          />

          <p className="font-semibold text-[#123C35] dark:text-[#E9F5EF]">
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
        bg-[#F9F5EF] dark:bg-[#020914]
      "
      >
        <p className="text-center text-red-500">{error}</p>

        <button
          onClick={fetchDashboard}
          className="
            rounded-xl bg-[#187A63]
            px-6 py-3 font-semibold text-white
            transition-all hover:bg-[#123C35]
          "
        >
          Try Again
        </button>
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
      w-full min-w-0
      space-y-6
      rounded-2xl
      text-[var(--page-text)]
     
      p-4 sm:p-6
      
    "
    >
      {/* DASHBOARD HEADER */}

      <div
        className="
        relative overflow-hidden
        rounded-2xl  --card-border
        bg-[var(--card-bg)]        
        p-6 sm:p-8
        shadow-lg
      "
      >
        <div
          className="
          absolute -right-12 -top-16
          h-48 w-48 rounded-full
          blur-3xl opacity-70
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

            <h1
              className="
              text-2xl font-extrabold
              sm:text-3xl
            "
            >
              Dashboard
            </h1>

            <p className="mt-2 text-xs  sm:text-sm">
              Welcome back! Here's what's happening with your store.
            </p>
          </div>

          <div
            className="
            flex h-14 w-14 items-center justify-center
            rounded-2xl
            bg-[#123C35] text-[#D6A85C]
          "
          >
            <TrendingUp size={28} />
          </div>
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
