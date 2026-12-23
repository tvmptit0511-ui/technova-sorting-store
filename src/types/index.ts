export type CategoryId =
  | 'all'
  | 'smartphone'
  | 'laptop'
  | 'tablet'
  | 'audio'
  | 'watch'
  | 'accessory';

export interface ProductVariant {
  id: string;
  label: string;
  colorHex?: string;
  priceDelta: number;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: Exclude<CategoryId, 'all'>;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  soldCount: number;
  stock: number;
  releaseDaysAgo: number;
  isEditorPick?: boolean;
  tagline: string;
  description: string;
  specs: Record<string, string>;
  variants: ProductVariant[];
  imageUrl?: string;
  accentColor: string;
  imageBg: string;
  reviews: ProductReview[];
}

export interface FeaturedWeights {
  ratingWeight: number;     // 0 - 100
  salesWeight: number;      // 0 - 100
  discountWeight: number;   // 0 - 100
  freshnessWeight: number;  // 0 - 100
  bayesianM: number;        // Confidence threshold m (e.g. 50)
}

export interface ScoreBreakdown {
  totalScore: number;       // 0 - 100
  bayesianRating: number;   // 0 - 5
  ratingComponent: number;
  salesComponent: number;
  discountComponent: number;
  freshnessComponent: number;
  stockMultiplier: number;
  discountPercent: number;
}

export interface ScoredProduct extends Product {
  featuredScore: number;
  scoreBreakdown: ScoreBreakdown;
}

export type SortCriterion =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'bestseller'
  | 'rating'
  | 'newest'
  | 'discount';

export type SortAlgorithmId =
  | 'merge'
  | 'quick'
  | 'heap'
  | 'topk-heap'
  | 'insertion';

export interface AlgorithmMeta {
  id: SortAlgorithmId;
  name: string;
  shortName: string;
  bestCase: string;
  averageCase: string;
  worstCase: string;
  spaceComplexity: string;
  stable: boolean;
  summary: string;
  useCase: string;
}

export interface SortMetrics {
  algorithm: SortAlgorithmId;
  criterion: SortCriterion;
  itemCount: number;
  outputCount: number;
  comparisons: number;
  swaps: number;
  durationMs: number;
  stable: boolean;
  timeComplexity: string;
  spaceComplexity: string;
}

export interface SortResult<T> {
  items: T[];
  metrics: SortMetrics;
}

export interface VisualStep {
  items: Array<{
    id: string;
    label: string;
    brand: string;
    score: number;
    price: number;
  }>;
  comparing: number[];
  swapped: number[];
  sortedIndices: number[];
  pivotIndex?: number;
  heapBoundary?: number;
  message: string;
  comparisonsSoFar: number;
  swapsSoFar: number;
}

export type DatasetPattern = 'random' | 'nearly-sorted' | 'reversed';

export interface BenchmarkRow {
  algorithm: SortAlgorithmId;
  name: string;
  durationMs: number;
  comparisons: number;
  swaps: number;
  complexity: string;
  stable: boolean;
  skippedReason?: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface Voucher {
  code: string;
  title: string;
  description: string;
  discountType: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  maxDiscount?: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: 'cod' | 'bank' | 'card';
  items: Array<{
    productId: string;
    name: string;
    variantLabel: string;
    unitPrice: number;
    quantity: number;
  }>;
  subtotal: number;
  discount: number;
  voucherCode?: string;
  total: number;
  status: 'processing' | 'shipping' | 'delivered';
}

export type AppPage =
  | 'home'
  | 'catalog'
  | 'lab'
  | 'admin'
  | 'orders'
  | 'wishlist';
