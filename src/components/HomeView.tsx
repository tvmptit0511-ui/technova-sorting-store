import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Cpu,
  FlaskConical,
  Headphones,
  Laptop,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  Truck,
  Watch,
  Zap,
} from 'lucide-react';
import type { AppPage, CategoryId, ScoredProduct } from '../types';
import { useStore } from '../context/StoreContext';
import { sortProducts } from '../algorithms/sorting';
import { formatDurationMs } from '../utils/format';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  onNavigate: (page: AppPage) => void;
  onSelectCategory: (cat: CategoryId) => void;
  onOpenDetail: (product: ScoredProduct) => void;
}

const CATEGORY_CARDS: Array<{
  id: Exclude<CategoryId, 'all'>;
  name: string;
  desc: string;
  icon: typeof Smartphone;
}> = [
  { id: 'smartphone', name: 'Điện thoại', desc: 'iPhone 16, S25 Ultra, Xiaomi', icon: Smartphone },
  { id: 'laptop', name: 'Laptop', desc: 'MacBook M4, ROG, ThinkPad', icon: Laptop },
  { id: 'tablet', name: 'Máy tính bảng', desc: 'iPad Air M3, Tab S10+', icon: Tablet },
  { id: 'audio', name: 'Âm thanh', desc: 'Sony XM5, AirPods, Bose', icon: Headphones },
  { id: 'watch', name: 'Smartwatch', desc: 'Apple Watch, Garmin', icon: Watch },
  { id: 'accessory', name: 'Phụ kiện Pro', desc: 'MX Master, Keychron, Anker', icon: Cpu },
];

