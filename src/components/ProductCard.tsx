import { Award, Heart, Scale, ShoppingCart, Sparkles, Star } from 'lucide-react';
import type { ScoredProduct } from '../types';
import { useStore } from '../context/StoreContext';
import { formatCompactNumber, formatVND } from '../utils/format';
import { ProductArtwork } from './ProductArtwork';

interface ProductCardProps {
  product: ScoredProduct;
  rank?: number;
  onOpenDetail: (product: ScoredProduct) => void;
  onInspectScore?: (product: ScoredProduct) => void;
}

export function ProductCard({
  product,
  rank,
  onOpenDetail,
  onInspectScore,
}: ProductCardProps) {
  const {
    addToCart,
    wishlistIds,
    toggleWishlist,
    compareIds,
    toggleCompare,
    presentationMode,
  } = useStore();

  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const discount = product.scoreBreakdown.discountPercent;
  const isOutOfStock = product.stock <= 0;

  return (
    <article className="group bg-white rounded-2xl border border-slate-200 hover:border-sky-300 hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden">
      {/* Media Box */}
      <div className="relative h-48 overflow-hidden border-b border-slate-100">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="w-full h-full block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-600"
          aria-label={`Xem chi tiết ${product.name}`}
        >
          <ProductArtwork product={product} />
        </button>

        {/* Top-left badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {rank !== undefined && rank <= 8 && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm ${
                rank === 1
                  ? 'bg-amber-500 text-white'
                  : rank <= 3
                    ? 'bg-slate-900 text-white'
                    : 'bg-sky-600 text-white'
              }`}
            >
              <Award className="w-3 h-3" />
              Top #{rank}
            </span>
          )}
          {discount > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-orange-600 text-white w-fit">
              -{discount}%
            </span>
          )}
        </div>

        {/* Top-right Quick Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            aria-label={isWishlisted ? 'Bỏ yêu thích' : 'Thêm yêu thích'}
            onClick={() => toggleWishlist(product.id)}
            className={`p-2 rounded-full backdrop-blur-sm border transition-colors ${
              isWishlisted
                ? 'bg-rose-500 border-rose-500 text-white'
                : 'bg-white/90 border-slate-200 text-slate-600 hover:text-rose-600'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            aria-label={isCompared ? 'Bỏ so sánh' : 'So sánh sản phẩm'}
            onClick={() => toggleCompare(product.id)}
            className={`p-2 rounded-full backdrop-blur-sm border transition-colors ${
              isCompared
                ? 'bg-sky-600 border-sky-600 text-white'
                : 'bg-white/90 border-slate-200 text-slate-600 hover:text-sky-700'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>
        </div>

        {isOutOfStock && (
          <div className="absolute inset-x-0 bottom-0 bg-slate-900/80 text-white text-xs font-semibold text-center py-1.5 backdrop-blur-xs">
            Tạm hết hàng • Hệ số tồn kho ×0.55
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-700">
            {product.brand}
          </span>
          <span className="text-[11px] text-slate-500">
            Đã bán {formatCompactNumber(product.soldCount)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="text-left group-hover:text-sky-700 transition-colors"
        >
          <h3 className="font-display font-bold text-[15px] text-slate-900 leading-snug line-clamp-2 min-h-[2.6rem]">
            {product.name}
          </h3>
        </button>

        <p className="text-xs text-slate-500 line-clamp-1 mt-1">{product.tagline}</p>

        {/* Rating Row */}
        <div className="flex items-center gap-1.5 mt-2.5 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            {product.rating.toFixed(1)}
          </span>
          <span className="text-slate-400">({product.reviewCount.toLocaleString('vi-VN')})</span>
          {product.reviewCount < 20 && presentationMode && (
            <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
              Ít đánh giá
            </span>
          )}
        </div>

        {/* Presentation Mode Live Score Breakdown Pill */}
        {presentationMode && (
          <button
            type="button"
            onClick={() => (onInspectScore ? onInspectScore(product) : onOpenDetail(product))}
            className="mt-3 p-2.5 rounded-xl bg-slate-50 hover:bg-sky-50/70 border border-slate-200/80 hover:border-sky-200 transition-colors text-left"
          >
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                Điểm nổi bật
              </span>
              <span className="font-mono font-bold text-sky-700">
                {product.featuredScore.toFixed(1)}/100
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-600 transition-all duration-300"
                style={{ width: `${Math.min(100, product.featuredScore)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mt-1.5">
              <span>Bayes: {product.scoreBreakdown.bayesianRating}★</span>
              <span>Bán: +{product.scoreBreakdown.salesComponent}</span>
            </div>
          </button>
        )}

        {/* Price & CTA */}
        <div className="mt-auto pt-4 flex items-end justify-between gap-2">
          <div>
            <p className="font-display font-extrabold text-base text-slate-900">
              {formatVND(product.price)}
            </p>
            {product.originalPrice > product.price && (
              <p className="text-xs text-slate-400 line-through">
                {formatVND(product.originalPrice)}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addToCart(product)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-orange-600 text-white hover:bg-orange-700 shadow-xs'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{isOutOfStock ? 'Hết hàng' : 'Mua ngay'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
