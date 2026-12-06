import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  Facebook,
  Instagram,
  Youtube,
  Linkedin,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';
import { SearchOverlay } from './SearchOverlay';
import { CartDrawer } from './CartDrawer';
import { SupportWidget } from './SupportWidget';

export function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const { db, auth, cart, wishlist, setIsCartDrawerOpen } = useStore();
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [megaMenuOpen, setMegaMenuOpen] = useState<'shop' | 'collections' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const announcements = db.website.announcements;

  useEffect(() => {
    setMobileMenuOpen(false);
    setMegaMenuOpen(null);
  }, [location.pathname]);

  useEffect(() => {
    if (announcements.length <= 1) return;
    const timer = setInterval(() => {
      setAnnouncementIdx((i) => (i + 1) % announcements.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [announcements.length]);

  const activeCategories = db.categories.filter((c) => c.isActive);
  const activeCollections = db.collections.filter((c) => c.isActive);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#171717]">
      {/* Section A: Slim Announcement Bar */}
      <div className="bg-[#171717] text-white text-xs py-2 px-4 text-center border-b border-[#C9A34E]/30 no-print">
        <p className="truncate max-w-4xl mx-auto tracking-wide">
          {announcements[announcementIdx] || 'Discover Our Signature Collections'}
        </p>
      </div>

      {/* Section B: Sticky Navigation Header */}
      <header
        className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E8E4DC] no-print"
        onMouseLeave={() => setMegaMenuOpen(null)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Mobile menu button + Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-md text-[#171717] hover:bg-[#FAF8F3]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" aria-label="Maahavira Gold by Saroj Metal Home">
              <BrandLogo size="sm" showParent />
            </Link>
          </div>

          {/* Center Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#171717]" aria-label="Primary">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 hover:text-[#E50012] transition-colors ${
                  isActive ? 'text-[#E50012]' : ''
                }`
              }
            >
              Home
            </NavLink>

            <div
              className="relative"
              onMouseEnter={() => setMegaMenuOpen('shop')}
            >
              <Link
                to="/shop"
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-[#E50012] transition-colors py-4"
              >
                Shop <ChevronDown className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div
              className="relative"
              onMouseEnter={() => setMegaMenuOpen('collections')}
            >
              <Link
                to="/collections"
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-[#E50012] transition-colors py-4"
              >
                Collections <ChevronDown className="w-3.5 h-3.5" />
              </Link>
            </div>

            <NavLink
              to="/new-arrivals"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 hover:text-[#E50012] transition-colors ${
                  isActive ? 'text-[#E50012]' : ''
                }`
              }
            >
              New Arrivals
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 hover:text-[#E50012] transition-colors ${
                  isActive ? 'text-[#E50012]' : ''
                }`
              }
            >
              About Us
            </NavLink>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 hover:text-[#E50012] transition-colors ${
                  isActive ? 'text-[#E50012]' : ''
                }`
              }
            >
              Contact Us
            </NavLink>
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-md text-[#171717] hover:bg-[#FAF8F3] hover:text-[#E50012] transition-colors"
              aria-label="Search products"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => navigate(auth?.role === 'customer' ? '/account' : '/login')}
              className="p-2 rounded-md text-[#171717] hover:bg-[#FAF8F3] hover:text-[#E50012] transition-colors inline-flex items-center gap-1.5"
              aria-label="Customer account"
            >
              <User className="w-5 h-5" />
              {auth?.role === 'customer' && (
                <span className="hidden xl:inline text-xs font-semibold truncate max-w-20">
                  {auth.name.split(' ')[0]}
                </span>
              )}
            </button>

            <Link
              to="/account/wishlist"
              className="relative p-2 rounded-md text-[#171717] hover:bg-[#FAF8F3] hover:text-[#E50012] transition-colors"
              aria-label={`Wishlist (${wishlist.length})`}
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#C9A34E] text-[#171717] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(true)}
              className="relative p-2 rounded-md text-[#171717] hover:bg-[#FAF8F3] hover:text-[#E50012] transition-colors"
              aria-label={`Shopping cart (${cartCount})`}
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#E50012] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu */}
        {megaMenuOpen && (
          <div className="hidden lg:block absolute left-0 right-0 bg-white border-b border-[#E8E4DC] shadow-xl">
            <div className="max-w-7xl mx-auto px-8 py-6">
              {megaMenuOpen === 'shop' ? (
                <div className="grid grid-cols-5 gap-4">
                  {activeCategories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/shop?category=${cat.slug}`}
                      className="flex items-center gap-3 p-2.5 rounded-md hover:bg-[#FAF8F3] transition-colors group"
                    >
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-12 h-12 object-contain bg-white border border-[#E8E4DC] rounded p-1 shrink-0"
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#171717] group-hover:text-[#E50012]">
                          {cat.name}
                        </p>
                        <p className="text-[11px] text-[#737373]">
                          {db.products.filter((p) => p.isActive && p.categorySlug === cat.slug).length} items
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-5 gap-5">
                  {activeCollections.map((col) => (
                    <Link
                      key={col.id}
                      to={`/collections/${col.slug}`}
                      className="p-3 rounded-lg border border-[#E8E4DC] hover:border-[#C9A34E] bg-[#FAF8F3]/60 transition-colors group"
                    >
                      <div className="aspect-[4/3] bg-white rounded border border-[#E8E4DC] p-2 mb-2.5 flex items-center justify-center">
                        <img src={col.image} alt={col.name} className="w-full h-full object-contain" />
                      </div>
                      <p className="text-[10px] uppercase tracking-wider text-[#A38139]">{col.subtitle}</p>
                      <p className="text-sm font-display font-semibold text-[#171717] group-hover:text-[#E50012]">
                        {col.name}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-black/45" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full flex flex-col border-r border-[#E8E4DC] overflow-y-auto">
            <div className="px-5 py-4 border-b border-[#E8E4DC] flex items-center justify-between">
              <BrandLogo size="sm" showParent={false} />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-[#737373] hover:text-[#171717]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-1 text-sm font-medium">
              <Link to="/" className="block py-2.5 px-3 rounded-md hover:bg-[#FAF8F3]">Home</Link>
              <Link to="/shop" className="block py-2.5 px-3 rounded-md hover:bg-[#FAF8F3]">Shop All (43 Products)</Link>
              <Link to="/collections" className="block py-2.5 px-3 rounded-md hover:bg-[#FAF8F3]">Collections</Link>
              <Link to="/new-arrivals" className="block py-2.5 px-3 rounded-md hover:bg-[#FAF8F3]">New Arrivals</Link>
              <Link to="/catalogue" className="block py-2.5 px-3 rounded-md hover:bg-[#FAF8F3]">Product Catalogue PDF</Link>
              <Link to="/about" className="block py-2.5 px-3 rounded-md hover:bg-[#FAF8F3]">About Us</Link>
              <Link to="/contact" className="block py-2.5 px-3 rounded-md hover:bg-[#FAF8F3]">Contact Us</Link>
              <Link to="/faq" className="block py-2.5 px-3 rounded-md hover:bg-[#FAF8F3]">FAQ</Link>
            </div>
            <div className="px-5 py-4 border-t border-[#E8E4DC] space-y-2">
              <p className="text-xs font-semibold text-[#737373] uppercase tracking-wider">Categories</p>
              <div className="grid grid-cols-1 gap-1 text-xs">
                {activeCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/shop?category=${cat.slug}`}
                    className="py-1.5 text-[#171717] hover:text-[#E50012]"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Section K: Footer */}
      <footer className="bg-[#171717] text-white border-t border-[#C9A34E]/30 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 bg-white/95 px-3 py-2 rounded-md">
              <BrandLogo size="sm" showParent />
            </div>
            <p className="text-xs text-white/70 leading-relaxed">
              Maahavira Gold by Saroj Metal — Mumbai, India. Designer stainless steel kitchenware, Gold PVD dining sets, canisters, and traditional servingware.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a href={db.website.socialLinks.facebook} aria-label="Facebook" className="p-2 rounded bg-white/10 hover:bg-[#E50012] transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href={db.website.socialLinks.instagram} aria-label="Instagram" className="p-2 rounded bg-white/10 hover:bg-[#E50012] transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href={db.website.socialLinks.youtube} aria-label="YouTube" className="p-2 rounded bg-white/10 hover:bg-[#E50012] transition-colors">
                <Youtube className="w-4 h-4" />
              </a>
              <a href={db.website.socialLinks.linkedin} aria-label="LinkedIn" className="p-2 rounded bg-white/10 hover:bg-[#E50012] transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#C9A34E] uppercase tracking-wider mb-4">
              Shop & Categories
            </h3>
            <ul className="space-y-2 text-xs text-white/75">
              <li><Link to="/shop" className="hover:text-white">All Kitchenware</Link></li>
              <li><Link to="/shop?category=canisters" className="hover:text-white">Designer Canisters</Link></li>
              <li><Link to="/shop?category=dinner-sets" className="hover:text-white">Dinner Sets</Link></li>
              <li><Link to="/shop?category=thali-sets" className="hover:text-white">Thali Sets</Link></li>
              <li><Link to="/shop?category=ghee-pots" className="hover:text-white">Ghee Pots & Lotas</Link></li>
              <li><Link to="/collections" className="hover:text-white">Signature Collections</Link></li>
              <li><Link to="/catalogue" className="hover:text-white">Product Leaflet (PDF)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#C9A34E] uppercase tracking-wider mb-4">
              Customer Support & Policies
            </h3>
            <ul className="space-y-2 text-xs text-white/75">
              <li><Link to="/account" className="hover:text-white">My Account & Orders</Link></li>
              <li><Link to="/faq" className="hover:text-white">Frequently Asked Questions</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Support</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-white">Privacy Policy (Draft)</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms & Conditions (Draft)</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-white">Shipping Policy (Draft)</Link></li>
              <li><Link to="/return-policy" className="hover:text-white">Return & Refund Policy (Draft)</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-sm font-semibold text-[#C9A34E] uppercase tracking-wider">
              Contact & Demo Info
            </h3>
            <div className="text-xs text-white/75 space-y-1.5">
              <p>{db.website.officeAddressPlaceholder}</p>
              <p>Email: {db.website.contactEmailPlaceholder}</p>
              <p>Phone: {db.website.contactPhonePlaceholder}</p>
            </div>
            <div className="pt-2 border-t border-white/10">
              <p className="text-[11px] text-white/60 mb-2">Simulated Demo Payment Options:</p>
              <div className="flex flex-wrap gap-1.5 text-[11px] text-white/80">
                <span className="px-2 py-0.5 rounded border border-white/20">UPI (Demo)</span>
                <span className="px-2 py-0.5 rounded border border-white/20">Cards (Demo)</span>
                <span className="px-2 py-0.5 rounded border border-white/20">NetBanking (Demo)</span>
                <span className="px-2 py-0.5 rounded border border-white/20">COD (Demo)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 py-4 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-[11px] text-white/60">
            <p>© {new Date().getFullYear()} Maahavira Gold by Saroj Metal. Retail E-Commerce Demonstration Platform.</p>
            <Link to="/demo" className="text-[#C9A34E] hover:underline">
              Open Role Demo Switcher (/demo)
            </Link>
          </div>
        </div>
      </footer>

      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <CartDrawer />
      <SupportWidget />
    </div>
  );
}
