import { useState } from 'react';
import { Scale, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCompactNumber, formatVND } from '../utils/format';
import { ProductArtwork } from './ProductArtwork';

export function CompareBar() {
  const { scoredProducts, compareIds, toggleCompare, clearCompare, addToCart } = useStore();
  const [modalOpen, setModalOpen] = useState(false);

  const items = scoredProducts.filter((p) => compareIds.includes(p.id));
  if (items.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 px-4 py-3 flex items-center gap-3 max-w-[95vw]">
        <div className="flex items-center gap-2 text-xs font-semibold text-sky-300 shrink-0">
          <Scale className="w-4 h-4" />
          <span className="hidden sm:inline">So sánh ({items.length}/3):</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto">
          {items.map((p) => (
            <span
              key={p.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-xs whitespace-nowrap"
            >
              <span className="max-w-[110px] truncate">{p.name}</span>
              <button
                type="button"
                aria-label={`Bỏ so sánh ${p.name}`}
                onClick={() => toggleCompare(p.id)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <button
          type="button"
          disabled={items.length < 2}
          onClick={() => setModalOpen(true)}
          className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-xs font-semibold shrink-0"
        >
          So sánh ngay
        </button>
        <button
          type="button"
          aria-label="Xóa danh sách so sánh"
          onClick={clearCompare}
          className="p-1 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bảng so sánh sản phẩm"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[88vh] overflow-auto shadow-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-extrabold text-xl text-slate-900">
                So sánh chi tiết &amp; Điểm Nổi bật
              </h2>
              <button
                type="button"
                aria-label="Đóng so sánh"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr>
                    <th className="p-3 bg-slate-50 border border-slate-200 w-36 font-semibold text-slate-500">
                      Tiêu chí
                    </th>
                    {items.map((p) => (
                      <th key={p.id} className="p-3 border border-slate-200 align-top">
                        <div className="h-24 rounded-xl overflow-hidden mb-2 border border-slate-100">
                          <ProductArtwork product={p} size="sm" />
                        </div>
                        <p className="font-display font-bold text-sm text-slate-900">{p.name}</p>
                        <p className="font-mono font-bold text-sky-700 mt-1">
                          {formatVND(p.price)}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-3 bg-slate-50 border border-slate-200 font-semibold">
                      Điểm Nổi bật
                    </td>
                    {items.map((p) => (
                      <td key={p.id} className="p-3 border border-slate-200 font-mono font-bold text-sky-700">
                        {p.featuredScore.toFixed(1)} / 100
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 bg-slate-50 border border-slate-200 font-semibold">
                      Bayesian Rating
                    </td>
                    {items.map((p) => (
                      <td key={p.id} className="p-3 border border-slate-200 font-mono">
                        {p.scoreBreakdown.bayesianRating}★ (gốc {p.rating}★ / {p.reviewCount} lượt)
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 bg-slate-50 border border-slate-200 font-semibold">
                      Lượt bán / Kho
                    </td>
                    {items.map((p) => (
                      <td key={p.id} className="p-3 border border-slate-200">
                        Đã bán {formatCompactNumber(p.soldCount)} • Tồn {p.stock}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 bg-slate-50 border border-slate-200 font-semibold">
                      Hành động
                    </td>
                    {items.map((p) => (
                      <td key={p.id} className="p-3 border border-slate-200">
                        <button
                          type="button"
                          disabled={p.stock <= 0}
                          onClick={() => addToCart(p)}
                          className="w-full py-2 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 text-white font-semibold"
                        >
                          {p.stock > 0 ? 'Thêm giỏ hàng' : 'Hết hàng'}
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
