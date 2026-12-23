import { useMemo, useState } from 'react';
import { Gauge, Play, Zap } from 'lucide-react';
import type { BenchmarkRow, DatasetPattern } from '../../types';
import { useStore } from '../../context/StoreContext';
import { runSortingBenchmark } from '../../algorithms/benchmark';
import { formatDurationMs } from '../../utils/format';

const SIZES = [500, 1000, 2500, 5000, 10000];
const PATTERNS: Array<{ id: DatasetPattern; label: string; hint: string }> = [
  { id: 'random', label: 'Ngẫu nhiên (Random)', hint: 'Trường hợp phổ biến khi dữ liệu chưa qua xử lý' },
  {
    id: 'nearly-sorted',
    label: 'Gần như đã sắp xếp',
    hint: 'Thực tế khi chỉ vài sản phẩm vừa đổi lượt bán — Insertion Sort tỏa sáng O(n)!',
  },
  {
    id: 'reversed',
    label: 'Đảo ngược hoàn toàn',
    hint: 'Trường hợp xấu nhất O(n²) của Insertion Sort & Quick Sort chọn chốt kém',
  },
];

export function BenchmarkTab() {
  const { weights } = useStore();
  const [size, setSize] = useState<number>(2500);
  const [pattern, setPattern] = useState<DatasetPattern>('random');
  const [topK, setTopK] = useState<number>(8);
  const [runCount, setRunCount] = useState<number>(0);

  const results: BenchmarkRow[] = useMemo(
    () => runSortingBenchmark(size, pattern, topK, weights),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [size, pattern, topK, weights, runCount]
  );

  const maxComparisons = Math.max(...results.map((r) => r.comparisons), 1);
  const fastestRow = results
    .filter((r) => r.durationMs >= 0)
    .sort((a, b) => a.durationMs - b.durationMs)[0];

  const topKRow = results.find((r) => r.algorithm === 'topk-heap');
  const mergeRow = results.find((r) => r.algorithm === 'merge');
  const savedPercent =
    topKRow && mergeRow && mergeRow.comparisons > 0
      ? Math.round((1 - topKRow.comparisons / mergeRow.comparisons) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Configuration Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg text-slate-900">
              Đo hiệu năng thực tế trên kho hàng lớn
            </h3>
            <p className="text-xs text-slate-500">
              Hệ thống tự sinh dữ liệu SKU có seed cố định và chạy trực tiếp cả 5 thuật toán trên
              trình duyệt của bạn.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRunCount((c) => c + 1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-xs"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Chạy đo lại</span>
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">Số lượng sản phẩm (N)</p>
            <div className="flex flex-wrap gap-1.5">
              {SIZES.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSize(n)}
                  className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-semibold ${
                    size === n
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {n.toLocaleString('vi-VN')}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">Phân bố dữ liệu đầu vào</p>
            <div className="flex flex-wrap gap-1.5">
              {PATTERNS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPattern(p.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                    pattern === p.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">Số sản phẩm nổi bật cần lấy (K)</p>
            <div className="flex items-center gap-1.5">
              {[8, 12, 20].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTopK(k)}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold ${
                    topK === k
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Top {k}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Insight Summary Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div className="text-xs text-emerald-950 space-y-0.5">
            <p className="font-bold text-sm">
              Kết luận nổi bật tại N = {size.toLocaleString('vi-VN')} sản phẩm (
              {PATTERNS.find((p) => p.id === pattern)?.label}):
            </p>
            <p>
              Nhanh nhất: <strong>{fastestRow?.name}</strong> (
              <span className="font-mono font-bold">
                {fastestRow ? formatDurationMs(fastestRow.durationMs) : ''}
              </span>
              ). Riêng <strong>Top-K Min-Heap (K={topK})</strong> giảm{' '}
              <strong className="font-mono text-emerald-800">{savedPercent}%</strong> số phép so
              sánh so với sắp xếp toàn bộ bằng Merge Sort!
            </p>
          </div>
        </div>
      </div>

      {/* Visual Bar Chart + Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <Gauge className="w-4 h-4 text-sky-600" />
          <h3 className="font-display font-bold text-base text-slate-900">
            So sánh số phép so sánh &amp; thời gian thực thi
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
              <tr>
                <th className="py-3 px-4 font-semibold">Thuật toán</th>
                <th className="py-3 px-4 font-semibold">Độ phức tạp</th>
                <th className="py-3 px-4 font-semibold">Thời gian</th>
                <th className="py-3 px-4 font-semibold">Số phép so sánh</th>
                <th className="py-3 px-4 font-semibold">Hoán đổi / Ghi</th>
                <th className="py-3 px-4 font-semibold min-w-[180px]">Tỉ lệ phép so sánh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.map((row) => {
                const ratio = Math.max(2, Math.round((row.comparisons / maxComparisons) * 100));
                const isTopK = row.algorithm === 'topk-heap';
                const isSlow = row.algorithm === 'insertion' && pattern !== 'nearly-sorted';
                return (
                  <tr key={row.algorithm} className={isTopK ? 'bg-emerald-50/40' : ''}>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900">{row.name}</p>
                      {row.skippedReason && (
                        <p className="text-[11px] text-amber-700 mt-0.5">{row.skippedReason}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-sky-700">
                      {row.complexity}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {formatDurationMs(row.durationMs)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">
                      {row.comparisons.toLocaleString('vi-VN')}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">
                      {row.swaps.toLocaleString('vi-VN')}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isTopK
                              ? 'bg-emerald-600'
                              : isSlow
                                ? 'bg-orange-500'
                                : 'bg-sky-600'
                          }`}
                          style={{ width: `${ratio}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
