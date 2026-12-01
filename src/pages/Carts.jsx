import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';

const initialItems = [
  { id: 1, name: 'Classic T-Shirt', price: 25, quantity: 2, icon: '👕' },
  { id: 2, name: 'Everyday Backpack', price: 48, quantity: 1, icon: '🎒' },
  { id: 3, name: 'Sport Sneakers', price: 72, quantity: 1, icon: '👟' },
];

function formatPrice(price) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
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
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <main className="min-h-full space-y-6 bg-[#FFFDF7] p-6 text-[#123C35]">
      <header>
        <h1 className="text-2xl font-bold">Shopping Cart</h1>
        <p className="mt-1 text-sm text-[#50736A]">
          Review the products in your cart.
        </p>
      </header>

      {items.length === 0 ? (
        <section className="rounded-xl border border-[#D5E7DE] bg-[#E9F5EF] p-10 text-center">
          <ShoppingBag className="mx-auto text-[#D6A85C]" size={40} />
          <h2 className="mt-4 text-lg font-semibold">Your cart is empty</h2>
          <p className="mt-1 text-sm text-[#50736A]">
            Removed products will no longer appear here.
          </p>
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="space-y-4">
            {items.map((item) => (
              <article
                key={item.id}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-[#D5E7DE] bg-[#FFFDF7] p-4 shadow-sm"
              >
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-lg bg-[#E9F5EF] text-3xl"
                  aria-label={`${item.name} image placeholder`}
                >
                  {item.icon}
                </div>

                <div className="min-w-32 flex-1">
                  <h2 className="font-semibold">{item.name}</h2>
                  <p className="mt-1 text-sm text-[#50736A]">
                    {formatPrice(item.price)}
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-lg border border-[#D5E7DE] bg-[#E9F5EF] p-1">
                  <button
                    type="button"
                    onClick={() => changeQuantity(item.id, -1)}
                    disabled={item.quantity === 1}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="rounded p-1 text-[#187A63] hover:bg-[#FFFDF7] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus size={16} />
                  </button>

                  <span className="min-w-5 text-center text-sm font-medium">
                    {item.quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => changeQuantity(item.id, 1)}
                    aria-label={`Increase quantity of ${item.name}`}
                    className="rounded p-1 text-[#187A63] hover:bg-[#FFFDF7]"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <p className="w-20 text-right font-semibold">
                  {formatPrice(item.price * item.quantity)}
                </p>

                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="rounded-lg p-2 text-[#187A63] hover:bg-[#E9F5EF] hover:text-[#D6A85C]"
                >
                  <Trash2 size={18} />
                </button>
              </article>
            ))}
          </section>

          <aside className="h-fit rounded-xl bg-[#123C35] p-5 text-[#FFFDF7] shadow-sm">
            <h2 className="text-lg font-semibold">Order Summary</h2>

            <div className="mt-5 flex justify-between text-sm text-[#E9F5EF]">
              <span>Items ({itemCount})</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <div className="mt-4 flex justify-between border-t border-[#187A63] pt-4 font-semibold">
              <span>Subtotal</span>
              <span className="text-[#D6A85C]">{formatPrice(subtotal)}</span>
            </div>

            <button
              type="button"
              onClick={() => setNotice('Checkout will be added later.')}
              className="mt-5 w-full rounded-lg bg-[#187A63] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#D6A85C] hover:text-[#123C35]"
            >
              Continue to Checkout
            </button>

            {notice && (
              <p role="status" className="mt-3 text-center text-sm text-[#E9F5EF]">
                {notice}
              </p>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
