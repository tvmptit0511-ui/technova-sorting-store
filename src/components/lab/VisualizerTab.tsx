import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import type { SortAlgorithmId } from '../../types';
import { useStore } from '../../context/StoreContext';
import { ALGORITHM_CATALOG, recordSortingSteps } from '../../algorithms/sorting';

type VisualAlgo = Exclude<SortAlgorithmId, 'topk-heap'>;

export function VisualizerTab() {
  const { scoredProducts } = useStore();
  const [algorithm, setAlgorithm] = useState<VisualAlgo>('merge');
  const [shuffleSeed, setShuffleSeed] = useState<number>(1);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(420);

  // Chọn 10 sản phẩm tiêu biểu và xáo trộn theo seed để dễ quan sát
  const sampleProducts = useMemo(() => {
    const base = scoredProducts.slice(0, 10);
    const arr = base.slice();
    let s = shuffleSeed * 9301 + 49297;
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const j = s % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }, [scoredProducts, shuffleSeed]);

  const steps = useMemo(
    () => recordSortingSteps(sampleProducts, algorithm),
    [sampleProducts, algorithm]
  );

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [algorithm, shuffleSeed]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length, speedMs]);

  const current = steps[stepIndex] ?? steps[0];
  const meta = ALGORITHM_CATALOG[algorithm];

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(['merge', 'quick', 'heap', 'insertion'] as VisualAlgo[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setAlgorithm(id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  algorithm === id
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {ALGORITHM_CATALOG[id].shortName}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShuffleSeed((s) => s + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Xáo trộn lại</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStepIndex(0);
                setIsPlaying(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Về đầu</span>
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-600">
          <strong className="text-slate-900">{meta.name}:</strong> {meta.summary}
        </p>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Bước trước"
              disabled={stepIndex === 0}
              onClick={() => {
                setIsPlaying(false);
                setStepIndex((i) => Math.max(0, i - 1));
              }}
              className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (stepIndex >= steps.length - 1) setStepIndex(0);
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? 'Tạm dừng' : 'Chạy mô phỏng'}</span>
            </button>
            <button
              type="button"
              aria-label="Bước tiếp"
              disabled={stepIndex >= steps.length - 1}
              onClick={() => {
                setIsPlaying(false);
                setStepIndex((i) => Math.min(steps.length - 1, i + 1));
              }}
              className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <label className="flex items-center gap-2 text-slate-600">
              <span>Tốc độ:</span>
              <select
                value={speedMs}
                onChange={(e) => setSpeedMs(Number(e.target.value))}
                className="px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-800"
              >
                <option value={800}>Chậm (0.8s)</option>
                <option value={420}>Vừa (0.4s)</option>
                <option value={160}>Nhanh (0.16s)</option>
              </select>
            </label>
            <span className="font-mono text-slate-600">
              Bước <strong className="text-slate-900">{stepIndex + 1}</strong> / {steps.length}
            </span>
          </div>
        </div>
      </div>

      {/* Live Visual Stage */}
      {current && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          {/* Step Explanation Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-900 text-white">
            <p className="text-xs sm:text-sm font-medium leading-relaxed">{current.message}</p>
            <div className="flex items-center gap-4 font-mono text-xs shrink-0">
              <span className="text-sky-300">So sánh: {current.comparisonsSoFar}</span>
              <span className="text-orange-300">Ghi/Đổi: {current.swapsSoFar}</span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-sky-500" /> Đang so sánh
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-orange-500" /> Hoán đổi / Ghi vị trí
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-500" /> Pivot (Chốt)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500" /> Đã chốt đúng hạng
            </span>
          </div>

          {/* Product Score Horizontal Bars */}
          <div className="space-y-2.5">
            {current.items.map((item, idx) => {
              const isSwapped = current.swapped.includes(idx);
              const isComparing = current.comparing.includes(idx);
              const isPivot = current.pivotIndex === idx;
              const isSorted = current.sortedIndices.includes(idx);

              let barClass = 'bg-slate-700';
              let rowClass = 'bg-slate-50 border-slate-200/80';
              if (isSwapped) {
                barClass = 'bg-orange-500';
                rowClass = 'bg-orange-50/70 border-orange-300';
              } else if (isPivot) {
                barClass = 'bg-amber-500';
                rowClass = 'bg-amber-50/70 border-amber-300';
              } else if (isComparing) {
                barClass = 'bg-sky-600';
                rowClass = 'bg-sky-50/70 border-sky-300';
              } else if (isSorted) {
                barClass = 'bg-emerald-600';
                rowClass = 'bg-emerald-50/50 border-emerald-200';
              }

              return (
                <div
                  key={`${item.id}-${idx}`}
                  className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all duration-200 ${rowClass}`}
                >
                  <span className="w-7 text-center font-mono text-xs font-bold text-slate-500 shrink-0">
                    #{idx + 1}
                  </span>
                  <div className="w-40 sm:w-52 shrink-0 min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{item.label}</p>
                    <p className="text-[10px] text-slate-500">{item.brand}</p>
                  </div>
                  <div className="flex-1 h-5 bg-white rounded-lg overflow-hidden border border-slate-200/70">
                    <div
                      className={`h-full rounded-lg transition-all duration-200 flex items-center justify-end pr-2 ${barClass}`}
                      style={{ width: `${Math.max(12, item.score)}%` }}
                    >
                      <span className="font-mono text-[11px] font-bold text-white">
                        {item.score.toFixed(1)}đ
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
