import { useState } from 'react';
import { BarChart3, FlaskConical, Layers, PlayCircle, Sliders } from 'lucide-react';
import { ScoringTab } from './ScoringTab';
import { VisualizerTab } from './VisualizerTab';
import { BenchmarkTab } from './BenchmarkTab';
import { StabilityTab } from './StabilityTab';

type LabTabId = 'scoring' | 'visualizer' | 'benchmark' | 'stability';

const TABS: Array<{ id: LabTabId; label: string; subtitle: string; icon: typeof Sliders }> = [
  {
    id: 'scoring',
    label: '1. Công thức & Bayesian',
    subtitle: 'Chấm điểm nổi bật & chống sao ảo',
    icon: Sliders,
  },
  {
    id: 'visualizer',
    label: '2. Mô phỏng từng bước',
    subtitle: 'Trực quan hóa Merge / Quick / Heap',
    icon: PlayCircle,
  },
  {
    id: 'benchmark',
    label: '3. Benchmark 10.000 SP',
    subtitle: 'So sánh tốc độ & Top-K Min-Heap',
    icon: BarChart3,
  },
  {
    id: 'stability',
    label: '4. Chứng minh Ổn định',
    subtitle: 'Stable vs Unstable trên SP đồng giá',
    icon: Layers,
  },
];

export function SortingLabView() {
  const [activeTab, setActiveTab] = useState<LabTabId>('scoring');

  return (
    <div className="py-6 pb-16 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold">
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Phòng Thí Nghiệm Chuyên Sâu • Thuyết trình CTDL &amp; Giải thuật</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
            Phân tích chuyên sâu: Hệ thống Sắp xếp Sản phẩm Nổi bật
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Trình bày đầy đủ 4 trụ cột của một hệ thống xếp hạng thương mại điện tử hiện đại: từ{' '}
            <strong>Bayesian Average Rating</strong>, trực quan hóa từng bước thuật toán,{' '}
            <strong>Benchmark 10.000 sản phẩm</strong> với <strong>Top-K Min-Heap</strong> cho đến
            chứng minh <strong>tính Ổn định (Stability)</strong>.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <p className="font-mono font-extrabold text-xl text-sky-700">5</p>
            <p className="text-[11px] font-medium text-slate-500">Thuật toán tự cài</p>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <p className="font-mono font-extrabold text-xl text-emerald-700">O(n log k)</p>
            <p className="text-[11px] font-medium text-slate-500">Tối ưu Top-K</p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div role="tablist" aria-label="Các phân hệ Phòng Lab Sắp xếp" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                active
                  ? 'bg-slate-900 border-slate-900 text-white shadow-md'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  active ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm leading-tight">{tab.label}</p>
                <p className={`text-[11px] mt-1 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                  {tab.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      <div>
        {activeTab === 'scoring' && <ScoringTab />}
        {activeTab === 'visualizer' && <VisualizerTab />}
        {activeTab === 'benchmark' && <BenchmarkTab />}
        {activeTab === 'stability' && <StabilityTab />}
      </div>
    </div>
  );
}
