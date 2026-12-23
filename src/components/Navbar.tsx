import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cpu,
  FlaskConical,
  Heart,
  Menu,
  PackageCheck,
  Presentation,
  Search,
  Settings2,
  ShoppingBag,
  Store,
  X,
} from 'lucide-react';
import type { AppPage, ScoredProduct } from '../types';
import { useStore } from '../context/StoreContext';
import { formatVND } from '../utils/format';
import { ProductArtwork } from './ProductArtwork';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProduct: (product: ScoredProduct) => void;
  onOpenCart: () => void;
}

export function Navbar({
  currentPage,
  onNavigate,
  searchQuery,
  onSearchChange,
  onSelectProduct,
  onOpenCart,
}: NavbarProps) {
  const {
    scoredProducts,
    searchTrie,
    cartCount,
    wishlistIds,
    orders,
    presentationMode,
    setPresentationMode,
  } = useStore();

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const trieSearchResult = useMemo(() => {
    if (!searchQuery.trim()) return { matches: [] as ScoredProduct[], steps: 0 };
    const { productIds, steps } = searchTrie.search(searchQuery);
    const idSet = new Set(productIds);
    const matches = scoredProducts
      .filter((p) => idSet.has(p.id))
      .slice(0, 6);
    return { matches, steps };
  }, [searchQuery, searchTrie, scoredProducts]);

  const navItems: Array<{ id: AppPage; label: string; icon: typeof Store; badge?: number }> = [
    { id: 'home', label: 'Trang chủ', icon: Store },
    { id: 'catalog', label: 'Cửa hàng', icon: Cpu },
    { id: 'lab', label: 'Lab Sắp xếp', icon: FlaskConical },
    { id: 'admin', label: 'Quản trị', icon: Settings2 },
    { id: 'orders', label: 'Đơn hàng', icon: PackageCheck, badge: orders.length || undefined },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 shrink-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-lg"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm">
              <Cpu className="w-5 h-5 text-sky-400" />
            </div>
            <div className="leading-tight">
              <span className="font-display font-extrabold text-lg tracking-tight text-slate-900 block">
                Tech<span className="text-sky-600">Nova</span>
              </span>
              <span className="text-[11px] font-medium text-slate-500 hidden sm:block">
                Smart Retail &amp; DSA
              </span>
            </div>
          </button>

          {/* Trie Autocomplete Search Bar */}
          <div ref={searchBoxRef} className="relative flex-1 min-w-[200px] max-w-sm hidden md:block">
            <label htmlFor="global-search" className="sr-only">
              Tìm kiếm sản phẩm bằng Trie
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="global-search"
                type="text"
                role="searchbox"
                value={searchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setIsSearchFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    setIsSearchFocused(false);
                    onNavigate('catalog');
                  }
                }}
                placeholder="Tìm iPhone, MacBook, Sony..."
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-slate-100 border border-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Xóa từ khóa tìm kiếm"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {isSearchFocused && searchQuery.trim() && (
              <div className="absolute left-0 mt-2 w-[380px] sm:w-[420px] max-w-[90vw] bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50">
                <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500 whitespace-nowrap">
                  <span>
                    Kết quả gợi ý ({trieSearchResult.matches.length})
                  </span>
                  {presentationMode && (
                    <span className="font-mono text-[11px] text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200 shrink-0">
                      Trie O(L) • {trieSearchResult.steps} bước
                    </span>
                  )}
                </div>

                {trieSearchResult.matches.length === 0 ? (
                  <div className="p-5 text-center text-sm text-slate-500">
                    Không tìm thấy sản phẩm khớp &ldquo;{searchQuery}&rdquo;
                  </div>
                ) : (
                  <ul role="listbox" className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {trieSearchResult.matches.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectProduct(item);
                            setIsSearchFocused(false);
                          }}
                          className="w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-slate-50 text-left transition-colors"
                        >
                          <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-slate-100">
                            <ProductArtwork product={item} size="sm" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {item.brand} • Điểm nổi bật {item.featuredScore}
                            </p>
                          </div>
                          <span className="text-sm font-semibold text-sky-700 shrink-0">
                            {formatVND(item.price)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Desktop Navigation */}
          <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-1 shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              const isLab = item.id === 'lab';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? isLab
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'bg-slate-900 text-white'
                      : isLab
                        ? 'text-sky-700 bg-sky-50 hover:bg-sky-100'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="ml-0.5 text-[11px] font-semibold px-1.5 py-0.2 rounded-full bg-sky-600 text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPresentationMode(!presentationMode)}
              title="Bật/tắt thông số thuật toán trực tiếp khi thuyết trình"
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap transition-all ${
                presentationMode
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Presentation className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden 2xl:inline">
                {presentationMode ? 'Thuyết trình: BẬT' : 'Thuyết trình: TẮT'}
              </span>
            </button>

            <button
              type="button"
              aria-label="Danh sách yêu thích"
              onClick={() => onNavigate('wishlist')}
              className={`relative p-2.5 rounded-xl border transition-colors ${
                currentPage === 'wishlist'
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Heart className="w-4 h-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label="Mở giỏ hàng"
              onClick={onOpenCart}
              className="relative flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-sm font-semibold hidden sm:inline">Giỏ hàng</span>
              {cartCount > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label="Mở menu di động"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-3">
          <div className="relative md:hidden">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setMobileMenuOpen(false);
                  onNavigate('catalog');
                }
              }}
              placeholder="Tìm sản phẩm..."
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
