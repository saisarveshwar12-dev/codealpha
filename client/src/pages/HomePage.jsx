import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Headphones,
  Watch,
  Laptop,
  Home,
  Cpu,
  ShieldCheck,
  Truck,
  Sparkles,
  Mail,
} from 'lucide-react';
import { productService } from '../services/productService';
import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';
import { useToast } from '../context/ToastContext';

const CATEGORY_CARDS = [
  { name: 'Audio', icon: Headphones, desc: 'ANC Headphones & Soundbars' },
  { name: 'Wearables', icon: Watch, desc: 'Smartwatches & Health Rings' },
  { name: 'Computing', icon: Laptop, desc: 'Keyboards, Mice & Docks' },
  { name: 'Smart Home', icon: Home, desc: 'Ambient Lighting & Speakers' },
  { name: 'Accessories', icon: Cpu, desc: 'MagSafe Chargers & Carry' },
];

const HomePage = () => {
  const { showToast } = useToast();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    let active = true;
    const loadHomeProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const [featuredRes, newestRes] = await Promise.all([
          productService.getFeatured(4),
          productService.getProducts({ sort: 'newest', limit: 4 }),
        ]);
        if (!active) return;
        setFeaturedProducts(featuredRes.products || []);
        setNewArrivals(newestRes.products || []);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Unable to load products from server');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHomeProducts();
    return () => {
      active = false;
    };
  }, []);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      showToast('Please enter a valid email address', 'error');
      return;
    }
    showToast('Newsletter preview: email captured locally (no backend configured)', 'info');
    setNewsletterEmail('');
  };

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative pt-16 pb-24 sm:pt-24 sm:pb-32 bg-nova-glow">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-12 left-1/4 w-72 h-72 bg-violet-600/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-blue-600/15 rounded-full blur-[130px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-subtle text-xs font-medium text-violet-300 mb-6"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              NOVA 2026 HARDWARE COLLECTION
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="font-display font-bold text-4xl sm:text-6xl lg:text-7xl tracking-tight text-white leading-[1.05]"
            >
              Precision Tech.{' '}
              <span className="text-gradient">Elevated Daily.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed"
            >
              Discover minimalist acoustics, titanium wearables, and pro-grade peripherals engineered for creators who demand clarity without compromise.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/products"
                className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-semibold text-sm flex items-center gap-2 shadow-nova-glow transition-all"
              >
                Shop Collection <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products?featured=true"
                className="px-7 py-3.5 rounded-2xl glass text-slate-200 hover:text-white hover:border-violet-500/40 font-semibold text-sm transition-all"
              >
                Explore Featured
              </Link>
            </motion.div>

            <div className="mt-12 flex flex-wrap items-center gap-6 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-violet-400" />
                <span>Cash on Delivery Available</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span>Verified Stock & Server Pricing</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              Shop by Category
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Curated hardware ecosystems built to work seamlessly together.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORY_CARDS.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
              >
                <Link
                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                  className="group block p-5 rounded-2xl bg-[#0e1118] border border-white/[0.07] hover:border-violet-500/40 transition-all h-full"
                >
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600/20 to-blue-600/20 border border-violet-500/20 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5 text-violet-400" />
                  </div>
                  <h3 className="font-display font-semibold text-white text-base">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">{cat.desc}</p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              Featured Gear
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Live inventory fetched directly from MongoDB.
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-medium text-violet-400 hover:text-violet-300 flex items-center gap-1"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <ProductSkeleton count={4} />
        ) : error ? (
          <div className="p-8 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-center">
            <p className="text-rose-300 font-medium">{error}</p>
            <p className="text-xs text-slate-400 mt-1">
              Make sure the backend server and MongoDB database are running.
            </p>
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#0e1118] border border-white/10 text-center text-slate-400">
            No featured products found. Run the seed script to populate products.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product, idx) => (
              <ProductCard key={product._id} product={product} index={idx} />
            ))}
          </div>
        )}
      </section>

      {/* Promotional Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="relative rounded-3xl overflow-hidden border border-violet-500/25 bg-gradient-to-r from-[#131129] via-[#0e1326] to-[#0a1324] p-8 sm:p-12">
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-violet-600/20 blur-3xl pointer-events-none" />
          <div className="relative max-w-2xl space-y-4">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30">
              STUDIO SERIES
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-white">
              Upgrade Your Desk & Listening Setup
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Every NOVA device is backed by real-time stock tracking, server-verified pricing, and hassle-free Cash on Delivery checkout.
            </p>
            <div className="pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-slate-950 font-semibold text-sm hover:bg-slate-200 transition-colors"
              >
                Shop All Devices <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              New Arrivals
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Latest releases added to the NOVA catalog.
            </p>
          </div>
          <Link
            to="/products?sort=newest"
            className="text-sm font-medium text-violet-400 hover:text-violet-300 flex items-center gap-1"
          >
            Explore latest <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <ProductSkeleton count={4} />
        ) : !error && newArrivals.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product, idx) => (
              <ProductCard key={product._id} product={product} index={idx} />
            ))}
          </div>
        ) : null}
      </section>

      {/* Newsletter UI */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <div className="rounded-3xl bg-[#0e1118] border border-white/[0.08] p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-lg">
            <div className="flex items-center gap-2 text-violet-400 text-xs font-semibold uppercase tracking-wider">
              <Mail className="w-4 h-4" /> Stay Updated
            </div>
            <h3 className="font-display font-bold text-2xl text-white">
              Join the NOVA Dispatch
            </h3>
            <p className="text-sm text-slate-400">
              Get early access to hardware drops and seasonal releases.
            </p>
          </div>

          <form
            onSubmit={handleNewsletterSubmit}
            className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto"
          >
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email"
              className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 sm:w-72"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-sm font-semibold transition-all"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
