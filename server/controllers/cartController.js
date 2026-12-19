import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';

const buildCartResponse = (cart) => {
  if (!cart) {
    return { items: [], subtotal: 0, itemCount: 0 };
  }

  const validItems = cart.items
    .filter((item) => item.product && typeof item.product === 'object')
    .map((item) => {
      const product = item.product;
      const quantity = Math.min(item.quantity, product.stock > 0 ? product.stock : item.quantity);
      return {
        product: {
          _id: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          category: product.category,
          brand: product.brand,
          stock: product.stock,
        },
        quantity,
        lineTotal: Number((product.price * quantity).toFixed(2)),
      };
    });

  const subtotal = Number(
    validItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
  );
  const itemCount = validItems.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items: validItems,
    subtotal,
    itemCount,
  };
};

/**
 * @desc    Get authenticated user's cart
 * @route   GET /api/cart
 * @access  Private
 */
export const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate(
      'items.product',
      'name price image category brand stock'
    );

    res.status(200).json({
      success: true,
      cart: buildCartResponse(cart),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Add product to cart (or increment quantity)
 * @route   POST /api/cart
 * @access  Private
 */
export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = parseInt(quantity, 10);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return next(new AppError('Invalid product ID', 400));
    }

    if (!Number.isInteger(qty) || qty < 1) {
      return next(new AppError('Quantity must be at least 1', 400));
    }

    const product = await Product.findById(productId);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    if (product.stock < 1) {
      return next(new AppError('This product is currently out of stock', 400));
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      if (qty > product.stock) {
        return next(
          new AppError(`Only ${product.stock} unit(s) available in stock`, 400)
        );
      }
      cart = await Cart.create({
        user: req.user._id,
        items: [{ product: product._id, quantity: qty }],
      });
    } else {
      const existingIndex = cart.items.findIndex(
        (item) => item.product.toString() === productId
      );

      if (existingIndex > -1) {
        const newQty = cart.items[existingIndex].quantity + qty;
        if (newQty > product.stock) {
          return next(
            new AppError(
              `Cannot add more. Only ${product.stock} unit(s) available in stock`,
              400
            )
          );
        }
        cart.items[existingIndex].quantity = newQty;
      } else {
        if (qty > product.stock) {
          return next(
            new AppError(`Only ${product.stock} unit(s) available in stock`, 400)
          );
        }
        cart.items.push({ product: product._id, quantity: qty });
      }
      await cart.save();
    }

    const populated = await Cart.findById(cart._id).populate(
      'items.product',
      'name price image category brand stock'
    );

    res.status(200).json({
      success: true,
      message: 'Cart updated',
      cart: buildCartResponse(populated),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update cart item quantity
 * @route   PUT /api/cart/:productId
 * @access  Private
 */
export const updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const qty = parseInt(req.body.quantity, 10);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return next(new AppError('Invalid product ID', 400));
    }

    if (!Number.isInteger(qty)) {
      return next(new AppError('Quantity must be a valid integer', 400));
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return next(new AppError('Cart not found', 404));
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );
    if (itemIndex === -1) {
      return next(new AppError('Item not found in cart', 404));
    }

    if (qty <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      const product = await Product.findById(productId);
      if (!product) {
        return next(new AppError('Product not found', 404));
      }
      if (qty > product.stock) {
        return next(
          new AppError(`Only ${product.stock} unit(s) available in stock`, 400)
        );
      }
      cart.items[itemIndex].quantity = qty;
    }

    await cart.save();

    const populated = await Cart.findById(cart._id).populate(
      'items.product',
      'name price image category brand stock'
    );

    res.status(200).json({
      success: true,
      message: 'Cart updated',
      cart: buildCartResponse(populated),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Remove item from cart
 * @route   DELETE /api/cart/:productId
 * @access  Private
 */
export const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return next(new AppError('Invalid product ID', 400));
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(200).json({
        success: true,
        cart: { items: [], subtotal: 0, itemCount: 0 },
      });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );
    await cart.save();

    const populated = await Cart.findById(cart._id).populate(
      'items.product',
      'name price image category brand stock'
    );

    res.status(200).json({
      success: true,
      message: 'Item removed from cart',
      cart: buildCartResponse(populated),
    });
  } catch (err) {
    next(err);
  }
};
