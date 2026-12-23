import type {
  AlgorithmMeta,
  ScoredProduct,
  SortAlgorithmId,
  SortCriterion,
  SortResult,
  VisualStep,
} from '../types';

export type Comparator<T> = (a: T, b: T) => number;

export const ALGORITHM_CATALOG: Record<SortAlgorithmId, AlgorithmMeta> = {
  merge: {
    id: 'merge',
    name: 'Merge Sort (Sắp xếp Trộn)',
    shortName: 'Merge Sort',
    bestCase: 'O(n log n)',
    averageCase: 'O(n log n)',
    worstCase: 'O(n log n)',
    spaceComplexity: 'O(n)',
    stable: true,
    summary: 'Chia để trị, luôn đảm bảo O(n log n) và giữ nguyên thứ tự tương đối của các sản phẩm bằng điểm.',
    useCase: 'Sắp xếp danh sách chính đa tiêu chí (khi cần tính ổn định tuyệt đối).',
  },
  quick: {
    id: 'quick',
    name: 'Quick Sort (Median-of-3)',
    shortName: 'Quick Sort',
    bestCase: 'O(n log n)',
    averageCase: 'O(n log n)',
    worstCase: 'O(n²)',
    spaceComplexity: 'O(log n)',
    stable: false,
    summary: 'Chọn chốt trung vị 3 điểm kết hợp phân hoạch 3 chiều (Dutch National Flag) để xử lý tốt dữ liệu trùng giá/điểm.',
    useCase: 'Tốc độ thực tế rất nhanh trên bộ nhớ đệm CPU với chi phí bộ nhớ thấp.',
  },
  heap: {
    id: 'heap',
    name: 'Heap Sort (Sắp xếp Vun đống)',
    shortName: 'Heap Sort',
    bestCase: 'O(n log n)',
    averageCase: 'O(n log n)',
    worstCase: 'O(n log n)',
    spaceComplexity: 'O(1)',
    stable: false,
    summary: 'Xây dựng cấu trúc đống (Binary Heap) tại chỗ, đảm bảo O(n log n) trong mọi trường hợp với bộ nhớ phụ O(1).',
    useCase: 'Môi trường giới hạn bộ nhớ cần đảm bảo không bao giờ rơi vào O(n²).',
  },
  'topk-heap': {
    id: 'topk-heap',
    name: 'Top-K Min-Heap',
    shortName: 'Top-K Heap',
    bestCase: 'O(n log k)',
    averageCase: 'O(n log k)',
    worstCase: 'O(n log k)',
    spaceComplexity: 'O(k)',
    stable: false,
    summary: 'Chỉ duy trì 1 Min-Heap kích thước K (vd: Top 8 nổi bật) thay vì sắp xếp toàn bộ N sản phẩm.',
    useCase: 'Tối ưu vượt trội cho block "Top 8 Sản phẩm Nổi bật" trên Trang chủ khi kho có hàng nghìn SKU.',
  },
  insertion: {
    id: 'insertion',
    name: 'Insertion Sort (Sắp xếp Chèn)',
    shortName: 'Insertion Sort',
    bestCase: 'O(n)',
    averageCase: 'O(n²)',
    worstCase: 'O(n²)',
    spaceComplexity: 'O(1)',
    stable: true,
    summary: 'Thuật toán đối chứng cơ bản: rất nhanh O(n) khi dữ liệu gần như đã sắp xếp, nhưng chậm rõ rệt O(n²) ở dữ liệu lớn.',
    useCase: 'Đối chiếu benchmark với nhóm O(n log n) và minh họa ưu thế trên mảng gần như có thứ tự.',
  },
};

