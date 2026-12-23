import { useMemo } from 'react';
import { AlertCircle, CheckCircle2, Layers } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { heapSort, mergeSort, quickSort } from '../../algorithms/sorting';
import { formatVND } from '../../utils/format';

/**
 * Chứng minh trực quan tính Ổn định (Stability) trên chính các sản phẩm đồng giá của cửa hàng:
 * Bước 1: Danh sách đã được sắp theo Thương hiệu A -> Z.
 * Bước 2: Sắp xếp tiếp CHỈ theo Giá bán tăng dần.
 * -> Thuật toán Ổn định (Merge Sort) giữ nguyên thứ tự A -> Z trong các nhóm đồng giá.
 * -> Thuật toán Không ổn định (Quick Sort / Heap Sort) làm đảo lộn thứ tự Thương hiệu.
 */
export function StabilityTab() {
  const { scoredProducts } = useStore();

  const demoData = useMemo(() => {
    // Lấy các sản phẩm có ít nhất 1 sản phẩm khác đồng giá
    const priceCounts = new Map<number, number>();
    for (const p of scoredProducts) {
      priceCounts.set(p.price, (priceCounts.get(p.price) ?? 0) + 1);
    }
    const tiedProducts = scoredProducts.filter((p) => (priceCounts.get(p.price) ?? 0) >= 2);
    // Bước 1: Xếp sẵn theo Thương hiệu A -> Z
    const preSortedByBrand = mergeSort(
      tiedProducts,
      (a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name)
    ).items;

    // Bước 2: Sắp xếp CHỈ theo khóa Giá (không dùng tie-breaker thương hiệu)
    const priceOnlyCmp = (a: { price: number }, b: { price: number }) => a.price - b.price;

    const merged = mergeSort(preSortedByBrand, priceOnlyCmp).items;
    const quicked = quickSort(preSortedByBrand, priceOnlyCmp).items;
    const heaped = heapSort(preSortedByBrand, priceOnlyCmp).items;

    const checkPreserved = (arr: typeof preSortedByBrand) => {
      for (let i = 1; i < arr.length; i++) {
        if (arr[i].price === arr[i - 1].price) {
          if (arr[i - 1].brand.localeCompare(arr[i].brand) > 0) {
            return false;
          }
        }
      }
      return true;
    };

    return {
      input: preSortedByBrand,
      merged,
      quicked,
      heaped,
      mergePreserved: checkPreserved(merged),
      quickPreserved: checkPreserved(quicked),
      heapPreserved: checkPreserved(heaped),
    };
  }, [scoredProducts]);

  const panels = [
    {
      title: 'Merge Sort (Stable)',
      preserved: demoData.mergePreserved,
      items: demoData.merged,
      desc: 'Giữ nguyên 100% thứ tự thương hiệu A → Z trong từng nhóm đồng giá.',
    },
    {
      title: 'Heap Sort (Unstable)',
      preserved: demoData.heapPreserved,
      items: demoData.heaped,
      desc: 'Các phép hoán đổi gốc-lá phá vỡ thứ tự thương hiệu ban đầu.',
    },
    {
      title: 'Quick Sort (Unstable)',
      preserved: demoData.quickPreserved,
      items: demoData.quicked,
      desc: 'Phân hoạch hoán đổi qua chốt không đảm bảo bảo toàn thứ tự tương đối.',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
        <div className="flex items-center gap-2 text-sky-700 text-xs font-bold uppercase">
          <Layers className="w-4 h-4" />
          <span>Thí nghiệm chứng minh tính Ổn định (Stability) trong Thương mại điện tử</span>
        </div>
        <h3 className="font-display font-bold text-lg text-slate-900">
          Tại sao web bán hàng ưu tiên Stable Sort (Merge Sort / TimSort)?
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Giả sử khách hàng đã xếp danh sách theo <strong>Thương hiệu (A → Z)</strong>, sau đó bấm
          xếp tiếp theo <strong>Giá tăng dần</strong>. Với các cặp sản phẩm <strong>đồng giá</strong>{' '}
          (ví dụ 5.390.000đ, 6.890.000đ, 10.490.000đ, 21.990.000đ, 28.490.000đ), thuật toán ổn định
          giữ nguyên thứ tự Thương hiệu trước đó mà không làm danh sách nhảy lộn xộn.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {panels.map((panel) => (
          <div
            key={panel.title}
            className={`bg-white rounded-2xl border p-5 space-y-4 ${
              panel.preserved ? 'border-emerald-200' : 'border-amber-200'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-display font-bold text-base text-slate-900">{panel.title}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{panel.desc}</p>
              </div>
              {panel.preserved ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Bảo toàn
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold shrink-0">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Đảo thứ tự
                </span>
              )}
            </div>

            <div className="space-y-2">
              {panel.items.map((item, idx) => {
                const prev = idx > 0 ? panel.items[idx - 1] : null;
                const isBrokenOrder =
                  prev && prev.price === item.price && prev.brand.localeCompare(item.brand) > 0;
                return (
                  <div
                    key={`${panel.title}-${item.id}`}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${
                      isBrokenOrder
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-slate-50 border-slate-200/80'
                    }`}
                  >
                    <p className="flex-1 min-w-0 truncate" title={`[${item.brand}] ${item.name}`}>
                      <span className="font-bold text-sky-800 mr-1.5">[{item.brand}]</span>
                      <span className="text-slate-800">{item.name}</span>
                    </p>
                    <span className="font-mono font-semibold text-slate-900 shrink-0">
                      {formatVND(item.price)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
