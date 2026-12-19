import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import AppError from '../utils/AppError.js';

const isTransactionUnsupported = (err) => {
  const msg = err?.message || '';
  return (
    err?.code === 20 ||
    msg.includes('Transaction numbers are only allowed on a replica set') ||
    msg.includes('does not support transactions')
  );
};

/**
 * Core order creation logic executed either inside a MongoDB transaction session
 * or with atomic conditional stock updates + manual rollback on standalone instances.
 */
const executeOrderCreation = async ({ userId, requestedItems, shippingAddress, paymentMethod, session = null }) => {
  let itemsToOrder = requestedItems;

  if (!Array.isArray(itemsToOrder) || itemsToOrder.length === 0) {
    const cartQuery = Cart.findOne({ user: userId });
    if (session) cartQuery.session(session);
    const userCart = await cartQuery;

    if (!userCart || userCart.items.length === 0) {
      throw new AppError('Your cart is empty', 400);
    }

    itemsToOrder = userCart.items.map((item) => ({
      product: item.product.toString(),
      quantity: item.quantity,
    }));
  }

  // Merge duplicate product entries in the payload
  const mergedMap = new Map();
  for (const item of itemsToOrder) {
    const prodId = String(item.product || item.productId || '');
    const qty = parseInt(item.quantity, 10);

    if (!mongoose.Types.ObjectId.isValid(prodId)) {
      throw new AppError('Invalid product ID in order items', 400);
    }
    if (!Number.isInteger(qty) || qty < 1) {
      throw new AppError('Order item quantity must be at least 1', 400);
    }
    mergedMap.set(prodId, (mergedMap.get(prodId) || 0) + qty);
  }

  const normalizedItems = Array.from(mergedMap.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));

  const decrementedItems = [];
  const orderItems = [];
  let totalPrice = 0;

  try {
    for (const { productId, quantity } of normalizedItems) {
      // Atomic conditional stock decrement prevents overselling on concurrent requests
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true, session }
      );

      if (!updatedProduct) {
        const existingProduct = await Product.findById(productId).session(session);
        if (!existingProduct) {
          throw new AppError('One or more products in your order no longer exist', 404);
        }
        throw new AppError(
          `Insufficient stock for "${existingProduct.name}". Available: ${existingProduct.stock}`,
          400
        );
      }

      decrementedItems.push({ productId, quantity });

      const lineTotal = updatedProduct.price * quantity;
      totalPrice += lineTotal;

      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: updatedProduct.image,
        price: updatedProduct.price,
        quantity,
      });
    }

    totalPrice = Number(totalPrice.toFixed(2));

    const [createdOrder] = await Order.create(
      [
        {
          user: userId,
          orderItems,
          shippingAddress,
          paymentMethod: paymentMethod || 'COD',
          totalPrice,
          orderStatus: 'Pending',
        },
      ],
      session ? { session } : {}
    );

    // Clear the user's server-side cart only after successful order creation
    await Cart.findOneAndUpdate(
      { user: userId },
      { $set: { items: [] } },
      { session }
    );

    return createdOrder;
  } catch (err) {
    // Roll back stock decrements if running without a MongoDB transaction
    if (!session && decrementedItems.length > 0) {
      await Promise.all(
        decrementedItems.map(({ productId, quantity }) =>
          Product.findByIdAndUpdate(productId, { $inc: { stock: quantity } })
        )
      );
    }
    throw err;
  }
};

/**
 * @desc    Create a new order (COD)
 * @route   POST /api/orders
 * @access  Private
 */
export const createOrder = async (req, res, next) => {
  const { orderItems, shippingAddress, paymentMethod = 'COD' } = req.body;

  if (paymentMethod !== 'COD') {
    return next(new AppError('Only Cash on Delivery (COD) is currently supported', 400));
  }

  let session = null;
  try {
    session = await mongoose.startSession();
    let createdOrder = null;

    await session.withTransaction(async () => {
      createdOrder = await executeOrderCreation({
        userId: req.user._id,
        requestedItems: orderItems,
        shippingAddress,
        paymentMethod,
        session,
      });
    });

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order: createdOrder,
    });
  } catch (err) {
    if (isTransactionUnsupported(err)) {
      // Fallback for standalone MongoDB instances without replica set
      try {
        const createdOrder = await executeOrderCreation({
          userId: req.user._id,
          requestedItems: orderItems,
          shippingAddress,
          paymentMethod,
          session: null,
        });

        return res.status(201).json({
          success: true,
          message: 'Order placed successfully',
          order: createdOrder,
        });
      } catch (fallbackErr) {
        return next(fallbackErr);
      }
    }
    return next(err);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

/**
 * @desc    Get logged-in user's orders
 * @route   GET /api/orders/my-orders
 * @access  Private
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single order by ID (owner only)
 * @route   GET /api/orders/:id
 * @access  Private
 */
export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid order ID format', 400));
    }

    const order = await Order.findById(id);
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to access this order', 403));
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Cancel an order and restore stock when status allows
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
export const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid order ID format', 400));
    }

    const order = await Order.findById(id);
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to modify this order', 403));
    }

    if (!['Pending', 'Processing'].includes(order.orderStatus)) {
      return next(
        new AppError(
          `Order cannot be cancelled once it is ${order.orderStatus}`,
          400
        )
      );
    }

    await Promise.all(
      order.orderItems.map((item) =>
        Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        })
      )
    );

    order.orderStatus = 'Cancelled';
    const updatedOrder = await order.save();

    res.status(200).json({
      success: true,
      message: 'Order cancelled and stock restored',
      order: updatedOrder,
    });
  } catch (err) {
    next(err);
  }
};
