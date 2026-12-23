import type {
  BenchmarkRow,
  DatasetPattern,
  FeaturedWeights,
  Product,
  ScoredProduct,
  SortAlgorithmId,
} from '../types';
import { DEFAULT_FEATURED_WEIGHTS, scoreAllProducts } from './featuredScoring';
import { ALGORITHM_CATALOG, sortProducts } from './sorting';

/**
 * Bộ sinh dữ liệu giả lập có seed cố định để kết quả Benchmark công bằng và tái lập được.
 */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const BRANDS = ['Apple', 'Samsung', 'Sony', 'ASUS', 'Xiaomi', 'Lenovo', 'LG', 'Bose'];
const CATEGORIES: Product['category'][] = [
  'smartphone',
  'laptop',
  'tablet',
  'audio',
  'watch',
  'accessory',
];

export function generateBenchmarkDataset(
  size: number,
  pattern: DatasetPattern,
  weights: FeaturedWeights = DEFAULT_FEATURED_WEIGHTS
): ScoredProduct[] {
  const rand = createRng(20260301 + size);
  const raw: Product[] = new Array(size);

  for (let i = 0; i < size; i++) {
    const basePrice = Math.round((1500000 + rand() * 48000000) / 100000) * 100000;
    const discountPct = Math.floor(rand() * 36);
    const originalPrice = Math.round((basePrice / (1 - discountPct / 100)) / 100000) * 100000;
    raw[i] = {
      id: `bench-${i}`,
      sku: `SKU-${10000 + i}`,
      name: `Sản phẩm công nghệ #${i + 1}`,
      brand: BRANDS[i % BRANDS.length],
      category: CATEGORIES[i % CATEGORIES.length],
      price: basePrice,
      originalPrice,
      rating: Math.round((3.6 + rand() * 1.4) * 10) / 10,
      reviewCount: Math.floor(Math.pow(rand(), 2) * 2400),
      soldCount: Math.floor(Math.pow(rand(), 1.8) * 9000),
      stock: rand() < 0.06 ? 0 : Math.floor(5 + rand() * 120),
      releaseDaysAgo: Math.floor(rand() * 450),
      tagline: 'Benchmark synthetic SKU',
      description: '',
      specs: {},
      variants: [],
      accentColor: '#0284c7',
      imageBg: '#f1f5f9',
      reviews: [],
    };
  }

  const scored = scoreAllProducts(raw, weights);

  if (pattern === 'random') {
    return scored;
  }

  // Dùng mergeSort của chính mình để tạo mẫu đã sắp xếp / đảo ngược
  const sorted = sortProducts(scored, 'merge', 'featured').items;

  if (pattern === 'reversed') {
    const rev = new Array<ScoredProduct>(sorted.length);
    for (let i = 0; i < sorted.length; i++) {
      rev[i] = sorted[sorted.length - 1 - i];
    }
    return rev;
  }

  // nearly-sorted: hoán đổi nhẹ ~3% cặp phần tử lân cận
  const nearly = sorted.slice();
  const swaps = Math.max(2, Math.floor(size * 0.03));
  for (let s = 0; s < swaps; s++) {
    const idx = Math.floor(rand() * (size - 1));
    const tmp = nearly[idx];
    nearly[idx] = nearly[idx + 1];
    nearly[idx + 1] = tmp;
  }
  return nearly;
}

export function runSortingBenchmark(
  size: number,
  pattern: DatasetPattern,
  topK = 8,
  weights: FeaturedWeights = DEFAULT_FEATURED_WEIGHTS
): BenchmarkRow[] {
  const dataset = generateBenchmarkDataset(size, pattern, weights);
  const algos: SortAlgorithmId[] = ['topk-heap', 'quick', 'merge', 'heap', 'insertion'];

  return algos.map((algo) => {
    const meta = ALGORITHM_CATALOG[algo];
    // Bảo vệ trình duyệt không bị treo khi chạy O(n²) với > 4.000 phần tử đảo ngược/ngẫu nhiên
    if (algo === 'insertion' && size > 4000 && pattern !== 'nearly-sorted') {
      return {
        algorithm: algo,
        name: meta.name,
        durationMs: -1,
        comparisons: Math.round((size * (size - 1)) / (pattern === 'reversed' ? 2 : 4)),
        swaps: Math.round((size * (size - 1)) / (pattern === 'reversed' ? 2 : 4)),
        complexity: meta.averageCase,
        stable: meta.stable,
        skippedReason: `Bỏ qua chạy thật ở N=${size.toLocaleString('vi-VN')} để tránh đơ trình duyệt (ước lượng O(n²))`,
      };
    }

    const res = sortProducts(dataset, algo, 'featured', topK);
    return {
      algorithm: algo,
      name: meta.name,
      durationMs: Math.round(res.metrics.durationMs * 1000) / 1000,
      comparisons: res.metrics.comparisons,
      swaps: res.metrics.swaps,
      complexity: algo === 'topk-heap' ? `O(n log ${topK})` : meta.averageCase,
      stable: meta.stable,
    };
  });
}