export function buildProductComparator(criterion: SortCriterion): Comparator<ScoredProduct> {
  return (a: ScoredProduct, b: ScoredProduct): number => {
    switch (criterion) {
      case 'featured': {
        if (b.featuredScore !== a.featuredScore) return b.featuredScore - a.featuredScore;
        if (b.soldCount !== a.soldCount) return b.soldCount - a.soldCount;
        return a.price - b.price;
      }
      case 'price-asc': {
        if (a.price !== b.price) return a.price - b.price;
        return b.featuredScore - a.featuredScore;
      }
      case 'price-desc': {
        if (b.price !== a.price) return b.price - a.price;
        return b.featuredScore - a.featuredScore;
      }
      case 'bestseller': {
        if (b.soldCount !== a.soldCount) return b.soldCount - a.soldCount;
        return b.featuredScore - a.featuredScore;
      }
      case 'rating': {
        if (b.scoreBreakdown.bayesianRating !== a.scoreBreakdown.bayesianRating) {
          return b.scoreBreakdown.bayesianRating - a.scoreBreakdown.bayesianRating;
        }
        return b.reviewCount - a.reviewCount;
      }
      case 'newest': {
        if (a.releaseDaysAgo !== b.releaseDaysAgo) return a.releaseDaysAgo - b.releaseDaysAgo;
        return b.featuredScore - a.featuredScore;
      }
      case 'discount': {
        if (b.scoreBreakdown.discountPercent !== a.scoreBreakdown.discountPercent) {
          return b.scoreBreakdown.discountPercent - a.scoreBreakdown.discountPercent;
        }
        return b.featuredScore - a.featuredScore;
      }
    }
  };
}

/**
 * 1. MERGE SORT — O(n log n) thời gian, O(n) bộ nhớ, STABLE (Ổn định)
 * Không dùng Array.prototype.sort.
 */
export function mergeSort<T>(
  input: readonly T[],
  compare: Comparator<T>,
  criterion: SortCriterion = 'featured'
): SortResult<T> {
  const start = performance.now();
  const arr = input.slice();
  const aux = new Array<T>(arr.length);
  let comparisons = 0;
  let swaps = 0;

  function merge(left: number, mid: number, right: number): void {
    for (let k = left; k <= right; k++) {
      aux[k] = arr[k];
    }
    let i = left;
    let j = mid + 1;
    let k = left;

    while (i <= mid && j <= right) {
      comparisons++;
      // Dấu <= giữ tính ỔN ĐỊNH (Stable): nếu bằng nhau, phần tử bên trái luôn được chọn trước
      if (compare(aux[i], aux[j]) <= 0) {
        arr[k++] = aux[i++];
      } else {
        arr[k++] = aux[j++];
        swaps++;
      }
    }
    while (i <= mid) {
      arr[k++] = aux[i++];
    }
    while (j <= right) {
      arr[k++] = aux[j++];
    }
  }

  function sortRange(left: number, right: number): void {
    if (left >= right) return;
    const mid = left + ((right - left) >> 1);
    sortRange(left, mid);
    sortRange(mid + 1, right);
    merge(left, mid, right);
  }

  if (arr.length > 1) {
    sortRange(0, arr.length - 1);
  }

  const durationMs = performance.now() - start;
  const meta = ALGORITHM_CATALOG.merge;
  return {
    items: arr,
    metrics: {
      algorithm: 'merge',
      criterion,
      itemCount: input.length,
      outputCount: arr.length,
      comparisons,
      swaps,
      durationMs,
      stable: meta.stable,
      timeComplexity: meta.averageCase,
      spaceComplexity: meta.spaceComplexity,
    },
  };
}

/**
 * 2. QUICK SORT — Median-of-Three + 3-Way Partition (Dutch National Flag)
 * Trung bình O(n log n), xử lý cực tốt khi nhiều sản phẩm có điểm/giá giống nhau.
 * UNSTABLE (Không ổn định).
 */