export function HomeView({ onNavigate, onSelectCategory, onOpenDetail }: HomeViewProps) {
  const { scoredProducts, recentlyViewedIds, presentationMode } = useStore();
  const [featuredEngine, setFeaturedEngine] = useState<'topk-heap' | 'merge'>('topk-heap');

  const topFeaturedResult = useMemo(
    () => sortProducts(scoredProducts, featuredEngine, 'featured', 8),
    [scoredProducts, featuredEngine]
  );

  const comparisonBaseline = useMemo(
    () => sortProducts(scoredProducts, 'merge', 'featured', 8),
    [scoredProducts]
  );

  const top8 = topFeaturedResult.items.slice(0, 8);

  const recentlyViewedProducts = useMemo(() => {
    const map = new Map(scoredProducts.map((p) => [p.id, p]));
    return recentlyViewedIds
      .map((id) => map.get(id))
      .filter((p): p is ScoredProduct => Boolean(p));
  }, [recentlyViewedIds, scoredProducts]);

  return (
    <div className="space-y-12 pb-16">
      {/* Clean Modern Tech Retail Hero */}
      <section className="relative overflow-hidden bg-slate-900 text-white rounded-3xl mt-6 border border-slate-800 shadow-lg">
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 80% 20%, #0284c7 0%, transparent 48%), radial-gradient(circle at 15% 85%, #ea580c 0%, transparent 40%)',
          }}
        />
        <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-12 lg:px-14 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-sky-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hệ thống Xếp hạng Sản phẩm Nổi bật • Bayesian + Top-K Min-Heap</span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] tracking-tight">
              Công nghệ chính hãng,{' '}
              <span className="text-sky-400">xếp hạng minh bạch</span> bằng giải thuật thực tế.
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Khám phá hệ sinh thái thiết bị công nghệ cao cấp tại TechNova. Mọi vị trí trên bảng
              xếp hạng Sản phẩm Nổi bật đều được tính toán trực tiếp bằng{' '}
              <strong className="text-white">Bayesian Average Rating</strong> kết hợp{' '}
              <strong className="text-white">Top-K Min-Heap</strong>,{' '}
              <strong className="text-white">Merge Sort</strong> &amp;{' '}
              <strong className="text-white">Quick Sort</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-semibold text-sm shadow-sm transition-colors"
              >
                <span>Khám phá cửa hàng</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lab')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-colors"
              >
                <FlaskConical className="w-4 h-4 text-sky-300" />
                <span>Mở Phòng Lab Sắp xếp</span>
              </button>
            </div>
          </div>

          {/* Live Telemetry Card on Hero */}
          <div className="lg:col-span-5">
            <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700/80 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                  Live Ranking Engine
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Đang chạy thật
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-700/70">
                  <p className="text-[11px] text-slate-400">Thuật toán Top 8</p>
                  <p className="font-mono font-bold text-sm text-white mt-0.5">Top-K Min-Heap</p>
                  <p className="font-mono text-[11px] text-emerald-400 mt-0.5">O(n log k)</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-700/70">
                  <p className="text-[11px] text-slate-400">Số phép so sánh</p>
                  <p className="font-mono font-bold text-sm text-white mt-0.5">
                    {topFeaturedResult.metrics.comparisons} phép
                  </p>
                  <p className="font-mono text-[11px] text-sky-300 mt-0.5">
                    {formatDurationMs(topFeaturedResult.metrics.durationMs)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-300">
                  Top 3 dẫn đầu bảng điểm nổi bật hiện tại:
                </p>
                {top8.slice(0, 3).map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenDetail(item)}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-700/60 transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                          index === 0
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-700 text-slate-200'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span className="text-xs font-medium text-slate-100 truncate">
                        {item.name}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-sky-300 shrink-0">
                      {item.featuredScore}đ
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Store Trust Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-sm text-slate-900">Giao siêu tốc 2 giờ</h2>
            <p className="text-xs text-slate-500">Miễn phí vận chuyển đơn từ 2 triệu đồng</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-sm text-slate-900">Bảo hành chính hãng</h2>
            <p className="text-xs text-slate-500">1 đổi 1 trong 30 ngày nếu lỗi nhà sản xuất</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-sm text-slate-900">
              Xếp hạng chống đánh giá ảo
            </h2>
            <p className="text-xs text-slate-500">
              Áp dụng Bayesian Average lọc sản phẩm ít lượt mua
            </p>
          </div>
        </div>
      </section>

      {/* Category Quick Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-extrabold text-xl text-slate-900">
            Danh mục sản phẩm
          </h2>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('all');
              onNavigate('catalog');
            }}
            className="text-sm font-semibold text-sky-700 hover:text-sky-800 inline-flex items-center gap-1"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            const count = scoredProducts.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onSelectCategory(cat.id);
                  onNavigate('catalog');
                }}
                className="group bg-white hover:bg-sky-50/50 rounded-2xl border border-slate-200 hover:border-sky-300 p-4 text-left transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-sky-600 text-slate-700 group-hover:text-white flex items-center justify-center mb-3 transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <p className="font-display font-bold text-sm text-slate-900">{cat.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{cat.desc}</p>
                <p className="text-[11px] font-semibold text-sky-700 mt-2">{count} sản phẩm</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* TOP 8 FEATURED PRODUCTS — CORE SHOWCASE */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Trọng tâm thuyết trình • Top-K Selection</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl text-slate-900">
              Top 8 Sản phẩm Nổi bật Nhất
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Tự động chọn ra 8 sản phẩm điểm cao nhất từ {scoredProducts.length} SKU dựa trên độ tin
              cậy Bayesian, sức bán, ưu đãi và tồn kho.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setFeaturedEngine('topk-heap')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  featuredEngine === 'topk-heap'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Top-K Min-Heap O(n log k)
              </button>
              <button
                type="button"
                onClick={() => setFeaturedEngine('merge')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  featuredEngine === 'merge'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Merge Sort O(n log n)
              </button>
            </div>
          </div>
        </div>

        {presentationMode && (
          <div className="bg-sky-50/70 border border-sky-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-slate-700">
              <span>
                Đang chạy:{' '}
                <strong className="font-mono text-sky-900">
                  {featuredEngine === 'topk-heap' ? 'Top-K Min-Heap (k=8)' : 'Full Merge Sort'}
                </strong>
              </span>
              <span>
                So sánh:{' '}
                <strong className="font-mono text-slate-900">
                  {topFeaturedResult.metrics.comparisons} phép
                </strong>{' '}
                {featuredEngine === 'topk-heap' && (
                  <span className="text-emerald-700 font-semibold">
                    (so với {comparisonBaseline.metrics.comparisons} phép khi sort toàn bộ)
                  </span>
                )}
              </span>
              <span>
                Thời gian:{' '}
                <strong className="font-mono text-slate-900">
                  {formatDurationMs(topFeaturedResult.metrics.durationMs)}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="font-semibold text-sky-700 hover:text-sky-900 inline-flex items-center gap-1"
            >
              <span>Thử Benchmark 10.000 SP &amp; chỉnh trọng số</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {top8.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              rank={index + 1}
              onOpenDetail={onOpenDetail}
            />
          ))}
        </div>
      </section>

      {/* Recently Viewed — LRU Cache Showcase */}
      {recentlyViewedProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-600" />
              <h2 className="font-display font-extrabold text-xl text-slate-900">
                Sản phẩm bạn vừa xem
              </h2>
            </div>
            {presentationMode && (
              <span className="font-mono text-xs text-slate-600 bg-white border border-slate-200 px-3 py-1 rounded-full">
                LRU Cache (HashMap + Doubly Linked List) • O(1) • Max 6
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentlyViewedProducts.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} onOpenDetail={onOpenDetail} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
