import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="border-t border-white/[0.07] bg-[#050609] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-blue-500 flex items-center justify-center">
                <span className="font-display font-bold text-white text-base">N</span>
              </div>
              <span className="font-display font-bold text-lg tracking-[0.18em] text-white">
                NOVA
              </span>
            </Link>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Precision-engineered audio, wearables, and connected hardware crafted for modern creators and everyday performance.
            </p>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm text-white mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/products" className="hover:text-violet-400 transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Audio"
                  className="hover:text-violet-400 transition-colors"
                >
                  Audio Gear
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Wearables"
                  className="hover:text-violet-400 transition-colors"
                >
                  Wearables
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Computing"
                  className="hover:text-violet-400 transition-colors"
                >
                  Computing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm text-white mb-4">
              Account
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/profile" className="hover:text-violet-400 transition-colors">
                  My Profile
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-violet-400 transition-colors">
                  Order History
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-violet-400 transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-violet-400 transition-colors">
                  Checkout
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} NOVA Store. Built for CodeAlpha Full Stack Internship.</p>
          <p>Cash on Delivery • MongoDB + Express + React</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
