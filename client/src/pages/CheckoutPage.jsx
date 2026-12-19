import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CheckCircle2, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { orderService } from '../services/orderService';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { items, subtotal, clearCart, refreshCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        address: prev.address || user.shippingAddress?.address || '',
        city: prev.city || user.shippingAddress?.city || '',
        state: prev.state || user.shippingAddress?.state || '',
        pinCode: prev.pinCode || user.shippingAddress?.pinCode || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Your cart is empty');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        shippingAddress: form,
        paymentMethod: 'COD',
        orderItems: items.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
        })),
      };

      const data = await orderService.createOrder(payload);
      setConfirmedOrder(data.order);
      clearCart();
      await refreshCart();
      showToast('Order placed successfully!', 'success');
    } catch (err) {
      const msg = err.message || 'Failed to place order';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="rounded-3xl bg-[#0e1118] border border-emerald-500/30 p-8 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display font-bold text-3xl text-white">
              Order Confirmed!
            </h1>
            <p className="text-sm text-slate-400">
              Order ID:{' '}
              <span className="font-mono text-slate-200">{confirmedOrder._id}</span>
            </p>
          </div>

          <div className="rounded-2xl bg-black/30 border border-white/10 p-5 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Payment Method</span>
              <span className="text-white font-medium">Cash on Delivery (COD)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Status</span>
              <span className="text-violet-300 font-medium">
                {confirmedOrder.orderStatus}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-white/10">
              <span className="text-slate-300 font-semibold">Total Amount</span>
              <span className="font-display font-bold text-lg text-white">
                ${Number(confirmedOrder.totalPrice).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              View My Orders <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to="/products"
              className="px-6 py-3 rounded-xl border border-white/15 text-slate-200 text-sm font-semibold hover:bg-white/5"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-white">
          Your cart is empty
        </h1>
        <p className="text-sm text-slate-400">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          to="/products"
          className="inline-block px-6 py-3 rounded-xl bg-violet-600 text-white text-sm font-semibold"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-display font-bold text-3xl text-white mb-8">
        Checkout
      </h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start"
      >
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl bg-[#0e1118] border border-white/10 p-6 sm:p-8 space-y-5">
            <h2 className="font-display font-semibold text-xl text-white">
              Shipping Details
            </h2>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-300">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  minLength={7}
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  PIN Code
                </label>
                <input
                  type="text"
                  name="pinCode"
                  required
                  minLength={4}
                  value={form.pinCode}
                  onChange={handleChange}
                  placeholder="560001"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Street Address
                </label>
                <input
                  type="text"
                  name="address"
                  required
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Apartment, street, landmark"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={form.city}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  State
                </label>
                <input
                  type="text"
                  name="state"
                  required
                  value={form.state}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0e1118] border border-white/10 p-6 sm:p-8 space-y-4">
            <h2 className="font-display font-semibold text-xl text-white">
              Payment Method
            </h2>
            <div className="p-4 rounded-xl bg-violet-600/10 border border-violet-500/40 flex items-center gap-3">
              <Banknote className="w-5 h-5 text-violet-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-white">
                  Cash on Delivery (COD)
                </p>
                <p className="text-xs text-slate-400">
                  Pay in cash when your order arrives at your doorstep.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0e1118] border border-white/10 p-6 space-y-5 sticky top-24">
          <h2 className="font-display font-bold text-xl text-white">
            Order Summary
          </h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map(({ product, quantity }) => (
              <div
                key={product._id}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-11 h-11 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate">{product.name}</p>
                    <p className="text-xs text-slate-400">Qty: {quantity}</p>
                  </div>
                </div>
                <span className="text-slate-200 font-medium shrink-0">
                  ${(product.price * quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-white/10 space-y-2 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Delivery</span>
              <span className="text-emerald-400">Free</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-white/10">
              <span className="font-semibold text-white">Total</span>
              <span className="font-display font-bold text-2xl text-gradient">
                ${subtotal.toFixed(2)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-nova-glow transition-all"
          >
            <Lock className="w-4 h-4" />
            {submitting ? 'Placing Order...' : 'Place COD Order'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
