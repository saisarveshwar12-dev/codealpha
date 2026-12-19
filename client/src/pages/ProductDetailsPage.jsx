import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Star,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      setQuantity(1);
      try {
        const data = await productService.getProductById(id);
        if (!active) return;
        setProduct(data.product);
        setRelatedProducts(data.relatedProducts || []);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Product not found');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-pulse">
          <div className="aspect-square rounded-3xl bg-white/5" />
          <div className="space-y-4 py-6">
            <div className="h-4 w-24 bg-white/10 rounded" />
            <div className="h-10 w-3/4 bg-white/10 rounded" />
            <div className="h-8 w-32 bg-white/10 rounded" />
            <div className="h-28 w-full bg-white/5 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-white">
          {error || 'Product not found'}
        </h1>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Catalog
        </Link>
      </div>
    );
  }

  const inStock = product.stock > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl overflow-hidden bg-[#0e1118] border border-white/10 aspect-square"
        >
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </motion.div>

        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-violet-500/15 text-violet-300 border border-violet-500/30">
              {product.category}
            </span>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              {product.brand}
            </span>
            <div className="flex items-center gap-1 text-xs text-amber-400 ml-auto">
              <Star className="w-4 h-4 fill-amber-400" />
              <span className="text-slate-200 font-semibold">
                {(product.ratings || 4.5).toFixed(1)}
              </span>
            </div>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white leading-tight">
            {product.name}
          </h1>

          <div className="text-3xl font-display font-bold text-gradient">
            ${Number(product.price).toFixed(2)}
          </div>

          <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
            {product.description}
          </p>

          <div className="pt-2">
            {inStock ? (
              <div className="inline-flex items-center gap-2 text-sm text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>In Stock ({product.stock} available)</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 text-sm text-rose-400">
                <AlertTriangle className="w-4 h-4" />
                <span>Currently Out of Stock</span>
              </div>
            )}
          </div>

          {inStock && (
            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <div className="flex items-center justify-between sm:justify-start gap-2 bg-[#0e1118] border border-white/10 rounded-2xl p-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-display font-semibold text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}
                  className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => addToCart(product, quantity)}
                className="flex-1 py-4 px-8 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-nova-glow transition-all"
              >
                <ShoppingBag className="w-5 h-5" />
                Add to Cart — ${(product.price * quantity).toFixed(2)}
              </motion.button>
            </div>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-white/10">
          <h2 className="font-display font-bold text-2xl text-white mb-8">
            Related in {product.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((item, idx) => (
              <ProductCard key={item._id} product={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailsPage;
