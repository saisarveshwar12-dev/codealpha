import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingBag, Star, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product, index = 0 }) => {
  const { addToCart } = useCart();
  const inStock = product.stock > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
      className="group relative rounded-2xl bg-[#0e1118] border border-white/[0.07] hover:border-violet-500/40 transition-all duration-300 overflow-hidden flex flex-col shadow-nova-card"
    >
      <Link
        to={`/products/${product._id}`}
        className="relative aspect-[4/3] overflow-hidden bg-[#141824] block"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e1118] via-transparent to-transparent opacity-60" />

        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/60 backdrop-blur-md text-slate-200 border border-white/10">
            {product.category}
          </span>
          {product.featured && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-violet-600/80 backdrop-blur-md text-white flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Featured
            </span>
          )}
        </div>

        {!inStock && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/40">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs text-slate-400 font-medium tracking-wide uppercase">
              {product.brand}
            </span>
            <div className="flex items-center gap-1 text-xs text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span className="text-slate-300 font-medium">
                {(product.ratings || 4.5).toFixed(1)}
              </span>
            </div>
          </div>

          <Link to={`/products/${product._id}`}>
            <h3 className="font-display font-semibold text-base text-white group-hover:text-violet-300 transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
          <div>
            <span className="text-lg font-display font-bold text-white">
              ${Number(product.price).toFixed(2)}
            </span>
            <p className="text-[11px] text-slate-500">
              {inStock ? `${product.stock} in stock` : 'Unavailable'}
            </p>
          </div>

          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            disabled={!inStock}
            onClick={() => addToCart(product, 1)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              inStock
                ? 'bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white shadow-lg shadow-violet-600/20'
                : 'bg-white/5 text-slate-500 cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