export function quickSort<T>(
  input: readonly T[],
  compare: Comparator<T>,
  criterion: SortCriterion = 'featured'
): SortResult<T> {
  const start = performance.now();
  const arr = input.slice();
  let comparisons = 0;
  let swaps = 0;

  function swap(i: number, j: number): void {
    if (i === j) return;
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
    swaps++;
  }

  function medianOfThree(lo: number, hi: number): number {
    const mid = lo + ((hi - lo) >> 1);
    comparisons++;
    if (compare(arr[mid], arr[lo]) < 0) swap(lo, mid);
    comparisons++;
    if (compare(arr[hi], arr[lo]) < 0) swap(lo, hi);
    comparisons++;
    if (compare(arr[hi], arr[mid]) < 0) swap(mid, hi);
    return mid;
  }

  function sort3Way(lo: number, hi: number): void {
    if (lo >= hi) return;
    const pivotIdx = medianOfThree(lo, hi);
    swap(lo, pivotIdx);
    const pivot = arr[lo];

    let lt = lo;
    let gt = hi;
    let i = lo + 1;

    while (i <= gt) {
      comparisons++;
      const cmp = compare(arr[i], pivot);
      if (cmp < 0) {
        swap(lt, i);
        lt++;
        i++;
      } else if (cmp > 0) {
        swap(i, gt);
        gt--;
      } else {
        i++;
      }
    }

    sort3Way(lo, lt - 1);
    sort3Way(gt + 1, hi);
  }

  if (arr.length > 1) {
    sort3Way(0, arr.length - 1);
  }

  const durationMs = performance.now() - start;
  const meta = ALGORITHM_CATALOG.quick;
  return {
    items: arr,
    metrics: {
      algorithm: 'quick',
      criterion,
      itemCount: input.length,
      outputCount: arr.length,
      comparisons,
      swaps,
      durationMs,
      stable: meta.stable,
      timeComplexity: meta.averageCase,
      spaceComplexity: meta.spaceComplexity,
    },
  };
}

/**
 * 3. HEAP SORT — O(n log n) mọi trường hợp, O(1) bộ nhớ phụ, UNSTABLE.
 */
export function heapSort<T>(
  input: readonly T[],
  compare: Comparator<T>,
  criterion: SortCriterion = 'featured'
): SortResult<T> {
  const start = performance.now();
  const arr = input.slice();
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  function swap(i: number, j: number): void {
    if (i === j) return;
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
    swaps++;
  }

  function siftDown(root: number, size: number): void {
    let largest = root;
    while (true) {
      const left = 2 * largest + 1;
      const right = left + 1;
      let next = largest;

      if (left < size) {
        comparisons++;
        if (compare(arr[left], arr[next]) > 0) {
          next = left;
        }
      }
      if (right < size) {
        comparisons++;
        if (compare(arr[right], arr[next]) > 0) {
          next = right;
        }
      }
      if (next === largest) break;
      swap(largest, next);
      largest = next;
    }
  }

  // Xây dựng Max-Heap trong O(n)
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDown(i, n);
  }

  // Trích xuất từng phần tử lớn nhất về cuối mảng
  for (let end = n - 1; end > 0; end--) {
    swap(0, end);
    siftDown(0, end);
  }

  const durationMs = performance.now() - start;
  const meta = ALGORITHM_CATALOG.heap;
  return {
    items: arr,
    metrics: {
      algorithm: 'heap',
      criterion,
      itemCount: input.length,
      outputCount: arr.length,
      comparisons,
      swaps,
      durationMs,
      stable: meta.stable,
      timeComplexity: meta.averageCase,
      spaceComplexity: meta.spaceComplexity,
    },
  };
}

/**
 * 4. INSERTION SORT — O(n) trên dữ liệu gần như đã sắp xếp, O(n²) trường hợp trung bình/xấu, STABLE.
 */
export function insertionSort<T>(
  input: readonly T[],
  compare: Comparator<T>,
  criterion: SortCriterion = 'featured'
): SortResult<T> {
  const start = performance.now();
  const arr = input.slice();
  let comparisons = 0;
  let swaps = 0;

  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;

    while (j >= 0) {
      comparisons++;
      if (compare(arr[j], key) > 0) {
        arr[j + 1] = arr[j];
        swaps++;
        j--;
      } else {
        break;
      }
    }
    arr[j + 1] = key;
  }

  const durationMs = performance.now() - start;
  const meta = ALGORITHM_CATALOG.insertion;
  return {
    items: arr,
    metrics: {
      algorithm: 'insertion',
      criterion,
      itemCount: input.length,
      outputCount: arr.length,
      comparisons,
      swaps,
      durationMs,
      stable: meta.stable,
      timeComplexity: meta.averageCase,
      spaceComplexity: meta.spaceComplexity,
    },
  };
}

