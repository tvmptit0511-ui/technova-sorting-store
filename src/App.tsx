import { useState } from 'react';
import { CheckCircle2, Cpu, Info, AlertTriangle } from 'lucide-react';
import type { AppPage, CategoryId, ScoredProduct } from './types';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { CatalogView } from './components/CatalogView';
import { SortingLabView } from './components/lab/SortingLabView';
import { AdminView } from './components/AdminView';
import { OrdersView, WishlistView } from './components/OrdersAndWishlistViews';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CompareBar } from './components/CompareBar';

function AppShell() {
  const { toasts } = useStore();
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState<boolean>(false);

  const handleOpenDetail = (product: ScoredProduct) => {
    setActiveProductId(product.id);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => {
          setCurrentPage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectProduct={handleOpenDetail}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        {currentPage === 'home' && (
          <HomeView
            onNavigate={setCurrentPage}
            onSelectCategory={setSelectedCategory}
            onOpenDetail={handleOpenDetail}
          />
        )}
        {currentPage === 'catalog' && (
          <CatalogView
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenDetail={handleOpenDetail}
            onOpenLab={() => setCurrentPage('lab')}
          />
        )}
        {currentPage === 'lab' && <SortingLabView />}
        {currentPage === 'admin' && <AdminView />}
        {currentPage === 'orders' && (
          <OrdersView onShop={() => setCurrentPage('catalog')} />
        )}
        {currentPage === 'wishlist' && (
          <WishlistView
            onOpenDetail={handleOpenDetail}
            onShop={() => setCurrentPage('catalog')}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-slate-900 text-sky-400 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-slate-900">TechNova Store</span>
            <span>• Đồ án Cấu trúc Dữ liệu &amp; Giải thuật (IT-301)</span>
          </div>
          <p className="font-mono text-[11px] text-slate-400">
            Bayesian Scoring • Top-K Min-Heap • Merge/Quick/Heap/Insertion Sort • Trie • Binary Search • LRU Cache
          </p>
        </div>
      </footer>

      <ProductDetailModal
        productId={activeProductId}
        onClose={() => setActiveProductId(null)}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onOrderComplete={() => setCurrentPage('orders')}
      />

      <CompareBar />

      {/* Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900 text-white text-xs font-medium shadow-xl border border-slate-700"
          >
            {t.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : t.tone === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-sky-400 shrink-0" />
            )}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
