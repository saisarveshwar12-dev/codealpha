import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Package, Save, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userService } from '../services/userService';
import { orderService } from '../services/orderService';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadProfileAndOrders = async () => {
      setLoading(true);
      try {
        const [profileRes, ordersRes] = await Promise.all([
          userService.getProfile(),
          orderService.getMyOrders(),
        ]);
        if (!active) return;

        const u = profileRes.user;
        updateUser(u);
        setForm({
          name: u.name || '',
          email: u.email || '',
          phone: u.phone || '',
          address: u.shippingAddress?.address || '',
          city: u.shippingAddress?.city || '',
          state: u.shippingAddress?.state || '',
          pinCode: u.shippingAddress?.pinCode || '',
        });
        setRecentOrders((ordersRes.orders || []).slice(0, 3));
      } catch (err) {
        if (active) showToast(err.message || 'Failed to load profile', 'error');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfileAndOrders();
    return () => {
      active = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        shippingAddress: {
          address: form.address,
          city: form.city,
          state: form.state,
          pinCode: form.pinCode,
        },
      };
      const data = await userService.updateProfile(payload);
      updateUser(data.user);
      showToast('Profile updated successfully', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 flex justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center">
          <User className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="font-display font-bold text-3xl text-white">
            {user?.name || 'My Profile'}
          </h1>
          <p className="text-sm text-slate-400">{user?.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 rounded-2xl bg-[#0e1118] border border-white/10 p-6 sm:p-8 space-y-6"
        >
          <h2 className="font-display font-semibold text-xl text-white">
            Account & Shipping Address
          </h2>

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
                Email (read-only)
              </label>
              <input
                type="email"
                value={form.email}
                disabled
                className="w-full px-4 py-2.5 rounded-xl bg-black/20 border border-white/5 text-sm text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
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
                value={form.pinCode}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Saved Street Address
              </label>
              <input
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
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
                value={form.state}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-60 text-white text-sm font-semibold flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="rounded-2xl bg-[#0e1118] border border-white/10 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-lg text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-violet-400" /> Recent Orders
            </h2>
            <Link
              to="/orders"
              className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1"
            >
              All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-sm text-slate-400">No orders placed yet.</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <Link
                  key={order._id}
                  to="/orders"
                  className="block p-3.5 rounded-xl bg-black/30 border border-white/5 hover:border-violet-500/40 transition-colors"
                >
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>#{order._id.slice(-6).toUpperCase()}</span>
                    <span className="text-violet-300 font-medium">
                      {order.orderStatus}
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between items-center text-sm">
                    <span className="text-slate-200">
                      {order.orderItems.length} item(s)
                    </span>
                    <span className="font-display font-semibold text-white">
                      ${Number(order.totalPrice).toFixed(2)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
