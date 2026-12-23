import { useState } from 'react';
import type { Product } from '../types';

interface ProductArtworkProps {
  product: Pick<
    Product,
    'category' | 'brand' | 'accentColor' | 'imageBg' | 'variants' | 'name' | 'imageUrl'
  >;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Hiển thị ảnh studio thực tế của sản phẩm (từ public/images/products/)
 * kèm fallback vector gọn gàng nếu sản phẩm mới thêm chưa có ảnh.
 */
export function ProductArtwork({ product, size = 'md' }: ProductArtworkProps) {
  const [imgError, setImgError] = useState(false);

  if (product.imageUrl && !imgError) {
    const isStudioCutout = product.imageUrl.endsWith('.webp');
    const padding = isStudioCutout
      ? size === 'sm'
        ? 'p-1.5'
        : size === 'lg'
          ? 'p-6'
          : 'p-4'
      : size === 'sm'
        ? 'p-0'
        : 'p-0';

    return (
      <div
        className={`relative flex items-center justify-center w-full h-full select-none overflow-hidden bg-[#f4f7fa] ${padding}`}
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          onError={() => setImgError(true)}
          className={`w-full h-full object-contain transition-transform duration-300 group-hover:scale-105 ${
            isStudioCutout ? 'mix-blend-multiply' : ''
          }`}
        />
      </div>
    );
  }

  const primaryTone = product.variants[0]?.colorHex ?? '#1e293b';
  const isLightBody = ['#f8fafc', '#e2e8f0', '#cbd5e1', '#d6d3d1'].includes(primaryTone);
  const frameStroke = isLightBody ? '#94a3b8' : '#0f172a';
  const dim = size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-56 h-56' : 'w-32 h-32';

  return (
    <div
      className="relative flex items-center justify-center w-full h-full select-none overflow-hidden"
      style={{ backgroundColor: product.imageBg }}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${product.accentColor}22 0%, transparent 70%)`,
        }}
      />

      <svg
        viewBox="0 0 160 160"
        className={`${dim} relative z-10 drop-shadow-md transition-transform duration-300 group-hover:scale-105`}
        aria-hidden="true"
      >
        {product.category === 'smartphone' && (
          <g>
            <rect x="44" y="16" width="72" height="128" rx="16" fill={primaryTone} stroke={frameStroke} strokeWidth="2.5" />
            <rect x="49" y="22" width="62" height="116" rx="12" fill="#0f172a" />
            <rect x="52" y="25" width="56" height="110" rx="10" fill={product.accentColor} opacity="0.18" />
            <rect x="69" y="27" width="22" height="5" rx="2.5" fill="#020617" />
          </g>
        )}
        {product.category === 'laptop' && (
          <g>
            <rect x="22" y="34" width="116" height="76" rx="8" fill={primaryTone} stroke={frameStroke} strokeWidth="2.5" />
            <rect x="28" y="40" width="104" height="64" rx="4" fill="#0f172a" />
            <path d="M12 112 H148 L142 122 H18 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
          </g>
        )}
        {product.category === 'tablet' && (
          <g>
            <rect x="24" y="32" width="112" height="96" rx="12" fill={primaryTone} stroke={frameStroke} strokeWidth="2.5" />
            <rect x="30" y="38" width="100" height="84" rx="8" fill="#0f172a" />
          </g>
        )}
        {product.category === 'audio' && (
          <g>
            <path d="M38 88 V76 A42 42 0 0 1 122 76 V88" fill="none" stroke={primaryTone} strokeWidth="10" strokeLinecap="round" />
            <rect x="26" y="82" width="24" height="44" rx="12" fill={primaryTone} stroke={frameStroke} strokeWidth="2" />
            <rect x="110" y="82" width="24" height="44" rx="12" fill={primaryTone} stroke={frameStroke} strokeWidth="2" />
          </g>
        )}
        {product.category === 'watch' && (
          <g>
            <rect x="62" y="14" width="36" height="36" rx="8" fill="#334155" />
            <rect x="62" y="110" width="36" height="36" rx="8" fill="#334155" />
            <rect x="46" y="42" width="68" height="76" rx="18" fill={primaryTone} stroke={frameStroke} strokeWidth="2.5" />
            <rect x="52" y="48" width="56" height="64" rx="13" fill="#0f172a" />
          </g>
        )}
        {product.category === 'accessory' && (
          <g>
            <rect x="24" y="48" width="112" height="64" rx="14" fill={primaryTone} stroke={frameStroke} strokeWidth="2.5" />
            <rect x="34" y="58" width="52" height="44" rx="8" fill="#0f172a" />
          </g>
        )}
      </svg>

      {size !== 'sm' && (
        <span className="absolute bottom-2.5 left-3 text-[10px] font-semibold tracking-wider uppercase text-slate-400">
          {product.brand}
        </span>
      )}
    </div>
  );
}
