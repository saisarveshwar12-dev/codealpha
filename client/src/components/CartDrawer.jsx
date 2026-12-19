import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

const CartDrawer = () => {
  const {
    items,
    subtotal,
    itemCount,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#0a0d14] border-l border-white/10 shadow-2xl flex flex-col"
          >
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-violet-400" />
                <h2 className="font-display font-semibold text-lg text-white">
                  Your Cart
                </h2>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-violet-500/20 text-violet-300">
                  {itemCount}
                </span>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                aria-label="Close cart drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-slate-400" />
                  </div>
                  <p className="font-display font-medium text-white text-base">
                    Your NOVA cart is empty
                  </p>
                  <p className="text-sm text-slate-400 mt-1 max-w-xs">
                    Explore our curated collection of audio, wearables, and smart gear.
                  </p>
                  <Link
                    to="/products"
                    onClick={closeDrawer}
                    className="mt-6 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold hover:opacity-95 transition-opacity"
                  >
                    Browse Products
                  </Link>
                </div>
              ) : (
                items.map(({ product, quantity }) => (
                  <div
                    key={product._id}
                    className="flex gap-4 p-3.5 rounded-2xl bg-[#111521] border border-white/[0.06]"
                  >
                    <Link
                      to={`/products/${product._id}`}
                      onClick={closeDrawer}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-black/40 shrink-0"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/products/${product._id}`}
                          onClick={closeDrawer}
                          className="text-sm font-semibold text-white hover:text-violet-300 truncate"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(product._id)}
                          className="text-slate-500 hover:text-rose-400 transition-colors"
                          aria-label={`Remove ${product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-400 mt-0.5">
                        ${Number(product.price).toFixed(2)} each
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-1 bg-black/40 rounded-lg border border-white/10 p-0.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product._id, quantity - 1)}
                            className="p-1.5 text-slate-300 hover:text-white transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-white">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product._id, quantity + 1)}
                            disabled={quantity >= product.stock}
                            className="p-1.5 text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-display font-semibold text-white">
                          ${(product.price * quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-white/10 bg-[#080a10] space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Subtotal</span>
                  <span className="font-display font-bold text-lg text-white">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Cash on Delivery available. Final totals verified at checkout.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={closeDrawer}
                    className="py-3 rounded-xl border border-white/15 text-center text-sm font-semibold text-slate-200 hover:bg-white/5 transition-colors"
                  >
                    View Cart
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={closeDrawer}
                    className="py-3 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-sm font-semibold flex items-center justify-center gap-1.5 shadow-lg shadow-violet-600/25"
                  >
                    Checkout <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
