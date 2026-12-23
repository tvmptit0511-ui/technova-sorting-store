import { useMemo, useState } from 'react';
import {
  Activity,
  Check,
  Filter,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
} from 'lucide-react';
import type { CategoryId, ScoredProduct, SortAlgorithmId, SortCriterion } from '../types';
import { useStore } from '../context/StoreContext';
import { CATEGORY_LIST } from '../data/products';
import { ALGORITHM_CATALOG, mergeSort, sortProducts } from '../algorithms/sorting';
import { filterByPriceRangeBinarySearch } from '../algorithms/binarySearch';
import { formatDurationMs, formatVND } from '../utils/format';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenDetail: (product: ScoredProduct) => void;
  onOpenLab: () => void;
}

const SORT_OPTIONS: Array<{ id: SortCriterion; label: string }> = [
  { id: 'featured', label: 'Sản phẩm Nổi bật (Bayesian Score)' },
  { id: 'bestseller', label: 'Bán chạy nhất' },
  { id: 'rating', label: 'Đánh giá tin cậy (Bayesian)' },
  { id: 'price-asc', label: 'Giá thấp → cao' },
  { id: 'price-desc', label: 'Giá cao → thấp' },
  { id: 'discount', label: 'Giảm giá nhiều nhất' },
  { id: 'newest', label: 'Mới ra mắt' },
];

const PRICE_PRESETS: Array<{ label: string; min: number; max: number }> = [
  { label: 'Tất cả mức giá', min: 0, max: 60_000_000 },
  { label: 'Dưới 5 triệu', min: 0, max: 5_000_000 },
  { label: '5 – 15 triệu', min: 5_000_000, max: 15_000_000 },
  { label: '15 – 30 triệu', min: 15_000_000, max: 30_000_000 },
  { label: 'Trên 30 triệu', min: 30_000_000, max: 60_000_000 },
];

