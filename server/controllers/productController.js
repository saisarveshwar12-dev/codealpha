import mongoose from 'mongoose';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  'price-asc': { price: 1, createdAt: -1 },
  'price-desc': { price: -1, createdAt: -1 },
  rating: { ratings: -1, createdAt: -1 },
};

/**
 * @desc    Get featured products
 * @route   GET /api/products/featured
 * @access  Public
 */
export const getFeaturedProducts = async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 8, 1), 20);
    const products = await Product.find({ featured: true })
      .sort({ createdAt: -1 })
      .limit(limit);

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all products with filtering, search, sorting, and pagination
 * @route   GET /api/products
 * @access  Public
 */
export const getProducts = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.category && req.query.category.toLowerCase() !== 'all') {
      filter.category = { $regex: `^${req.query.category.trim()}$`, $options: 'i' };
    }

    if (req.query.search && req.query.search.trim()) {
      const term = req.query.search.trim();
      filter.$or = [
        { name: { $regex: term, $options: 'i' } },
        { brand: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
      ];
    }

    if (req.query.featured === 'true') {
      filter.featured = true;
    }

    if (req.query.inStock === 'true') {
      filter.stock = { $gt: 0 };
    }

    const sortKey = SORT_OPTIONS[req.query.sort] ? req.query.sort : 'newest';
    const sortQuery = SORT_OPTIONS[sortKey];

    const [products, total, categories] = await Promise.all([
      Product.find(filter).sort(sortQuery).skip(skip).limit(limit),
      Product.countDocuments(filter),
      Product.distinct('category'),
    ]);

    res.status(200).json({
      success: true,
      products,
      categories: categories.sort(),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single product by ID along with related products
 * @route   GET /api/products/:id
 * @access  Public
 */
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid product ID format', 400));
    }

    const product = await Product.findById(id);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    })
      .sort({ featured: -1, createdAt: -1 })
      .limit(4);

    res.status(200).json({
      success: true,
      product,
      relatedProducts,
    });
  } catch (err) {
    next(err);
  }
};
