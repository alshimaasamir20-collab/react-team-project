
import {
  ShoppingCart,
  Clock,
  Wallet,
  CalendarDays,
  Trophy,
  Users,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import useDashboardData from "../hooks/useDashboardData";

// ==========================================
// 1. ORDER STATUS CONFIGURATION
// ==========================================

const statusConfig = [
  {
    title: "Pending",
    key: "pending",
    color: "bg-soft-gold",
  },
  {
    title: "Processing",
    key: "processing",
    color: "bg-emerald-green",
  },
  {
    title: "Confirmed",
    key: "confirmed",
    color: "bg-soft-gold",
  },
  {
    title: "Shipped",
    key: "shipped",
    color: "bg-mint-mist",
  },
  {
    title: "Delivered",
    key: "delivered",
    color: "bg-emerald-green",
  },
  {
    title: "Cancelled",
    key: "cancelled",
    color: "bg-soft-gold",
  },
];

// ==========================================
// 2. STATS CARDS
// ==========================================

function StatsCards({ stats }) {
  return (
    <section className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">

      {stats.map((stat) => (
        <article
          key={stat.title}
          className="
            flex min-w-0 min-h-[76px]
            items-center justify-between
            rounded-xl
            border border-emerald-green/30
            bg-emerald-green/20
            p-3
            transition-all duration-300
            hover:border-soft-gold/40
            hover:bg-emerald-green/30
            hover:shadow-lg
          "
        >

          <div className="min-w-0">

            <p className="text-[10px] font-medium text-mint-mist">
              {stat.title}
            </p>

            <h2 className="mt-1 break-words text-base font-bold text-warm-cream">
              {stat.value}
            </h2>

            <p className="mt-1 text-[9px] text-mint-mist/60">
              {stat.description}
            </p>

          </div>

          <div
            className="
              ml-2 flex h-9 w-9 shrink-0
              items-center justify-center
              rounded-xl
              border border-soft-gold/30
              bg-deep-emerald
              text-soft-gold
              transition-transform duration-300
              hover:scale-110
            "
          >
            {stat.icon}
          </div>

        </article>
      ))}

    </section>
  );
}

// ==========================================
// 3. ORDER STATUS
// ==========================================

function OrderStatus({ orderStatuses }) {
  return (
    <section
      className="
        min-w-0 rounded-xl
        border border-emerald-green/30
        bg-emerald-green/20
        p-4
        shadow-md
      "
    >

      <div className="mb-5">

        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-soft-gold">
          Orders Overview
        </p>

        <h2 className="mt-1 text-base font-bold text-warm-cream">
          Order Status
        </h2>

      </div>

      <div className="space-y-4">

        {orderStatuses.map((status) => (

          <div key={status.key}>

            <div className="mb-2 flex items-center justify-between gap-3">

              <span className="text-[11px] font-bold text-warm-cream">
                {status.title}
              </span>

              <span className="text-[11px] font-bold text-soft-gold">
                {status.value}
              </span>

            </div>

            <div className="h-[6px] w-full overflow-hidden rounded-full bg-deep-emerald/80">

              <div
                className={`h-full rounded-full transition-all duration-700 ${status.color}`}
                style={{
                  width: `${status.percentage}%`,
                }}
              />

            </div>

          </div>

        ))}

      </div>

    </section>
  );
}

// ==========================================
// 4. BEST SELLERS
// ==========================================

function BestSellers({ products }) {

  const maxSold = Math.max(
    ...products.map(
      (product) => Number(product.totalSold) || 0
    ),
    1
  );

  const colors = [
    "bg-emerald-green",
    "bg-soft-gold",
    "bg-mint-mist/80",
    "bg-emerald-green",
    "bg-soft-gold",
  ];

  return (
    <section
      className="
        min-w-0 rounded-xl
        border border-emerald-green/30
        bg-emerald-green/20
        p-4
        shadow-md
      "
    >

      <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-soft-gold">
        Best Sellers
      </p>

      <h2 className="mt-1 text-base font-semibold text-warm-cream">
        Top products
      </h2>

      <div className="mt-5 space-y-4">

        {products.map((product, index) => (

          <div
            key={product._id}
            className="
              rounded-lg p-1
              transition-colors duration-300
              hover:bg-emerald-green/20
            "
          >

            <div className="mb-2 flex items-center justify-between gap-2">

              <p className="min-w-0 truncate text-[10px] font-medium text-mint-mist">
                {product.name}
              </p>

              <span className="shrink-0 text-[9px] text-mint-mist/70">
                {product.totalSold} sold
              </span>

            </div>

            <div className="h-[6px] w-full overflow-hidden rounded-full bg-deep-emerald/80">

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

          <p className="py-5 text-center text-xs text-mint-mist/60">
            No products available yet.
          </p>

        )}

      </div>

    </section>
  );
}

// ==========================================
// 5. RECENT ORDERS
// ==========================================

function RecentOrders({ recentOrders }) {

  const statusColors = {

    pending:
      "bg-soft-gold/20 text-soft-gold",

    processing:
      "bg-emerald-green/20 text-mint-mist",

    confirmed:
      "bg-mint-mist/15 text-mint-mist",

    shipped:
      "bg-emerald-green/20 text-mint-mist",

    delivered:
      "bg-emerald-green/20 text-mint-mist",

    cancelled:
      "bg-soft-gold/20 text-soft-gold",

  };

  return (
    <section
      className="
        w-full min-w-0 rounded-xl
        border border-emerald-green/30
        bg-emerald-green/20
        p-4
        shadow-md
      "
    >

      <div className="mb-5">

        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-soft-gold">
          Recent Orders
        </p>

        <h2 className="mt-1 text-base font-semibold text-warm-cream">
          Latest transactions
        </h2>

      </div>

      <div className="w-full overflow-x-auto">

        <table className="w-full min-w-[600px] text-left">

          <thead>

            <tr className="border-b border-emerald-green/30 text-[10px] text-mint-mist">

              <th className="px-3 py-3 font-semibold">
                Order ID
              </th>

              <th className="px-3 py-3 font-semibold">
                Customer
              </th>

              <th className="px-3 py-3 font-semibold">
                Product
              </th>

              <th className="px-3 py-3 font-semibold">
                Amount
              </th>

              <th className="px-3 py-3 font-semibold">
                Status
              </th>

            </tr>

          </thead>

          <tbody>

            {(recentOrders ?? []).map((order) => {

              const firstItem = order.items?.[0];

              const status = (
                order.status ?? "pending"
              ).toLowerCase();

              return (

                <tr
                  key={order._id}
                  className="
                    border-b border-emerald-green/20
                    text-[10px]
                    transition-colors duration-300
                    hover:bg-emerald-green/20
                  "
                >

                  <td className="max-w-[130px] truncate px-3 py-4 font-semibold text-warm-cream">
                    {order._id}
                  </td>

                  <td className="whitespace-nowrap px-3 py-4 text-mint-mist">
                    {order.shippingAddress?.fullName ??
                      order.user?.username ??
                      "Customer"}
                  </td>

                  <td className="px-3 py-4 text-mint-mist">
                    {firstItem?.name ?? "—"}

                    {order.items?.length > 1
                      ? ` +${order.items.length - 1} more`
                      : ""}
                  </td>

                  <td className="whitespace-nowrap px-3 py-4 font-semibold text-warm-cream">

                    {order.totalPrice != null
                      ? `$${Number(order.totalPrice).toFixed(2)}`
                      : "—"}

                  </td>

                  <td className="px-3 py-4">

                    <span
                      className={`
                        inline-block rounded-full
                        px-3 py-1
                        text-[9px] font-bold capitalize
                        ${
                          statusColors[status] ??
                          "bg-mint-mist/15 text-mint-mist"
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
                  className="py-8 text-center text-xs text-mint-mist/60"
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
// 6. MAIN DASHBOARD
// ==========================================

function Dashboard() {

  const { user } = useAuth();

  const isAdmin = user?.role?.toLowerCase() === "admin";

  const {
    dashboardData,
    loading,
    error,
    fetchDashboard,
  } = useDashboardData(isAdmin);

  // ACCESS CONTROL

  if (!isAdmin) {

    return (

      <div className="flex min-h-[300px] w-full items-center justify-center">

        <h1 className="text-2xl font-bold text-red-500">
          Access Denied
        </h1>

      </div>

    );

  }

  // LOADING

  if (loading) {

    return (

      <div className="flex min-h-[300px] items-center justify-center">

        <p className="font-semibold text-warm-cream">
          Loading dashboard...
        </p>

      </div>

    );

  }

  // ERROR

  if (error && !dashboardData) {

    return (

      <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">

        <p className="text-center text-red-400">
          {error}
        </p>

        <button
          onClick={fetchDashboard}
          className="
            rounded-lg bg-emerald-green
            px-5 py-2
            font-semibold text-warm-cream
            transition hover:opacity-80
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

  const orderTotal = Number(
    dashboardData?.orders?.total
  ) || 0;

  const orderStatuses = statusConfig.map((status) => {

    const value = Number(
      dashboardData?.orders?.[status.key]
    ) || 0;

    return {

      ...status,

      value,

      percentage:
        orderTotal > 0
          ? (value / orderTotal) * 100
          : 0,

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

      icon: <ShoppingCart size={18} />,
    },

    {
      title: "Pending Orders",

      value: dashboardData?.orders?.pending ?? "—",

      description: "Awaiting action",

      icon: <Clock size={18} />,
    },

    {
      title: "Revenue",

      value: formatCurrency(
        dashboardData?.revenue?.total
      ),

      description: "Total gross revenue",

      icon: <Wallet size={18} />,
    },

    {
      title: "This Month",

      value: formatCurrency(
        dashboardData?.revenue?.thisMonth
      ),

      description: "Monthly revenue",

      icon: <CalendarDays size={18} />,
    },

    {
      title: "Top Product",

      value:
        dashboardData?.topProducts?.[0]?.name ?? "—",

      description:
        dashboardData?.topProducts?.[0]?.totalSold != null
          ? `${dashboardData.topProducts[0].totalSold} sold`
          : "Best-selling product",

      icon: <Trophy size={18} />,
    },

    {
      title: "Users",

      value: dashboardData?.totalCustomers ?? "—",

      description: "Registered customers",

      icon: <Users size={18} />,
    },

  ];

  // ========================================
  // MAIN UI
  // ========================================

  return (

    <div
      className="
        w-full min-w-0
        space-y-5
        rounded-2xl
        bg-deep-emerald
        p-4 sm:p-5
      "
    >

      {/* DASHBOARD HEADER */}

      <div>

        <h1 className="text-xl font-bold text-warm-cream">
          Dashboard
        </h1>

        <p className="mt-1 text-[11px] text-mint-mist/70">
          Welcome back! Here's what's happening with your store.
        </p>

      </div>

      {/* STATS */}

      <StatsCards stats={stats} />

      {/* ORDER STATUS + BEST SELLERS */}

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">

        <OrderStatus
          orderStatuses={orderStatuses}
        />

        <BestSellers
          products={dashboardData?.topProducts ?? []}
        />

      </div>

      {/* RECENT ORDERS */}

      <RecentOrders
        recentOrders={dashboardData?.recentOrders ?? []}
      />

    </div>

  );

}

export default Dashboard;
