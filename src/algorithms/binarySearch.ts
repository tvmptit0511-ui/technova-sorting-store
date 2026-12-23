import type { ScoredProduct } from '../types';

/**
 * BINARY SEARCH (Tìm kiếm nhị phân Lower Bound & Upper Bound)
 * Lọc sản phẩm trong khoảng giá [minPrice, maxPrice] trên mảng đã sắp xếp theo giá tăng dần.
 * Độ phức tạp: O(log n) để tìm biên trái & biên phải thay vì duyệt tuyến tính O(n).
 */
export function filterByPriceRangeBinarySearch(
  priceSortedProducts: readonly ScoredProduct[],
  minPrice: number,
  maxPrice: number
): {
  items: ScoredProduct[];
  probes: number;
  leftIndex: number;
  rightIndex: number;
} {
  const n = priceSortedProducts.length;
  if (n === 0 || minPrice > maxPrice) {
    return { items: [], probes: 0, leftIndex: 0, rightIndex: -1 };
  }

  let probes = 0;

  // Lower bound: vị trí đầu tiên có price >= minPrice
  let lo = 0;
  let hi = n;
  while (lo < hi) {
    probes++;
    const mid = lo + ((hi - lo) >> 1);
    if (priceSortedProducts[mid].price < minPrice) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  const leftIndex = lo;

  // Upper bound: vị trí cuối cùng có price <= maxPrice
  lo = leftIndex;
  hi = n;
  while (lo < hi) {
    probes++;
    const mid = lo + ((hi - lo) >> 1);
    if (priceSortedProducts[mid].price <= maxPrice) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  const rightIndex = lo - 1;

  if (leftIndex > rightIndex) {
    return { items: [], probes, leftIndex, rightIndex };
  }

  return {
    items: priceSortedProducts.slice(leftIndex, rightIndex + 1),
    probes,
    leftIndex,
    rightIndex,
  };
}
