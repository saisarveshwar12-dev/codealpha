import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import { productService } from '../services/productService';
import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';

const DEFAULT_CATEGORIES = ['All', 'Audio', 'Wearables', 'Computing', 'Smart Home', 'Accessories'];

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const activeCategory = searchParams.get('category') || 'All';
  const activeSort = searchParams.get('sort') || 'newest';
  const activeSearch = searchParams.get('search') || '';
  const activePage = Math.max(parseInt(searchParams.get('page') || '1', 10), 1);

  const [searchInput, setSearchInput] = useState(activeSearch);

  useEffect(() => {
    setSearchInput(activeSearch);
  }, [activeSearch]);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {
          page: activePage,
          limit: 8,
          sort: activeSort,
        };
        if (activeCategory && activeCategory !== 'All') {
          params.category = activeCategory;
        }
        if (activeSearch) {
          params.search = activeSearch;
        }

        const data = await productService.getProducts(params);
        if (!active) return;

        setProducts(data.products || []);
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(['All', ...data.categories]);
        }
        setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load products');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, [activeCategory, activeSort, activeSearch, activePage]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') {
      next.set('page', '1');
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">
            NOVA Catalog
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {pagination.total} product{pagination.total === 1 ? '' : 's'} available
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products..."
              className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-xl bg-[#0e1118] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </form>

          <div className="flex items-center gap-2 bg-[#0e1118] border border-white/10 rounded-xl px-3">
            <SlidersHorizontal className="w-4 h-4 text-slate-400" />
            <select
              value={activeSort}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort products"
              className="bg-transparent py-2.5 text-sm text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="newest" className="bg-[#0e1118]">Newest Arrivals</option>
              <option value="price-asc" className="bg-[#0e1118]">Price: Low to High</option>
              <option value="price-desc" className="bg-[#0e1118]">Price: High to Low</option>
              <option value="rating" className="bg-[#0e1118]">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((cat) => {
          const isSelected = activeCategory.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              type="button"
              onClick={() => updateParam('category', cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/20'
                  : 'bg-[#0e1118] text-slate-300 border border-white/10 hover:border-violet-500/40'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {loading ? (
        <ProductSkeleton count={8} />
      ) : error ? (
        <div className="p-10 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-center">
          <p className="text-rose-300 font-medium">{error}</p>
        </div>
      ) : products.length === 0 ? (
        <div className="p-14 rounded-2xl bg-[#0e1118] border border-white/10 text-center space-y-3">
          <p className="font-display font-semibold text-lg text-white">
            No matching products found
          </p>
          <p className="text-sm text-slate-400">
            Try clearing your search filter or choosing another category.
          </p>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="mt-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-500"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product, idx) => (
              <ProductCard key={product._id} product={product} index={idx} />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateParam('page', String(pagination.page - 1))}
                className="p-2.5 rounded-xl bg-[#0e1118] border border-white/10 text-slate-300 disabled:opacity-40 hover:border-violet-500/40"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: pagination.pages }).map((_, idx) => {
                const pageNum = idx + 1;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => updateParam('page', String(pageNum))}
                    className={`w-10 h-10 rounded-xl text-sm font-semibold transition-all ${
                      pagination.page === pageNum
                        ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                        : 'bg-[#0e1118] border border-white/10 text-slate-300 hover:border-violet-500/40'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={pagination.page >= pagination.pages}
                onClick={() => updateParam('page', String(pagination.page + 1))}
                className="p-2.5 rounded-xl bg-[#0e1118] border border-white/10 text-slate-300 disabled:opacity-40 hover:border-violet-500/40"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ProductsPage;
