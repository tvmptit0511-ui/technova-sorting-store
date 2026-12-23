import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Package,
  Plus,
  RotateCcw,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type { CategoryId } from '../types';
import { useStore } from '../context/StoreContext';
import { sortProducts } from '../algorithms/sorting';
import { formatVND } from '../utils/format';

export function AdminView() {
  const { scoredProducts, addProduct, updateProduct, deleteProduct, resetCatalog } = useStore();

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Apple');
  const [category, setCategory] = useState<Exclude<CategoryId, 'all'>>('smartphone');
  const [price, setPrice] = useState('18990000');
  const [originalPrice, setOriginalPrice] = useState('22990000');
  const [rating, setRating] = useState('4.8');
  const [reviewCount, setReviewCount] = useState('420');
  const [soldCount, setSoldCount] = useState('1250');
  const [stock, setStock] = useState('25');

  const ranked = useMemo(
    () => sortProducts(scoredProducts, 'merge', 'featured').items,
    [scoredProducts]
  );

  const avgScore = useMemo(() => {
    if (scoredProducts.length === 0) return 0;
    return (
      scoredProducts.reduce((sum, p) => sum + p.featuredScore, 0) / scoredProducts.length
    );
  }, [scoredProducts]);

  const outOfStockCount = scoredProducts.filter((p) => p.stock === 0).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const pNum = Math.max(100_000, Number(price) || 10_000_000);
    const origNum = Math.max(pNum, Number(originalPrice) || pNum);

    addProduct({
      sku: `TN-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      brand: brand.trim() || 'TechNova',
      category,
      price: pNum,
      originalPrice: origNum,
      rating: Math.min(5, Math.max(1, Number(rating) || 4.5)),
      reviewCount: Math.max(0, Number(reviewCount) || 0),
      soldCount: Math.max(0, Number(soldCount) || 0),
      stock: Math.max(0, Number(stock) || 0),
      releaseDaysAgo: 1,
      tagline: 'Sản phẩm vừa thêm từ trang Quản trị',
      description:
        'Sản phẩm mới được tạo trực tiếp trong phiên trình bày để kiểm chứng thuật toán chấm điểm nổi bật và Trie tìm kiếm.',
      specs: {
        'Xuất xứ': 'Chính hãng TechNova',
        'Bảo hành': '12 tháng chính hãng',
      },
      variants: [{ id: 'v1', label: 'Tiêu chuẩn', colorHex: '#1e293b', priceDelta: 0 }],
      accentColor: '#0284c7',
      imageBg: '#f0f9ff',
    });

    setName('');
  };

  return (
    <div className="py-6 pb-16 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
            Quản trị Kho hàng &amp; Xếp hạng Trực tiếp
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Thêm/sửa/xóa hoặc mô phỏng hết hàng, tăng lượt bán để thấy thứ hạng Sản phẩm Nổi bật tự
            động thay đổi ngay lập tức.
          </p>
        </div>
        <button
          type="button"
          onClick={resetCatalog}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Khôi phục dữ liệu mẫu</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Tổng số SKU đang bán</p>
            <p className="font-mono font-extrabold text-xl text-slate-900">
              {scoredProducts.length}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Điểm Nổi bật trung bình</p>
            <p className="font-mono font-extrabold text-xl text-slate-900">
              {avgScore.toFixed(1)} / 100
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Sản phẩm hết hàng (bị phạt ×0.55)</p>
            <p className="font-mono font-extrabold text-xl text-slate-900">{outOfStockCount}</p>
          </div>
        </div>
      </div>

      {/* Add New Product Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
      >
        <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-sky-600" />
          <span>Thêm sản phẩm mới vào cửa hàng</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label htmlFor="adm-name" className="block font-semibold text-slate-700 mb-1">
              Tên sản phẩm
            </label>
            <input
              id="adm-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: iPad Pro M4 13 inch"
              className="w-full h-9 px-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div>
            <label htmlFor="adm-brand" className="block font-semibold text-slate-700 mb-1">
              Thương hiệu
            </label>
            <input
              id="adm-brand"
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div>
            <label htmlFor="adm-cat" className="block font-semibold text-slate-700 mb-1">
              Danh mục
            </label>
            <select
              id="adm-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as Exclude<CategoryId, 'all'>)}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="smartphone">Điện thoại</option>
              <option value="laptop">Laptop</option>
              <option value="tablet">Máy tính bảng</option>
              <option value="audio">Âm thanh</option>
              <option value="watch">Smartwatch</option>
              <option value="accessory">Phụ kiện</option>
            </select>
          </div>
          <div>
            <label htmlFor="adm-price" className="block font-semibold text-slate-700 mb-1">
              Giá bán (VND)
            </label>
            <input
              id="adm-price"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 font-mono"
            />
          </div>
          <div>
            <label htmlFor="adm-orig" className="block font-semibold text-slate-700 mb-1">
              Giá gốc (VND)
            </label>
            <input
              id="adm-orig"
              type="number"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 font-mono"
            />
          </div>
          <div>
            <label htmlFor="adm-rating" className="block font-semibold text-slate-700 mb-1">
              Sao (1–5) &amp; Lượt đánh giá
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                id="adm-rating"
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="h-9 px-2.5 rounded-xl border border-slate-200 font-mono"
              />
              <input
                aria-label="Số lượt đánh giá"
                type="number"
                min="0"
                value={reviewCount}
                onChange={(e) => setReviewCount(e.target.value)}
                className="h-9 px-2.5 rounded-xl border border-slate-200 font-mono"
              />
            </div>
          </div>
          <div>
            <label htmlFor="adm-sold" className="block font-semibold text-slate-700 mb-1">
              Đã bán / Tồn kho
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                id="adm-sold"
                type="number"
                min="0"
                value={soldCount}
                onChange={(e) => setSoldCount(e.target.value)}
                className="h-9 px-2.5 rounded-xl border border-slate-200 font-mono"
              />
              <input
                aria-label="Tồn kho"
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="h-9 px-2.5 rounded-xl border border-slate-200 font-mono"
              />
            </div>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full h-9 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold transition-colors"
            >
              + Thêm vào kho &amp; xếp hạng
            </button>
          </div>
        </div>
      </form>

      {/* Inventory Table with Live Quick Tweaks */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
              <tr>
                <th className="py-3 px-4 font-semibold">Hạng</th>
                <th className="py-3 px-4 font-semibold">Sản phẩm</th>
                <th className="py-3 px-4 font-semibold">Giá bán</th>
                <th className="py-3 px-4 font-semibold">Sao / Lượt</th>
                <th className="py-3 px-4 font-semibold">Đã bán</th>
                <th className="py-3 px-4 font-semibold">Tồn kho</th>
                <th className="py-3 px-4 font-semibold">Điểm Nổi bật</th>
                <th className="py-3 px-4 font-semibold text-right">Thử nghiệm nhanh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ranked.map((p, idx) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">#{idx + 1}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{p.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {p.brand} • {p.sku}
                    </p>
                  </td>
                  <td className="py-3 px-4 font-mono">{formatVND(p.price)}</td>
                  <td className="py-3 px-4 font-mono">
                    {p.rating}★ ({p.reviewCount})
                  </td>
                  <td className="py-3 px-4 font-mono">{p.soldCount.toLocaleString('vi-VN')}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-mono font-semibold px-2 py-0.5 rounded-full text-[11px] ${
                        p.stock === 0
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-extrabold text-sky-700">
                    {p.featuredScore.toFixed(1)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateProduct(p.id, { soldCount: p.soldCount + 500 })}
                        className="px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 font-semibold text-[11px]"
                      >
                        +500 bán
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateProduct(p.id, { stock: p.stock === 0 ? 20 : 0 })
                        }
                        className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-[11px]"
                      >
                        {p.stock === 0 ? 'Nhập 20' : 'Hết hàng'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Xóa ${p.name}`}
                        onClick={() => deleteProduct(p.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
