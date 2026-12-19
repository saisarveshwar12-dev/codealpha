import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

const CartPage = () => {
  const { items, subtotal, itemCount, cartLoading, updateQuantity, removeItem } = useCart();

  if (cartLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 flex justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <div className="w-20 h-20 rounded-3xl bg-[#0e1118] border border-white/10 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-9 h-9 text-violet-400" />
        </div>
        <h1 className="font-display font-bold text-3xl text-white">
          Your cart is empty
        </h1>
        <p className="text-slate-400 text-sm max-w-md mx-auto">
          Add some NOVA hardware to your cart and come back when you are ready to check out.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold"
        >
          Browse Products <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-display font-bold text-3xl text-white mb-8">
        Shopping Cart ({itemCount} item{itemCount === 1 ? '' : 's'})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-4">
          {items.map(({ product, quantity }) => (
            <div
              key={product._id}
              className="p-4 sm:p-5 rounded-2xl bg-[#0e1118] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center gap-5"
            >
              <Link
                to={`/products/${product._id}`}
                className="w-24 h-24 rounded-xl overflow-hidden bg-black/40 shrink-0"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/products/${product._id}`}
                  className="font-display font-semibold text-base text-white hover:text-violet-300 transition-colors"
                >
                  {product.name}
                </Link>
                <p className="text-xs text-slate-400 mt-0.5">
                  {product.brand} • ${Number(product.price).toFixed(2)} each
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {product.stock} in stock
                </p>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(product._id, quantity - 1)}
                    className="p-1.5 text-slate-300 hover:text-white"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-semibold text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(product._id, quantity + 1)}
                    disabled={quantity >= product.stock}
                    className="p-1.5 text-slate-300 hover:text-white disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-right min-w-[80px]">
                  <p className="font-display font-bold text-white">
                    ${(product.price * quantity).toFixed(2)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(product._id)}
                  className="p-2 text-slate-400 hover:text-rose-400 transition-colors"
                  aria-label={`Remove ${product.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-[#0e1118] border border-white/10 p-6 space-y-5 sticky top-24">
          <h2 className="font-display font-bold text-xl text-white">
            Order Summary
          </h2>

          <div className="space-y-3 text-sm border-b border-white/10 pb-4">
            <div className="flex justify-between text-slate-300">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Shipping</span>
              <span className="text-emerald-400 font-medium">Free</span>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-base font-semibold text-white">Total</span>
            <span className="font-display font-bold text-2xl text-gradient">
              ${subtotal.toFixed(2)}
            </span>
          </div>

          <Link
            to="/checkout"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-nova-glow transition-all"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
