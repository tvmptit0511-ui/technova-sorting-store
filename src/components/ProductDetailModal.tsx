import { useEffect, useState } from 'react';
import {
  Check,
  Heart,
  Scale,
  ShoppingCart,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type { ScoredProduct } from '../types';
import { useStore } from '../context/StoreContext';
import { formatCompactNumber, formatVND } from '../utils/format';
import { ProductArtwork } from './ProductArtwork';

interface ProductDetailModalProps {
  productId: string | null;
  onClose: () => void;
}

export function ProductDetailModal({ productId, onClose }: ProductDetailModalProps) {
  const {
    scoredProducts,
    addToCart,
    wishlistIds,
    toggleWishlist,
    compareIds,
    toggleCompare,
    recordProductView,
    addProductReview,
  } = useStore();

  const product: ScoredProduct | undefined = scoredProducts.find((p) => p.id === productId);

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? 'default');
      recordProductView(product.id);
    }
  }, [product?.id, recordProductView]);

  useEffect(() => {
    if (!productId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [productId, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const displayPrice = product.price + (activeVariant?.priceDelta ?? 0);
  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const bd = product.scoreBreakdown;

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    addProductReview(product.id, {
      author: reviewAuthor.trim(),
      rating: reviewRating,
      comment: reviewComment.trim(),
    });
    setReviewAuthor('');
    setReviewComment('');
    setReviewRating(5);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
        {/* Top Close Bar */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-sky-700">{product.brand}</span>
            <span>•</span>
            <span className="font-mono">{product.sku}</span>
          </div>
          <button
            type="button"
            aria-label="Đóng chi tiết sản phẩm"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          <div className="grid md:grid-cols-12 gap-6">
            {/* Left Artwork */}
            <div className="md:col-span-5 space-y-4">
              <div className="h-64 rounded-2xl overflow-hidden border border-slate-200">
                <ProductArtwork product={product} size="lg" />
              </div>

              {/* Transparent Featured Score Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Sparkles className="w-4 h-4 text-sky-600" />
                    Phân tích Điểm Nổi bật
                  </span>
                  <span className="font-mono font-extrabold text-base text-sky-700">
                    {product.featuredScore.toFixed(1)} / 100
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded-xl bg-white border border-slate-200/80">
                    <p className="text-[11px] text-slate-500">Bayesian Rating</p>
                    <p className="font-mono font-bold text-slate-900">
                      {bd.bayesianRating}★ (+{bd.ratingComponent})
                    </p>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-slate-200/80">
                    <p className="text-[11px] text-slate-500">Sức bán (Log)</p>
                    <p className="font-mono font-bold text-emerald-700">+{bd.salesComponent}</p>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-slate-200/80">
                    <p className="text-[11px] text-slate-500">Ưu đãi (-{bd.discountPercent}%)</p>
                    <p className="font-mono font-bold text-orange-600">+{bd.discountComponent}</p>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-slate-200/80">
                    <p className="text-[11px] text-slate-500">Độ mới / Tồn kho</p>
                    <p className="font-mono font-bold text-slate-900">
                      +{bd.freshnessComponent} (×{bd.stockMultiplier})
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Info */}
            <div className="md:col-span-7 space-y-5">
              <div>
                <h2
                  id="product-modal-title"
                  className="font-display font-extrabold text-2xl text-slate-900 leading-tight"
                >
                  {product.name}
                </h2>
                <p className="text-sm text-slate-500 mt-1">{product.tagline}</p>

                <div className="flex flex-wrap items-center gap-4 mt-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                    {product.rating.toFixed(1)} ({product.reviewCount.toLocaleString('vi-VN')} đánh
                    giá)
                  </span>
                  <span className="text-slate-500">
                    Đã bán <strong className="text-slate-800">{formatCompactNumber(product.soldCount)}</strong>
                  </span>
                  <span
                    className={`font-semibold ${
                      product.stock > 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {product.stock > 0 ? `Còn ${product.stock} sản phẩm` : 'Tạm hết hàng'}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-baseline gap-3">
                <span className="font-display font-extrabold text-2xl text-slate-900">
                  {formatVND(displayPrice)}
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatVND(product.originalPrice + (activeVariant?.priceDelta ?? 0))}
                  </span>
                )}
                {bd.discountPercent > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-orange-600 text-white">
                    -{bd.discountPercent}%
                  </span>
                )}
              </div>

              {/* Variants */}
              {product.variants.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-700">Chọn phiên bản:</p>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => {
                      const active = v.id === activeVariant?.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariantId(v.id)}
                          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
                            active
                              ? 'border-sky-600 bg-sky-50 text-sky-900 ring-2 ring-sky-100'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {v.colorHex && (
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0"
                              style={{ backgroundColor: v.colorHex }}
                            />
                          )}
                          <span>{v.label}</span>
                          {active && <Check className="w-3.5 h-3.5 text-sky-600" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => addToCart(product, activeVariant?.id)}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-colors ${
                    product.stock <= 0
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm'
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{product.stock > 0 ? 'Thêm vào giỏ hàng' : 'Tạm hết hàng'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border text-xs font-semibold ${
                    isWishlisted
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                  <span>{isWishlisted ? 'Đã thích' : 'Yêu thích'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(product.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border text-xs font-semibold ${
                    isCompared
                      ? 'bg-sky-50 border-sky-300 text-sky-800'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Scale className="w-4 h-4" />
                  <span>{isCompared ? 'Đang so sánh' : 'So sánh'}</span>
                </button>
              </div>

              {/* Technical Specs */}
              {Object.keys(product.specs).length > 0 && (
                <div className="pt-2">
                  <h3 className="font-display font-bold text-sm text-slate-900 mb-2">
                    Thông số kỹ thuật nổi bật
                  </h3>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {Object.entries(product.specs).map(([k, v]) => (
                      <div
                        key={k}
                        className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70"
                      >
                        <dt className="text-slate-500 text-[11px]">{k}</dt>
                        <dd className="font-semibold text-slate-900 mt-0.5">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>

          {/* Customer Reviews + Live Bayesian Update Form */}
          <div className="pt-6 border-t border-slate-200 grid md:grid-cols-12 gap-6">
            <div className="md:col-span-7 space-y-3">
              <h3 className="font-display font-bold text-base text-slate-900">
                Đánh giá từ khách hàng ({product.reviews.length} bình luận hiển thị)
              </h3>
              {product.reviews.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">
                  Chưa có bình luận chi tiết. Hãy là người đầu tiên gửi đánh giá để thử nghiệm cập
                  nhật điểm Bayesian!
                </p>
              ) : (
                <div className="space-y-3">
                  {product.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900">{rev.author}</span>
                        <span className="text-slate-400">{rev.date}</span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmitReview}
              className="md:col-span-5 bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3 h-fit"
            >
              <h4 className="font-display font-bold text-sm text-slate-900">
                Gửi đánh giá (cập nhật Bayesian trực tiếp)
              </h4>
              <div className="space-y-1">
                <label htmlFor="rev-name" className="text-xs font-medium text-slate-700">
                  Tên của bạn
                </label>
                <input
                  id="rev-name"
                  type="text"
                  required
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  className="w-full h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-700 block">Chấm sao</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1"
                      aria-label={`Đánh giá ${star} sao`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1">
                <label htmlFor="rev-comment" className="text-xs font-medium text-slate-700">
                  Nhận xét
                </label>
                <textarea
                  id="rev-comment"
                  rows={2}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Chia sẻ trải nghiệm thực tế..."
                  className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors"
              >
                Gửi đánh giá &amp; tính lại điểm
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
