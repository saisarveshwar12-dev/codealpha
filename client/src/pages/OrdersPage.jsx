import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronDown, ChevronUp, XCircle } from 'lucide-react';
import { orderService } from '../services/orderService';
import { useToast } from '../context/ToastContext';

const STATUS_STYLES = {
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Processing: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Shipped: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  Delivered: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Cancelled: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

const OrdersPage = () => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await orderService.getMyOrders();
      setOrders(data.orders || []);
      if (data.orders?.length > 0) {
        setExpandedId(data.orders[0]._id);
      }
    } catch (err) {
      showToast(err.message || 'Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancelOrder = async (orderId) => {
    setCancellingId(orderId);
    try {
      const data = await orderService.cancelOrder(orderId);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? data.order : o))
      );
      showToast('Order cancelled and stock restored', 'info');
    } catch (err) {
      showToast(err.message || 'Unable to cancel order', 'error');
    } finally {
      setCancellingId(null);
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">
            My Orders
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track your Cash on Delivery orders and view item details.
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl bg-[#0e1118] border border-white/10 p-14 text-center space-y-4">
          <Package className="w-10 h-10 text-violet-400 mx-auto" />
          <h2 className="font-display font-semibold text-xl text-white">
            No orders yet
          </h2>
          <p className="text-sm text-slate-400">
            Once you place an order, it will appear here with live status updates.
          </p>
          <Link
            to="/products"
            className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedId === order._id;
            const canCancel = ['Pending', 'Processing'].includes(order.orderStatus);
            const badgeStyle =
              STATUS_STYLES[order.orderStatus] || STATUS_STYLES.Pending;

            return (
              <div
                key={order._id}
                className="rounded-2xl bg-[#0e1118] border border-white/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedId((prev) => (prev === order._id ? null : order._id))
                  }
                  className="w-full p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 text-left hover:bg-white/[0.02] transition-colors"
                >
                  <div>
                    <p className="text-xs text-slate-400">
                      Order #{order._id.slice(-8).toUpperCase()} •{' '}
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                    <p className="font-display font-bold text-lg text-white mt-0.5">
                      ${Number(order.totalPrice).toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${badgeStyle}`}
                    >
                      {order.orderStatus}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-white/[0.06] space-y-5">
                    <div className="space-y-3">
                      {order.orderItems.map((item, idx) => (
                        <div
                          key={`${item.product}-${idx}`}
                          className="flex items-center justify-between gap-4 text-sm"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-12 h-12 rounded-xl object-cover bg-black/40"
                            />
                            <div className="min-w-0">
                              <p className="text-white font-medium truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                Qty: {item.quantity} × ${Number(item.price).toFixed(2)}
                              </p>
                            </div>
                          </div>
                          <span className="font-semibold text-slate-200">
                            ${(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-black/30 border border-white/5 text-xs text-slate-300">
                      <div>
                        <p className="text-slate-500 uppercase tracking-wider mb-1">
                          Shipping Address
                        </p>
                        <p className="font-medium text-white">
                          {order.shippingAddress?.name}
                        </p>
                        <p>{order.shippingAddress?.address}</p>
                        <p>
                          {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
                          - {order.shippingAddress?.pinCode}
                        </p>
                        <p className="text-slate-400 mt-0.5">
                          Phone: {order.shippingAddress?.phone}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500 uppercase tracking-wider mb-1">
                          Payment Details
                        </p>
                        <p className="text-white font-medium">
                          Method: {order.paymentMethod} (Cash on Delivery)
                        </p>
                        <p className="text-slate-400 mt-0.5">
                          Email: {order.shippingAddress?.email}
                        </p>
                      </div>
                    </div>

                    {canCancel && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={cancellingId === order._id}
                          onClick={() => handleCancelOrder(order._id)}
                          className="px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <XCircle className="w-4 h-4" />
                          {cancellingId === order._id ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
