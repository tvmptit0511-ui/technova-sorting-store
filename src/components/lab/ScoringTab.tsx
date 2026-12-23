import { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { computeCatalogStats } from '../../algorithms/featuredScoring';
import { sortProducts } from '../../algorithms/sorting';
import { formatCompactNumber } from '../../utils/format';

export function ScoringTab() {
  const { products, scoredProducts, weights, setWeights, resetWeights } = useStore();

  const stats = useMemo(() => computeCatalogStats(products), [products]);
  const ranked = useMemo(
    () => sortProducts(scoredProducts, 'merge', 'featured').items,
    [scoredProducts]
  );

  const bayesianCaseLowSample = ranked.find((p) => p.id === 'p-dock-thunderbolt-new');
  const bayesianCaseFlagship = ranked.find((p) => p.id === 'p-iphone16pm');
  const outOfStockCase = ranked.find((p) => p.stock === 0);

  return (
    <div className="space-y-6">
      {/* Mathematical Formula + Live Sliders */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sky-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Mô hình Toán học Chấm điểm Nổi bật</span>
          </div>
          <h3 className="font-display font-bold text-lg">
            Chống &ldquo;đánh giá ảo&rdquo; bằng Bayesian Average
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Nếu chỉ sắp xếp theo số sao trung bình thô, sản phẩm mới có <strong>5.0★ (3 đánh giá)</strong>{' '}
            sẽ đứng trên flagship <strong>4.9★ (1.840 đánh giá)</strong>. Hệ thống áp dụng công thức
            Bayesian (giống IMDB / Amazon):
          </p>

          <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-4 font-mono text-xs space-y-2">
            <p className="text-sky-300 font-semibold">
              WR = (v / (v + m)) × R + (m / (v + m)) × C
            </p>
            <ul className="text-slate-300 space-y-1 text-[11px]">
              <li>• R: Số sao trung bình của sản phẩm</li>
              <li>• v: Số lượt đánh giá thực tế</li>
              <li>
                • m = <strong className="text-white">{weights.bayesianM}</strong>: Ngưỡng tin cậy tối thiểu
              </li>
              <li>
                • C = <strong className="text-white">{stats.meanRating.toFixed(2)}★</strong>: Trung bình toàn cửa hàng
              </li>
            </ul>
          </div>

          <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-4 font-mono text-[11px] text-slate-200 space-y-1.5">
            <p className="text-emerald-300 font-semibold">Điểm Nổi Bật (0–100):</p>
            <p>
              Score = (w₁·Bayesian + w₂·Log₁₀(Sold) + w₃·Discount% + w₄·e^(-days/180)) × StockFactor
            </p>
            <p className="text-slate-400">
              Trong đó: StockFactor = 0.55 nếu hết hàng, 1.00 nếu còn kho dồi dào.
            </p>
          </div>
        </div>

        {/* Interactive Weight Controls */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-lg text-slate-900">
                Điều chỉnh trọng số trực tiếp
              </h3>
              <p className="text-xs text-slate-500">
                Thay đổi trọng số ở đây sẽ cập nhật ngay bảng xếp hạng bên dưới và cả trang Cửa hàng.
              </p>
            </div>
            <button
              type="button"
              onClick={resetWeights}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Khôi phục</span>
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {[
              {
                key: 'ratingWeight' as const,
                label: 'Trọng số Đánh giá Bayesian (w₁)',
                desc: 'Ưu tiên sản phẩm uy tín nhiều lượt đánh giá tốt',
                min: 0,
                max: 100,
              },
              {
                key: 'salesWeight' as const,
                label: 'Trọng số Sức bán Logarit (w₂)',
                desc: 'Ưu tiên sản phẩm bán chạy, giảm lệch cực trị',
                min: 0,
                max: 100,
              },
              {
                key: 'discountWeight' as const,
                label: 'Trọng số % Giảm giá (w₃)',
                desc: 'Đẩy mạnh sản phẩm đang khuyến mãi sâu',
                min: 0,
                max: 100,
              },
              {
                key: 'freshnessWeight' as const,
                label: 'Trọng số Độ mới ra mắt (w₄)',
                desc: 'Suy giảm hàm mũ theo số ngày từ khi mở bán',
                min: 0,
                max: 100,
              },
            ].map((item) => (
              <div key={item.key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor={`lab-${item.key}`} className="text-xs font-semibold text-slate-800">
                    {item.label}
                  </label>
                  <span className="font-mono font-bold text-sm text-sky-700">
                    {weights[item.key]}
                  </span>
                </div>
                <input
                  id={`lab-${item.key}`}
                  type="range"
                  min={item.min}
                  max={item.max}
                  value={weights[item.key]}
                  onChange={(e) =>
                    setWeights({ ...weights, [item.key]: Number(e.target.value) })
                  }
                  className="w-full accent-sky-600"
                />
                <p className="text-[11px] text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="lab-bayesian-m" className="text-xs font-semibold text-sky-900">
                Ngưỡng tin cậy Bayesian (m) — Số lượt đánh giá tối thiểu để điểm tiến sát thực tế
              </label>
              <span className="font-mono font-bold text-sm text-sky-800">
                m = {weights.bayesianM}
              </span>
            </div>
            <input
              id="lab-bayesian-m"
              type="range"
              min={1}
              max={300}
              value={weights.bayesianM}
              onChange={(e) =>
                setWeights({ ...weights, bayesianM: Number(e.target.value) })
              }
              className="w-full accent-sky-600"
            />
          </div>
        </div>
      </div>

      {/* Real-world Case Study Cards for Teacher Presentation */}
      {bayesianCaseLowSample && bayesianCaseFlagship && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-emerald-200 p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold uppercase">
              <CheckCircle2 className="w-4 h-4" />
              <span>Tình huống thực tế #1: Giải quyết bẫy 5.0★ ít lượt mua</span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-slate-900 line-clamp-1">
                  {bayesianCaseFlagship.name}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Sao thô: {bayesianCaseFlagship.rating}★ ({bayesianCaseFlagship.reviewCount} lượt)
                </p>
                <p className="font-mono text-xs font-bold text-emerald-700 mt-1.5">
                  Bayesian: {bayesianCaseFlagship.scoreBreakdown.bayesianRating}★
                </p>
                <p className="font-mono text-xs text-slate-700">
                  Hạng #{ranked.findIndex((x) => x.id === bayesianCaseFlagship.id) + 1} ({bayesianCaseFlagship.featuredScore}đ)
                </p>
              </div>
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                <p className="text-xs font-bold text-slate-900 line-clamp-1">
                  {bayesianCaseLowSample.name}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Sao thô: {bayesianCaseLowSample.rating}★ ({bayesianCaseLowSample.reviewCount} lượt)
                </p>
                <p className="font-mono text-xs font-bold text-amber-800 mt-1.5">
                  Bayesian: {bayesianCaseLowSample.scoreBreakdown.bayesianRating}★
                </p>
                <p className="font-mono text-xs text-slate-700">
                  Hạng #{ranked.findIndex((x) => x.id === bayesianCaseLowSample.id) + 1} ({bayesianCaseLowSample.featuredScore}đ)
                </p>
              </div>
            </div>
          </div>

          {outOfStockCase && (
            <div className="bg-white rounded-2xl border border-amber-200 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-amber-700 text-xs font-bold uppercase">
                <AlertTriangle className="w-4 h-4" />
                <span>Tình huống thực tế #2: Hệ số phạt sản phẩm hết hàng</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>{outOfStockCase.name}</strong> có đánh giá rất cao ({outOfStockCase.rating}★,{' '}
                {outOfStockCase.reviewCount} lượt) nhưng hiện <strong>tồn kho = 0</strong>. Hệ thống
                nhân hệ số <span className="font-mono font-bold text-amber-800">×0.55</span>, đưa
                xuống <strong>Hạng #{ranked.findIndex((x) => x.id === outOfStockCase.id) + 1}</strong>{' '}
                ({outOfStockCase.featuredScore}đ) để nhường trang chủ cho sản phẩm sẵn hàng.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Top 10 Live Breakdown Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-bold text-base text-slate-900">
            Bảng phân rã Điểm Nổi bật (Top 10 trực tiếp)
          </h3>
          <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-600" /> Bayesian
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Sức bán
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-orange-500" /> Giảm giá
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" /> Độ mới
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
              <tr>
                <th className="py-3 px-4 font-semibold">Hạng</th>
                <th className="py-3 px-4 font-semibold">Sản phẩm</th>
                <th className="py-3 px-4 font-semibold">Sao / Bayesian</th>
                <th className="py-3 px-4 font-semibold">Đã bán</th>
                <th className="py-3 px-4 font-semibold min-w-[200px]">Cấu trúc điểm</th>
                <th className="py-3 px-4 font-semibold text-right">Tổng điểm</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ranked.slice(0, 10).map((p, idx) => (
                <tr key={p.id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">#{idx + 1}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{p.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {p.brand} • Tồn kho: {p.stock}
                    </p>
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span className="text-slate-500">{p.rating}★</span> →{' '}
                    <strong className="text-sky-700">{p.scoreBreakdown.bayesianRating}★</strong>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700">
                    {formatCompactNumber(p.soldCount)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden flex">
                      <div
                        className="bg-sky-600 h-full"
                        style={{ width: `${p.scoreBreakdown.ratingComponent}%` }}
                        title={`Bayesian: ${p.scoreBreakdown.ratingComponent}`}
                      />
                      <div
                        className="bg-emerald-500 h-full"
                        style={{ width: `${p.scoreBreakdown.salesComponent}%` }}
                        title={`Sức bán: ${p.scoreBreakdown.salesComponent}`}
                      />
                      <div
                        className="bg-orange-500 h-full"
                        style={{ width: `${p.scoreBreakdown.discountComponent}%` }}
                        title={`Giảm giá: ${p.scoreBreakdown.discountComponent}`}
                      />
                      <div
                        className="bg-amber-400 h-full"
                        style={{ width: `${p.scoreBreakdown.freshnessComponent}%` }}
                        title={`Độ mới: ${p.scoreBreakdown.freshnessComponent}`}
                      />
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-extrabold text-sm text-sky-700">
                    {p.featuredScore.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
