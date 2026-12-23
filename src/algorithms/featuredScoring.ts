import type {
  FeaturedWeights,
  Product,
  ScoreBreakdown,
  ScoredProduct,
} from '../types';

export const DEFAULT_FEATURED_WEIGHTS: FeaturedWeights = {
  ratingWeight: 38,
  salesWeight: 32,
  discountWeight: 18,
  freshnessWeight: 12,
  bayesianM: 60,
};

/**
 * Tính điểm Bayesian Average Rating để tránh hiện tượng "đánh giá ảo":
 * Một sản phẩm 5.0 sao với 2 lượt đánh giá không thể xếp trên sản phẩm 4.8 sao với 1.500 lượt.
 *
 * Công thức: WR = (v / (v + m)) * R + (m / (v + m)) * C
 * - R: điểm trung bình hiện tại của sản phẩm
 * - v: số lượt đánh giá của sản phẩm
 * - m: ngưỡng tin cậy (bayesianM)
 * - C: điểm đánh giá trung bình toàn cửa hàng
 *
 * Độ phức tạp: O(1) cho mỗi sản phẩm, O(n) để tính C và chấm điểm toàn bộ danh mục.
 */
export function computeBayesianRating(
  rating: number,
  reviewCount: number,
  catalogMeanRating: number,
  confidenceM: number
): number {
  const m = Math.max(1, confidenceM);
  const v = Math.max(0, reviewCount);
  return (v / (v + m)) * rating + (m / (v + m)) * catalogMeanRating;
}

export function computeCatalogStats(products: Product[]): {
  meanRating: number;
  maxSold: number;
} {
  if (products.length === 0) {
    return { meanRating: 4.5, maxSold: 1 };
  }

  let totalWeightedRating = 0;
  let totalReviews = 0;
  let maxSold = 1;

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    totalWeightedRating += p.rating * Math.max(1, p.reviewCount);
    totalReviews += Math.max(1, p.reviewCount);
    if (p.soldCount > maxSold) {
      maxSold = p.soldCount;
    }
  }

  return {
    meanRating: totalReviews > 0 ? totalWeightedRating / totalReviews : 4.5,
    maxSold,
  };
}

export function scoreProduct(
  product: Product,
  weights: FeaturedWeights,
  catalogMeanRating: number,
  maxSold: number
): ScoredProduct {
  const totalWeight =
    weights.ratingWeight +
    weights.salesWeight +
    weights.discountWeight +
    weights.freshnessWeight;

  const normRatingW = totalWeight > 0 ? weights.ratingWeight / totalWeight : 0.25;
  const normSalesW = totalWeight > 0 ? weights.salesWeight / totalWeight : 0.25;
  const normDiscountW = totalWeight > 0 ? weights.discountWeight / totalWeight : 0.25;
  const normFreshnessW = totalWeight > 0 ? weights.freshnessWeight / totalWeight : 0.25;

  // 1. Bayesian Rating (chuẩn hóa về 0..100)
  const bayesianRating = computeBayesianRating(
    product.rating,
    product.reviewCount,
    catalogMeanRating,
    weights.bayesianM
  );
  const ratingScore = Math.min(100, Math.max(0, (bayesianRating / 5) * 100));

  // 2. Sức bán theo thang Logarit (tránh 1 sản phẩm bán đột biến nuốt hết thang điểm)
  const salesScore =
    maxSold > 0
      ? (Math.log10(product.soldCount + 1) / Math.log10(maxSold + 1)) * 100
      : 0;

  // 3. Mức giảm giá (% giảm so với giá niêm yết, cap tại 45% = 100 điểm)
  const discountPercent =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;
  const discountScore = Math.min(100, (discountPercent / 45) * 100);

  // 4. Độ mới sản phẩm (suy giảm hàm mũ theo số ngày ra mắt)
  const freshnessScore = Math.exp(-product.releaseDaysAgo / 180) * 100;

  const ratingComponent = ratingScore * normRatingW;
  const salesComponent = salesScore * normSalesW;
  const discountComponent = discountScore * normDiscountW;
  const freshnessComponent = freshnessScore * normFreshnessW;

  // Hệ số tồn kho: hết hàng bị giảm 45% điểm nổi bật để không chiếm Top trang chủ
  const stockMultiplier = product.stock === 0 ? 0.55 : product.stock <= 5 ? 0.96 : 1;
  const editorBonus = product.isEditorPick ? 2.5 : 0;

  const rawTotal =
    (ratingComponent + salesComponent + discountComponent + freshnessComponent + editorBonus) *
    stockMultiplier;
  const totalScore = Math.round(Math.min(100, rawTotal) * 10) / 10;

  const scoreBreakdown: ScoreBreakdown = {
    totalScore,
    bayesianRating: Math.round(bayesianRating * 100) / 100,
    ratingComponent: Math.round(ratingComponent * 10) / 10,
    salesComponent: Math.round(salesComponent * 10) / 10,
    discountComponent: Math.round(discountComponent * 10) / 10,
    freshnessComponent: Math.round(freshnessComponent * 10) / 10,
    stockMultiplier,
    discountPercent,
  };

  return {
    ...product,
    featuredScore: totalScore,
    scoreBreakdown,
  };
}

/**
 * Chấm điểm toàn bộ danh sách sản phẩm trong O(n).
 */
export function scoreAllProducts(
  products: Product[],
  weights: FeaturedWeights = DEFAULT_FEATURED_WEIGHTS
): ScoredProduct[] {
  const { meanRating, maxSold } = computeCatalogStats(products);
  const scored: ScoredProduct[] = new Array(products.length);
  for (let i = 0; i < products.length; i++) {
    scored[i] = scoreProduct(products[i], weights, meanRating, maxSold);
  }
  return scored;
}