/**
 * 5. TOP-K MIN-HEAP — O(n log k) thời gian, O(k) bộ nhớ phụ.
 *
 * Khi cửa hàng có N = 10.000 sản phẩm nhưng trang chủ chỉ cần Top K = 8 sản phẩm nổi bật:
 * - Giữ một đống có kích thước cố định K mà gốc (heap[0]) là phần tử "kém nhất" trong Top K hiện tại
 *   (tức là phần tử có compare(a, b) lớn nhất theo thứ tự sắp xếp tăng dần kết quả).
 * - Mỗi sản phẩm mới chỉ cần so sánh với heap[0]; nếu tốt hơn (compare(item, heap[0]) < 0),
 *   thay heap[0] và vun đống lại trong O(log k).
 * - Cuối cùng lấy ra K phần tử đúng thứ tự tốt nhất trong O(k log k).
 */
export function topKWithHeap<T>(
  input: readonly T[],
  k: number,
  compare: Comparator<T>,
  criterion: SortCriterion = 'featured'
): SortResult<T> {
  const start = performance.now();
  const limit = Math.max(0, Math.min(k, input.length));
  let comparisons = 0;
  let swaps = 0;

  if (limit === 0) {
    const meta = ALGORITHM_CATALOG['topk-heap'];
    return {
      items: [],
      metrics: {
        algorithm: 'topk-heap',
        criterion,
        itemCount: input.length,
        outputCount: 0,
        comparisons: 0,
        swaps: 0,
        durationMs: performance.now() - start,
        stable: meta.stable,
        timeComplexity: meta.averageCase,
        spaceComplexity: meta.spaceComplexity,
      },
    };
  }

  // Max-heap theo comparator (gốc heap[0] là phần tử kém ưu tiên nhất trong Top-K)
  const heap: T[] = [];

  function swap(i: number, j: number): void {
    const tmp = heap[i];
    heap[i] = heap[j];
    heap[j] = tmp;
    swaps++;
  }

  function siftUp(idx: number): void {
    let cur = idx;
    while (cur > 0) {
      const parent = (cur - 1) >> 1;
      comparisons++;
      if (compare(heap[cur], heap[parent]) > 0) {
        swap(cur, parent);
        cur = parent;
      } else {
        break;
      }
    }
  }

  function siftDown(idx: number, size: number): void {
    let cur = idx;
    while (true) {
      const left = 2 * cur + 1;
      const right = left + 1;
      let worst = cur;

      if (left < size) {
        comparisons++;
        if (compare(heap[left], heap[worst]) > 0) {
          worst = left;
        }
      }
      if (right < size) {
        comparisons++;
        if (compare(heap[right], heap[worst]) > 0) {
          worst = right;
        }
      }
      if (worst === cur) break;
      swap(cur, worst);
      cur = worst;
    }
  }

  for (let i = 0; i < input.length; i++) {
    const candidate = input[i];
    if (heap.length < limit) {
      heap.push(candidate);
      siftUp(heap.length - 1);
    } else {
      comparisons++;
      if (compare(candidate, heap[0]) < 0) {
        heap[0] = candidate;
        swaps++;
        siftDown(0, heap.length);
      }
    }
  }

  // Trích xuất từ gốc (kém nhất) điền ngược về cuối mảng -> kết quả đúng thứ tự 1..K
  const result = new Array<T>(heap.length);
  for (let end = heap.length - 1; end >= 0; end--) {
    result[end] = heap[0];
    if (end > 0) {
      heap[0] = heap[end];
      swaps++;
      siftDown(0, end);
    }
  }

  const durationMs = performance.now() - start;
  const meta = ALGORITHM_CATALOG['topk-heap'];
  return {
    items: result,
    metrics: {
      algorithm: 'topk-heap',
      criterion,
      itemCount: input.length,
      outputCount: result.length,
      comparisons,
      swaps,
      durationMs,
      stable: meta.stable,
      timeComplexity: meta.averageCase,
      spaceComplexity: meta.spaceComplexity,
    },
  };
}

/**
 * Hàm điều phối trung tâm để cửa hàng & phòng thí nghiệm gọi thống nhất.
 */