export function CatalogView({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onOpenDetail,
  onOpenLab,
}: CatalogViewProps) {
  const {
    scoredProducts,
    searchTrie,
    activeAlgorithm,
    setActiveAlgorithm,
    weights,
    setWeights,
    resetWeights,
    presentationMode,
  } = useStore();

  const [criterion, setCriterion] = useState<SortCriterion>('featured');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({
    min: 0,
    max: 60_000_000,
  });
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [showWeightDrawer, setShowWeightDrawer] = useState<boolean>(false);
  const [topKCount, setTopKCount] = useState<number>(8);

  const allBrands = useMemo(() => {
    const set = new Set(scoredProducts.map((p) => p.brand));
    return Array.from(set).sort();
  }, [scoredProducts]);

  // Mảng đã sắp xếp theo giá tăng dần để dùng Binary Search lọc khoảng giá O(log n)
  const priceSortedAll = useMemo(
    () => mergeSort(scoredProducts, (a, b) => a.price - b.price, 'price-asc').items,
    [scoredProducts]
  );

  // Pipeline lọc kết hợp Binary Search (giá) + Trie (tìm kiếm) + tiêu chí danh mục/thương hiệu
  const filterOutput = useMemo(() => {
    const isPriceFiltered = priceRange.min > 0 || priceRange.max < 60_000_000;
    const bsResult = isPriceFiltered
      ? filterByPriceRangeBinarySearch(priceSortedAll, priceRange.min, priceRange.max)
      : { items: scoredProducts, probes: 0 };

    let list = bsResult.items;
    let trieSteps = 0;

    if (searchQuery.trim()) {
      const res = searchTrie.search(searchQuery);
      trieSteps = res.steps;
      const idSet = new Set(res.productIds);
      list = list.filter((p) => idSet.has(p.id));
    }

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (selectedBrands.length > 0) {
      const brandSet = new Set(selectedBrands);
      list = list.filter((p) => brandSet.has(p.brand));
    }

    if (minRating > 0) {
      list = list.filter((p) => p.rating >= minRating);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }

    return {
      items: list,
      binarySearchProbes: bsResult.probes,
      isPriceFiltered,
      trieSteps,
    };
  }, [
    priceSortedAll,
    scoredProducts,
    priceRange,
    searchQuery,
    searchTrie,
    selectedCategory,
    selectedBrands,
    minRating,
    inStockOnly,
  ]);

  // Sắp xếp bằng chính thuật toán sinh viên chọn
  const sortedOutput = useMemo(
    () => sortProducts(filterOutput.items, activeAlgorithm, criterion, topKCount),
    [filterOutput.items, activeAlgorithm, criterion, topKCount]
  );

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetAllFilters = () => {
    onSelectCategory('all');
    onSearchChange('');
    setSelectedBrands([]);
    setPriceRange({ min: 0, max: 60_000_000 });
    setMinRating(0);
    setInStockOnly(false);
  };

  const algoMeta = ALGORITHM_CATALOG[activeAlgorithm];

  return (
    <div className="py-6 pb-16 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
            Cửa hàng Công nghệ TechNova
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Hiển thị <strong className="text-slate-900">{sortedOutput.items.length}</strong>
            {activeAlgorithm === 'topk-heap' ? ` (Top ${topKCount})` : ''} /{' '}
            {filterOutput.items.length} sản phẩm phù hợp
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowWeightDrawer((v) => !v)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              showWeightDrawer
                ? 'bg-sky-600 text-white border-sky-600'
                : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Trọng số Điểm Nổi bật</span>
          </button>
          <button
            type="button"
            onClick={onOpenLab}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span>Mở Phòng Lab Phân tích sâu</span>
          </button>
        </div>
      </div>

      {/* Inline Featured Weights Quick Tweak Panel */}
      {showWeightDrawer && (
        <div className="bg-white rounded-2xl border border-sky-200 shadow-sm p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-base text-slate-900">
                Tùy chỉnh công thức chấm điểm Sản phẩm Nổi bật (cập nhật trực tiếp)
              </h2>
              <p className="text-xs text-slate-500">
                Kéo thanh trượt để xem thứ hạng sản phẩm bên dưới thay đổi ngay lập tức theo thuật
                toán {algoMeta.shortName}.
              </p>
            </div>
            <button
              type="button"
              onClick={resetWeights}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Mặc định</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { key: 'ratingWeight' as const, label: 'Đánh giá Bayesian', max: 100 },
              { key: 'salesWeight' as const, label: 'Lượt bán (Log)', max: 100 },
              { key: 'discountWeight' as const, label: '% Giảm giá', max: 100 },
              { key: 'freshnessWeight' as const, label: 'Độ mới ra mắt', max: 100 },
              { key: 'bayesianM' as const, label: 'Ngưỡng tin cậy m', max: 300 },
            ].map((slider) => (
              <div key={slider.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={`w-${slider.key}`} className="font-medium text-slate-700">
                    {slider.label}
                  </label>
                  <span className="font-mono font-bold text-sky-700">{weights[slider.key]}</span>
                </div>
                <input
                  id={`w-${slider.key}`}
                  type="range"
                  min={slider.key === 'bayesianM' ? 1 : 0}
                  max={slider.max}
                  value={weights[slider.key]}
                  onChange={(e) =>
                    setWeights({ ...weights, [slider.key]: Number(e.target.value) })
                  }
                  className="w-full accent-sky-600"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Filter Sidebar */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 space-y-6 lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
              <Filter className="w-4 h-4 text-sky-600" />
              <span>Bộ lọc thông minh</span>
            </h2>
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs font-medium text-sky-700 hover:underline"
            >
              Xóa lọc
            </button>
          </div>

          {/* Categories */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Danh mục
            </p>
            <div className="space-y-1">
              {CATEGORY_LIST.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-sky-50 text-sky-800 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span>{cat.label}</span>
                  {selectedCategory === cat.id && <Check className="w-3.5 h-3.5 text-sky-600" />}
                </button>
              ))}
            </div>
          </div>

          {/* Price Presets — Binary Search */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Khoảng giá
              </p>
              {presentationMode && (
                <span className="font-mono text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                  Binary Search
                </span>
              )}
            </div>
            <div className="space-y-1">
              {PRICE_PRESETS.map((preset) => {
                const active =
                  priceRange.min === preset.min && priceRange.max === preset.max;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setPriceRange({ min: preset.min, max: preset.max })}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                      active
                        ? 'bg-slate-900 text-white font-semibold'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brands */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Thương hiệu
            </p>
            <div className="flex flex-wrap gap-1.5">
              {allBrands.map((brand) => {
                const active = selectedBrands.includes(brand);
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => toggleBrand(brand)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Minimum Rating & Stock */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Đánh giá tối thiểu</span>
              <div className="flex items-center gap-1">
                {[0, 4.5, 4.8].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setMinRating(r)}
                    className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs font-semibold border ${
                      minRating === r
                        ? 'bg-amber-50 border-amber-300 text-amber-800'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {r === 0 ? (
                      'Tất cả'
                    ) : (
                      <>
                        {r}
                        <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                      </>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              <span>Chỉ hiển thị sản phẩm còn hàng</span>
            </label>
          </div>
        </aside>

        {/* Right Product Grid & Live Algorithm Toolbar */}
        <div className="lg:col-span-9 space-y-4">
          {/* Sorting & Algorithm Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <label
                  htmlFor="sort-criterion"
                  className="text-xs font-semibold text-slate-500 shrink-0"
                >
                  Tiêu chí:
                </label>
                <select
                  id="sort-criterion"
                  value={criterion}
                  onChange={(e) => setCriterion(e.target.value as SortCriterion)}
                  className="h-9 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-semibold text-slate-500 mr-1">Thuật toán:</span>
                {(['merge', 'quick', 'heap', 'topk-heap', 'insertion'] as SortAlgorithmId[]).map(
                  (id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveAlgorithm(id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        activeAlgorithm === id
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {ALGORITHM_CATALOG[id].shortName}
                    </button>
                  )
                )}
              </div>
            </div>

            {activeAlgorithm === 'topk-heap' && (
              <div className="flex items-center gap-3 text-xs text-slate-600 pt-1">
                <span>Chọn số lượng Top K:</span>
                {[4, 6, 8, 12].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTopKCount(k)}
                    className={`px-2.5 py-1 rounded-md font-mono font-semibold ${
                      topKCount === k
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    K = {k}
                  </button>
                ))}
              </div>
            )}

            {/* Live Metrics Bar in Presentation Mode */}
            {presentationMode && (
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-sky-800">
                  <Activity className="w-3.5 h-3.5 text-sky-600" />
                  {algoMeta.name}
                </span>
                <span className="font-mono text-slate-600">
                  Big-O: <strong className="text-slate-900">{sortedOutput.metrics.timeComplexity}</strong>
                </span>
                <span className="font-mono text-slate-600">
                  So sánh:{' '}
                  <strong className="text-slate-900">
                    {sortedOutput.metrics.comparisons.toLocaleString('vi-VN')}
                  </strong>
                </span>
                <span className="font-mono text-slate-600">
                  Hoán đổi/Ghi:{' '}
                  <strong className="text-slate-900">
                    {sortedOutput.metrics.swaps.toLocaleString('vi-VN')}
                  </strong>
                </span>
                <span className="font-mono text-slate-600">
                  Thời gian:{' '}
                  <strong className="text-emerald-700">
                    {formatDurationMs(sortedOutput.metrics.durationMs)}
                  </strong>
                </span>
                <span
                  className={`font-mono px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                    sortedOutput.metrics.stable
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {sortedOutput.metrics.stable ? 'Stable (Ổn định)' : 'Unstable'}
                </span>
                {filterOutput.isPriceFiltered && (
                  <span className="font-mono text-[11px] text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200">
                    Binary Search giá ({formatVND(priceRange.min)}–{formatVND(priceRange.max)}):{' '}
                    {filterOutput.binarySearchProbes} bước
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Product Grid or Empty State */}
          {sortedOutput.items.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <p className="font-display font-bold text-lg text-slate-900">
                Không tìm thấy sản phẩm nào khớp bộ lọc
              </p>
              <p className="text-sm text-slate-500">
                Hãy thử mở rộng khoảng giá hoặc xóa bớt tiêu chí thương hiệu.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-4 py-2 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700"
              >
                Đặt lại tất cả bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {sortedOutput.items.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  rank={criterion === 'featured' ? idx + 1 : undefined}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
