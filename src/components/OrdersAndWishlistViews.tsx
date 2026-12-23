import { Heart, PackageCheck, ShoppingBag } from 'lucide-react';
import type { ScoredProduct } from '../types';
import { useStore } from '../context/StoreContext';
import { formatVND } from '../utils/format';
import { ProductCard } from './ProductCard';

export function OrdersView({ onShop }: { onShop: () => void }) {
  const { orders } = useStore();

  return (
    <div className="py-6 pb-16 space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
          Lịch sử đơn hàng
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Lưu cục bộ trên trình duyệt (localStorage), tự động đồng bộ lượt bán và tồn kho.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <PackageCheck className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="font-display font-bold text-lg text-slate-900">Bạn chưa có đơn hàng nào</p>
          <p className="text-xs text-slate-500">
            Hãy thử đặt một đơn hàng để xem tồn kho và điểm nổi bật tự cập nhật.
          </p>
          <button
            type="button"
            onClick={onShop}
            className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700"
          >
            Đi mua sắm ngay
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-sm text-slate-900">#{order.id}</span>
                  <span className="text-xs text-slate-500">{order.createdAt}</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  Đang xử lý giao nhanh
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {order.items.map((item, idx) => (
                  <div
                    key={`${order.id}-${idx}`}
                    className="py-2 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      <p className="text-slate-500">
                        {item.variantLabel} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-slate-900">
                      {formatVND(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600">
                  Người nhận: <strong>{order.customerName}</strong> ({order.phone}) —{' '}
                  {order.address}
                </span>
                <div className="text-right">
                  {order.discount > 0 && (
                    <span className="text-emerald-700 mr-3">
                      Đã giảm {formatVND(order.discount)} ({order.voucherCode})
                    </span>
                  )}
                  <span className="font-mono font-extrabold text-base text-orange-600">
                    {formatVND(order.total)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function WishlistView({
  onOpenDetail,
  onShop,
}: {
  onOpenDetail: (p: ScoredProduct) => void;
  onShop: () => void;
}) {
  const { scoredProducts, wishlistIds } = useStore();
  const liked = scoredProducts.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="py-6 pb-16 space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 flex items-center gap-2">
          <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
          <span>Sản phẩm yêu thích ({liked.length})</span>
        </h1>
      </div>

      {liked.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="font-display font-bold text-lg text-slate-900">
            Chưa có sản phẩm yêu thích nào
          </p>
          <button
            type="button"
            onClick={onShop}
            className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700"
          >
            Khám phá cửa hàng
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {liked.map((p) => (
            <ProductCard key={p.id} product={p} onOpenDetail={onOpenDetail} />
          ))}
        </div>
      )}
    </div>
  );
}
