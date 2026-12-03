import { useState } from 'react';
import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ShoppingCart,
  Package,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

const initialItems = [
  { id: 1, name: 'Classic T-Shirt', price: 25, quantity: 2, icon: 'shirt' },
  { id: 2, name: 'Everyday Backpack', price: 48, quantity: 1, icon: 'backpack' },
  { id: 3, name: 'Sport Sneakers', price: 72, quantity: 1, icon: 'shoe' },
];

function formatPrice(price) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

function ProductIcon({ type }) {
  const icons = {
    shirt: ShoppingBag,
    backpack: Package,
    shoe: ShoppingCart,
  };

  const Icon = icons[type] || Package;

  return <Icon size={30} strokeWidth={1.5} />;
}

export default function Carts() {
  const [items, setItems] = useState(initialItems);
  const [notice, setNotice] = useState('');

  function changeQuantity(id, amount) {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + amount) }
          : item,
      ),
    );
  }

  function removeItem(id) {
    setItems((currentItems) => currentItems.filter((item) => item.id !== id));
  }

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return (
    <main className="min-h-full space-y-7 bg-[#F4F7F5] p-4 text-[#183B32] transition-colors duration-300 dark:bg-[#080F0D] dark:text-[#F3F7F4] sm:p-6 lg:p-8">

      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#187A63] dark:text-[#D6A85C]">
            <Sparkles size={14} />
            Store Management
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#123C35] dark:text-white">
            Shopping Cart
          </h1>

          <p className="mt-2 text-sm text-[#74847C] dark:text-[#9BAEA5]">
            Review and manage the products in your cart.
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D7E8DE] bg-white text-[#187A63] shadow-sm dark:border-[#245347] dark:bg-[#10251F] dark:text-[#D6A85C]">
          <ShoppingCart size={23} />
        </div>
      </header>

      {/* Cart Content */}
      {items.length === 0 ? (
        <section className="rounded-3xl border border-[#DCE9E0] bg-white px-6 py-16 text-center shadow-sm dark:border-[#244B3F] dark:bg-[#10221D]">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E9F5EF] text-[#187A63] dark:bg-[#1A3B30] dark:text-[#D6A85C]">
            <ShoppingBag size={36} strokeWidth={1.5} />
          </div>

          <h2 className="mt-5 text-xl font-extrabold text-[#123C35] dark:text-white">
            Your cart is empty
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#7B8982] dark:text-[#A0B2A9]">
            There are no products in your cart right now.
            Removed products will no longer appear here.
          </p>
        </section>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">

          {/* Products */}
          <section className="space-y-4">

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#123C35] dark:text-white">
                  Cart Items
                </h2>
                <p className="mt-1 text-xs text-[#849189] dark:text-[#94A79E]">
                  {itemCount} items in your cart
                </p>
              </div>

              <span className="rounded-full border border-[#D6E9DE] bg-[#E9F5EF] px-3 py-1.5 text-xs font-bold text-[#187A63] dark:border-[#285848] dark:bg-[#16352B] dark:text-[#B9DCC8]">
                {items.length} Products
              </span>
            </div>

            {items.map((item) => (
              <article
                key={item.id}
                className="group flex flex-wrap items-center gap-4 rounded-2xl border border-[#E1EAE4] bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A8CFB8] hover:shadow-md dark:border-[#203E34] dark:bg-[#10221D] dark:hover:border-[#39715B] sm:p-5"
              >
                {/* Product Icon */}
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#DDECE2] bg-[#F0F7F2] text-[#187A63] dark:border-[#315747] dark:bg-[#19382D] dark:text-[#D6A85C]">
                  <ProductIcon type={item.icon} />
                </div>

                {/* Product Details */}
                <div className="min-w-[130px] flex-1">
                  <h3 className="font-bold text-[#183B32] dark:text-white">
                    {item.name}
                  </h3>

                  <p className="mt-1 text-sm font-medium text-[#7B8982] dark:text-[#A0B2A9]">
                    {formatPrice(item.price)} <span className="text-xs">/ unit</span>
                  </p>

                  <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#187A63] dark:text-[#8BC5A5]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#187A63] dark:bg-[#8BC5A5]" />
                    Available
                  </span>
                </div>

                {/* Quantity */}
                <div className="flex items-center gap-3 rounded-xl border border-[#DCE8E0] bg-[#F7FAF8] p-1 dark:border-[#315044] dark:bg-[#0B1914]">
                  <button
                    type="button"
                    onClick={() => changeQuantity(item.id, -1)}
                    disabled={item.quantity === 1}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#187A63] transition hover:bg-[#E3F1E8] disabled:cursor-not-allowed disabled:opacity-30 dark:text-[#D6A85C] dark:hover:bg-[#234638]"
                  >
                    <Minus size={15} />
                  </button>

                  <span className="min-w-5 text-center text-sm font-bold text-[#183B32] dark:text-white">
                    {item.quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => changeQuantity(item.id, 1)}
                    aria-label={`Increase quantity of ${item.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#187A63] transition hover:bg-[#E3F1E8] dark:text-[#D6A85C] dark:hover:bg-[#234638]"
                  >
                    <Plus size={15} />
                  </button>
                </div>

                {/* Price */}
                <div className="min-w-[90px] text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9AA79F] dark:text-[#849B8F]">
                    Total
                  </p>

                  <p className="mt-1 font-extrabold text-[#123C35] dark:text-white">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>

                {/* Remove */}
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-transparent text-[#A0AAA4] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:border-red-400/20 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                >
                  <Trash2 size={17} />
                </button>
              </article>
            ))}
          </section>

          {/* Order Summary */}
          <aside className="sticky top-6 h-fit overflow-hidden rounded-3xl border border-[#D6E8DD] bg-white shadow-sm dark:border-[#285143] dark:bg-[#10231D]">

            <div className="border-b border-[#E6EEE8] bg-[#F7FAF8] p-6 dark:border-[#29483D] dark:bg-[#142B23]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F2E9] text-[#187A63] dark:bg-[#214638] dark:text-[#D6A85C]">
                  <ShoppingBag size={21} />
                </div>

                <div>
                  <h2 className="font-extrabold text-[#123C35] dark:text-white">
                    Order Summary
                  </h2>
                  <p className="mt-0.5 text-xs text-[#89978F] dark:text-[#9BAEA5]">
                    Your order details
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-6">

              <div className="flex justify-between text-sm">
                <span className="text-[#7E8D84] dark:text-[#A0B2A9]">
                  Products
                </span>
                <span className="font-semibold text-[#183B32] dark:text-white">
                  {items.length}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-[#7E8D84] dark:text-[#A0B2A9]">
                  Total Quantity
                </span>
                <span className="font-semibold text-[#183B32] dark:text-white">
                  {itemCount}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-[#7E8D84] dark:text-[#A0B2A9]">
                  Shipping
                </span>
                <span className="font-semibold text-[#187A63] dark:text-[#8BC5A5]">
                  Calculated later
                </span>
              </div>

              <div className="border-t border-dashed border-[#DCE8E0] pt-5 dark:border-[#345447]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-[#183B32] dark:text-white">
                    Subtotal
                  </span>

                  <span className="text-2xl font-extrabold text-[#187A63] dark:text-[#D6A85C]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <p className="mt-2 text-xs text-[#95A199] dark:text-[#91A69B]">
                  Shipping and taxes will be calculated at checkout.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setNotice('Checkout will be added later.')}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#187A63] px-4 py-3.5 text-sm font-bold text-white shadow-md shadow-[#187A63]/15 transition hover:bg-[#123C35] active:scale-[0.98] dark:bg-[#D6A85C] dark:text-[#123C35] dark:shadow-none dark:hover:bg-[#E5BD78]"
              >
                Continue to Checkout
                <ArrowRight size={17} />
              </button>

              {notice && (
                <p
                  role="status"
                  className="rounded-xl border border-[#D5E9DC] bg-[#E9F5EF] p-3 text-center text-xs font-medium text-[#187A63] dark:border-[#315747] dark:bg-[#19382D] dark:text-[#B9DCC8]"
                >
                  {notice}
                </p>
              )}

              <div className="flex items-center justify-center gap-2 pt-1 text-[11px] text-[#9AA79F] dark:text-[#8FA399]">
                <Package size={14} />
                Your cart is ready for checkout
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
