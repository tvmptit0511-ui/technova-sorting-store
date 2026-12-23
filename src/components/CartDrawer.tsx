import { useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type { Order } from '../types';
import { useStore } from '../context/StoreContext';
import { VOUCHERS } from '../data/products';
import { formatVND } from '../utils/format';
import { ProductArtwork } from './ProductArtwork';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onOrderComplete: () => void;
}

export function CartDrawer({ open, onClose, onOrderComplete }: CartDrawerProps) {
  const {
    products,
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    placeOrder,
    pushToast,
  } = useStore();

  const [selectedVoucherCode, setSelectedVoucherCode] = useState<string>('');
  const [step, setStep] = useState<'cart' | 'checkout' | 'done'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('cod');
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  if (!open) return null;

  const activeVoucher = VOUCHERS.find(
    (v) => v.code === selectedVoucherCode && cartSubtotal >= v.minOrder
  );

  const discount = activeVoucher
    ? activeVoucher.discountType === 'percent'
      ? Math.min(
          Math.round((cartSubtotal * activeVoucher.value) / 100),
          activeVoucher.maxDiscount ?? Infinity
        )
      : activeVoucher.value
    : 0;

  const finalTotal = Math.max(0, cartSubtotal - discount);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      pushToast('Vui lòng điền đầy đủ thông tin nhận hàng.', 'warning');
      return;
    }
    const order = placeOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      paymentMethod,
      voucherCode: activeVoucher?.code,
      discount,
    });
    setLastOrder(order);
    setStep('done');
  };

  const resetAndClose = () => {
    setStep('cart');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Giỏ hàng TechNova"
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-sky-600" />
            <h2 className="font-display font-bold text-base text-slate-900">
              {step === 'cart'
                ? 'Giỏ hàng của bạn'
                : step === 'checkout'
                  ? 'Thanh toán đơn hàng'
                  : 'Đặt hàng thành công'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Đóng giỏ hàng"
            onClick={resetAndClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {step === 'done' && lastOrder ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-slate-900">
                Cảm ơn {lastOrder.customerName}!
              </h3>
              <p className="text-sm text-slate-600">
                Đơn hàng <strong className="font-mono text-slate-900">#{lastOrder.id}</strong> đã
                được ghi nhận. Lượt bán và tồn kho đã tự động cập nhật lại bảng điểm Nổi bật!
              </p>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Tổng thanh toán:</span>
                  <strong className="font-mono text-slate-900">{formatVND(lastOrder.total)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Địa chỉ giao:</span>
                  <span className="text-slate-800 text-right">{lastOrder.address}</span>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    resetAndClose();
                    onOrderComplete();
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                >
                  Xem lịch sử đơn hàng
                </button>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  Tiếp tục mua sắm
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="font-display font-bold text-base text-slate-900">Giỏ hàng đang trống</p>
              <p className="text-xs text-slate-500">
                Hãy khám phá các sản phẩm công nghệ nổi bật và thêm vào giỏ nhé.
              </p>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {cart.map((item) => {
                const prod = products.find((p) => p.id === item.productId);
                if (!prod) return null;
                return (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="flex gap-3 p-3 rounded-2xl border border-slate-200 bg-slate-50/60"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                      <ProductArtwork product={prod} size="sm" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 line-clamp-1">{prod.name}</p>
                      <p className="text-[11px] text-slate-500">{item.variantLabel}</p>
                      <p className="text-xs font-bold text-sky-700 mt-1">
                        {formatVND(item.unitPrice)}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg bg-white">
                          <button
                            type="button"
                            aria-label="Giảm số lượng"
                            onClick={() => updateCartQty(item.productId, item.variantId, -1)}
                            className="p-1.5 text-slate-600 hover:text-slate-900"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Tăng số lượng"
                            onClick={() => updateCartQty(item.productId, item.variantId, 1)}
                            className="p-1.5 text-slate-600 hover:text-slate-900"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          aria-label="Xóa sản phẩm khỏi giỏ"
                          onClick={() => removeFromCart(item.productId, item.variantId)}
                          className="p-1.5 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Voucher Selector */}
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-orange-600" />
                  <span>Chọn mã ưu đãi áp dụng</span>
                </p>
                <div className="space-y-1.5">
                  {VOUCHERS.map((v) => {
                    const eligible = cartSubtotal >= v.minOrder;
                    const active = selectedVoucherCode === v.code && eligible;
                    return (
                      <button
                        key={v.code}
                        type="button"
                        disabled={!eligible}
                        onClick={() =>
                          setSelectedVoucherCode(active ? '' : v.code)
                        }
                        className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all ${
                          active
                            ? 'bg-orange-50 border-orange-400'
                            : eligible
                              ? 'bg-white border-slate-200 hover:border-orange-300'
                              : 'bg-slate-50 border-slate-200 opacity-55 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-orange-700">{v.code}</span>
                          <span className="text-[11px] font-semibold text-slate-700">
                            {v.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{v.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="space-y-1">
                <label htmlFor="chk-name" className="text-xs font-semibold text-slate-700">
                  Họ và tên người nhận
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nguyễn Minh Khôi"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="chk-phone" className="text-xs font-semibold text-slate-700">
                  Số điện thoại
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0912 345 678"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="chk-addr" className="text-xs font-semibold text-slate-700">
                  Địa chỉ giao hàng
                </label>
                <textarea
                  id="chk-addr"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Km10 Nguyễn Trãi, Hà Đông, Hà Nội"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">Phương thức thanh toán</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'cod' as const, label: 'COD Tiền mặt' },
                    { id: 'bank' as const, label: 'Chuyển khoản QR' },
                    { id: 'card' as const, label: 'Thẻ VISA/Master' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`py-2 px-2 rounded-xl border text-xs font-semibold ${
                        paymentMethod === pm.id
                          ? 'bg-sky-50 border-sky-600 text-sky-900'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && step !== 'done' && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Tạm tính</span>
                <span className="font-mono">{formatVND(cartSubtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Giảm giá ({activeVoucher?.code})</span>
                  <span className="font-mono">-{formatVND(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-1.5 border-t border-slate-200">
                <span>Tổng cộng</span>
                <span className="font-mono text-orange-600">{formatVND(finalTotal)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm shadow-sm transition-colors"
              >
                Tiến hành đặt hàng
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-xs"
                >
                  Quay lại
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm shadow-sm"
                >
                  Xác nhận đặt hàng
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