export function sortProducts(
  products: readonly ScoredProduct[],
  algorithm: SortAlgorithmId,
  criterion: SortCriterion,
  topKLimit = 8
): SortResult<ScoredProduct> {
  const comparator = buildProductComparator(criterion);
  switch (algorithm) {
    case 'merge':
      return mergeSort(products, comparator, criterion);
    case 'quick':
      return quickSort(products, comparator, criterion);
    case 'heap':
      return heapSort(products, comparator, criterion);
    case 'insertion':
      return insertionSort(products, comparator, criterion);
    case 'topk-heap':
      return topKWithHeap(products, topKLimit, comparator, criterion);
  }
}

/**
 * Ghi lại từng bước (step-by-step) cho trình mô phỏng trực quan trên tập sản phẩm nhỏ (8-12 sản phẩm).
 */
export function recordSortingSteps(
  products: readonly ScoredProduct[],
  algorithm: Exclude<SortAlgorithmId, 'topk-heap'>
): VisualStep[] {
  const arr = products.map((p) => ({
    id: p.id,
    label: p.name.length > 22 ? p.name.slice(0, 20) + '…' : p.name,
    brand: p.brand,
    score: p.featuredScore,
    price: p.price,
  }));

  const steps: VisualStep[] = [];
  let comparisonsSoFar = 0;
  let swapsSoFar = 0;

  const snapshot = (
    message: string,
    extra: Partial<Omit<VisualStep, 'items' | 'message' | 'comparisonsSoFar' | 'swapsSoFar'>> = {}
  ) => {
    if (steps.length >= 260) return;
    steps.push({
      items: arr.map((x) => ({ ...x })),
      comparing: extra.comparing ?? [],
      swapped: extra.swapped ?? [],
      sortedIndices: extra.sortedIndices ?? [],
      pivotIndex: extra.pivotIndex,
      heapBoundary: extra.heapBoundary,
      message,
      comparisonsSoFar,
      swapsSoFar,
    });
  };

  snapshot('Trạng thái ban đầu trước khi sắp xếp theo Điểm Nổi Bật (giảm dần).');

  if (algorithm === 'merge') {
    const aux = arr.slice();
    const mergeRec = (l: number, r: number) => {
      if (l >= r) return;
      const m = l + ((r - l) >> 1);
      mergeRec(l, m);
      mergeRec(m + 1, r);

      for (let k = l; k <= r; k++) aux[k] = arr[k];
      let i = l;
      let j = m + 1;
      let k = l;
      snapshot(`Trộn hai mảng con [${l}..${m}] và [${m + 1}..${r}]`, {
        comparing: [i, j],
      });

      while (i <= m && j <= r) {
        comparisonsSoFar++;
        if (aux[i].score >= aux[j].score) {
          arr[k] = aux[i];
          snapshot(
            `Giữ "${aux[i].label}" (${aux[i].score}đ) >= "${aux[j].label}" (${aux[j].score}đ) -> đặt vào vị trí #${k + 1}`,
            { comparing: [i, j], swapped: [k] }
          );
          i++;
        } else {
          arr[k] = aux[j];
          swapsSoFar++;
          snapshot(
            `Chọn "${aux[j].label}" (${aux[j].score}đ) > "${aux[i].label}" (${aux[i].score}đ) -> đặt vào vị trí #${k + 1}`,
            { comparing: [i, j], swapped: [k] }
          );
          j++;
        }
        k++;
      }
      while (i <= m) {
        arr[k] = aux[i++];
        snapshot(`Chép phần dư bên trái vào vị trí #${k + 1}`, { swapped: [k] });
        k++;
      }
      while (j <= r) {
        arr[k] = aux[j++];
        snapshot(`Chép phần dư bên phải vào vị trí #${k + 1}`, { swapped: [k] });
        k++;
      }
    };
    mergeRec(0, arr.length - 1);
  } else if (algorithm === 'quick') {
    const sorted = new Set<number>();
    const swapItems = (i: number, j: number) => {
      if (i === j) return;
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
      swapsSoFar++;
    };
    const qs = (lo: number, hi: number) => {
      if (lo > hi) return;
      if (lo === hi) {
        sorted.add(lo);
        return;
      }
      const pivotVal = arr[hi].score;
      snapshot(`Chọn Pivot "${arr[hi].label}" (${pivotVal}đ) tại vị trí #${hi + 1}`, {
        pivotIndex: hi,
        sortedIndices: Array.from(sorted),
      });
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comparisonsSoFar++;
        snapshot(
          `So sánh "${arr[j].label}" (${arr[j].score}đ) với Pivot (${pivotVal}đ)`,
          { comparing: [j, hi], pivotIndex: hi, sortedIndices: Array.from(sorted) }
        );
        if (arr[j].score > pivotVal) {
          if (i !== j) {
            swapItems(i, j);
            snapshot(
              `Đưa "${arr[i].label}" (${arr[i].score}đ) sang vùng điểm cao hơn Pivot`,
              { swapped: [i, j], pivotIndex: hi, sortedIndices: Array.from(sorted) }
            );
          }
          i++;
        }
      }
      swapItems(i, hi);
      sorted.add(i);
      snapshot(`Chốt Pivot "${arr[i].label}" về đúng hạng #${i + 1}`, {
        swapped: [i, hi],
        pivotIndex: i,
        sortedIndices: Array.from(sorted),
      });
      qs(lo, i - 1);
      qs(i + 1, hi);
    };
    qs(0, arr.length - 1);
  } else if (algorithm === 'heap') {
    const n = arr.length;
    const sorted: number[] = [];
    const swapItems = (i: number, j: number) => {
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
      swapsSoFar++;
    };
    // Dùng Min-Heap để đưa phần tử điểm thấp nhất về cuối -> kết quả giảm dần!
    const siftDown = (root: number, size: number) => {
      let cur = root;
      while (true) {
        const left = 2 * cur + 1;
        const right = left + 1;
        let smallest = cur;
        if (left < size) {
          comparisonsSoFar++;
          if (arr[left].score < arr[smallest].score) smallest = left;
        }
        if (right < size) {
          comparisonsSoFar++;
          if (arr[right].score < arr[smallest].score) smallest = right;
        }
        if (smallest === cur) break;
        swapItems(cur, smallest);
        snapshot(
          `Vun đống (Heapify): hoán đổi "${arr[cur].label}" và "${arr[smallest].label}"`,
          { swapped: [cur, smallest], heapBoundary: size, sortedIndices: [...sorted] }
        );
        cur = smallest;
      }
    };
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      siftDown(i, n);
    }
    snapshot('Hoàn tất xây dựng Min-Heap: sản phẩm điểm thấp nhất đang ở gốc.', {
      heapBoundary: n,
    });
    for (let end = n - 1; end > 0; end--) {
      swapItems(0, end);
      sorted.push(end);
      snapshot(
        `Đưa gốc "${arr[end].label}" (${arr[end].score}đ) xuống hạng #${end + 1}`,
        { swapped: [0, end], heapBoundary: end, sortedIndices: [...sorted] }
      );
      siftDown(0, end);
    }
    sorted.push(0);
  } else {
    // Insertion sort
    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;
      snapshot(`Lấy "${key.label}" (${key.score}đ) để chèn vào vùng đã sắp xếp [1..${i}]`, {
        comparing: [i],
        sortedIndices: Array.from({ length: i }, (_, idx) => idx),
      });
      while (j >= 0) {
        comparisonsSoFar++;
        if (arr[j].score < key.score) {
          arr[j + 1] = arr[j];
          swapsSoFar++;
          snapshot(
            `Dịch "${arr[j].label}" (${arr[j].score}đ) sang phải vì thấp điểm hơn "${key.label}" (${key.score}đ)`,
            { comparing: [j, j + 1], swapped: [j + 1] }
          );
          j--;
        } else {
          break;
        }
      }
      arr[j + 1] = key;
      snapshot(`Chèn "${key.label}" vào đúng vị trí #${j + 2}`, {
        swapped: [j + 1],
        sortedIndices: Array.from({ length: i + 1 }, (_, idx) => idx),
      });
    }
  }

  snapshot('Hoàn tất sắp xếp Sản phẩm Nổi bật!', {
    sortedIndices: arr.map((_, idx) => idx),
  });

  return steps;
}
