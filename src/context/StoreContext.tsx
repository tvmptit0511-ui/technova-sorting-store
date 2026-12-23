import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  CartItem,
  FeaturedWeights,
  Order,
  Product,
  ProductReview,
  ScoredProduct,
  SortAlgorithmId,
} from '../types';
import { INITIAL_PRODUCTS } from '../data/products';
import { DEFAULT_FEATURED_WEIGHTS, scoreAllProducts } from '../algorithms/featuredScoring';
import { ProductSearchTrie } from '../algorithms/trie';
import { LRUCache } from '../algorithms/lruCache';

const STORAGE_KEYS = {
  products: 'technova_products_v1',
  cart: 'technova_cart_v1',
  wishlist: 'technova_wishlist_v1',
  orders: 'technova_orders_v1',
  weights: 'technova_weights_v1',
  recent: 'technova_recent_v1',
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'warning';
}

interface StoreContextValue {
  products: Product[];
  scoredProducts: ScoredProduct[];
  weights: FeaturedWeights;
  setWeights: (next: FeaturedWeights) => void;
  resetWeights: () => void;
  activeAlgorithm: SortAlgorithmId;
  setActiveAlgorithm: (algo: SortAlgorithmId) => void;
  presentationMode: boolean;
  setPresentationMode: (on: boolean) => void;
  searchTrie: ProductSearchTrie;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: Product, variantId?: string, qty?: number) => void;
  updateCartQty: (productId: string, variantId: string, delta: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  compareIds: string[];
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  orders: Order[];
  placeOrder: (payload: {
    customerName: string;
    phone: string;
    address: string;
    paymentMethod: Order['paymentMethod'];
    voucherCode?: string;
    discount: number;
  }) => Order;
  recentlyViewedIds: string[];
  recordProductView: (productId: string) => void;
  addProduct: (product: Omit<Product, 'id' | 'reviews'>) => void;
  updateProduct: (productId: string, patch: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;
  resetCatalog: () => void;
  addProductReview: (productId: string, review: Omit<ProductReview, 'id' | 'date' | 'verified'>) => void;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = loadJSON<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS);
    const defaultImageById = new Map(INITIAL_PRODUCTS.map((p) => [p.id, p.imageUrl]));
    return saved.map((p) =>
      p.imageUrl ? p : { ...p, imageUrl: defaultImageById.get(p.id) }
    );
  });
  const [weights, setWeightsState] = useState<FeaturedWeights>(() =>
    loadJSON<FeaturedWeights>(STORAGE_KEYS.weights, DEFAULT_FEATURED_WEIGHTS)
  );
  const [activeAlgorithm, setActiveAlgorithm] = useState<SortAlgorithmId>('merge');
  const [presentationMode, setPresentationMode] = useState<boolean>(true);
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadJSON<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadJSON<string[]>(STORAGE_KEYS.wishlist, ['p-iphone16pm', 'p-macbook-air-m4'])
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>(() =>
    loadJSON<Order[]>(STORAGE_KEYS.orders, [])
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // LRU Cache thật (Doubly Linked List + HashMap) lưu tối đa 6 sản phẩm vừa xem
  const lruRef = useRef<LRUCache<string, string>>(new LRUCache<string, string>(6));
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    const saved = loadJSON<string[]>(STORAGE_KEYS.recent, [
      'p-iphone16pm',
      'p-sony-xm5',
      'p-macbook-air-m4',
    ]);
    // Nạp từ cuối lên đầu để giữ đúng thứ tự MRU -> LRU
    for (let i = saved.length - 1; i >= 0; i--) {
      lruRef.current.put(saved[i], saved[i]);
    }
    return lruRef.current.keys();
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.weights, JSON.stringify(weights));
  }, [weights]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
  }, [wishlistIds]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(recentlyViewedIds));
  }, [recentlyViewedIds]);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const scoredProducts = useMemo(
    () => scoreAllProducts(products, weights),
    [products, weights]
  );

  // Xây dựng Trie O(Σ L) mỗi khi danh mục thay đổi
  const searchTrie = useMemo(() => {
    const trie = new ProductSearchTrie();
    for (const p of products) {
      trie.insert(`${p.name} ${p.brand} ${p.sku} ${p.category} ${p.tagline}`, p.id);
    }
    return trie;
  }, [products]);

  const setWeights = useCallback((next: FeaturedWeights) => {
    setWeightsState(next);
  }, []);

  const resetWeights = useCallback(() => {
    setWeightsState(DEFAULT_FEATURED_WEIGHTS);
    pushToast('Đã khôi phục trọng số chấm điểm nổi bật mặc định.', 'info');
  }, [pushToast]);

  const recordProductView = useCallback((productId: string) => {
    lruRef.current.put(productId, productId);
    setRecentlyViewedIds(lruRef.current.keys());
  }, []);

  const addToCart = useCallback(
    (product: Product, variantId?: string, qty = 1) => {
      if (product.stock <= 0) {
        pushToast('Sản phẩm này hiện tạm hết hàng.', 'warning');
        return;
      }
      const chosen =
        product.variants.find((v) => v.id === variantId) ?? product.variants[0];
      const vId = chosen ? chosen.id : 'default';
      const vLabel = chosen ? chosen.label : 'Tiêu chuẩn';
      const unitPrice = product.price + (chosen ? chosen.priceDelta : 0);

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.variantId === vId
        );
        if (idx >= 0) {
          const copy = prev.slice();
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + qty };
          return copy;
        }
        return [
          ...prev,
          {
            productId: product.id,
            variantId: vId,
            variantLabel: vLabel,
            unitPrice,
            quantity: qty,
          },
        ];
      });
      pushToast(`Đã thêm "${product.name}" vào giỏ hàng.`, 'success');
    },
    [pushToast]
  );

  const updateCartQty = useCallback((productId: string, variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        if (prev.includes(productId)) {
          pushToast('Đã bỏ khỏi danh sách yêu thích.', 'info');
          return prev.filter((id) => id !== productId);
        }
        pushToast('Đã lưu vào danh sách yêu thích.', 'success');
        return [productId, ...prev];
      });
    },
    [pushToast]
  );

  const toggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) {
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 3) {
          pushToast('Chỉ có thể so sánh tối đa 3 sản phẩm cùng lúc.', 'warning');
          return prev;
        }
        pushToast('Đã thêm sản phẩm vào bảng so sánh.', 'info');
        return [...prev, productId];
      });
    },
    [pushToast]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const placeOrder = useCallback(
    (payload: {
      customerName: string;
      phone: string;
      address: string;
      paymentMethod: Order['paymentMethod'];
      voucherCode?: string;
      discount: number;
    }): Order => {
      const orderItems = cart.map((ci) => {
        const prod = products.find((p) => p.id === ci.productId);
        return {
          productId: ci.productId,
          name: prod?.name ?? 'Sản phẩm TechNova',
          variantLabel: ci.variantLabel,
          unitPrice: ci.unitPrice,
          quantity: ci.quantity,
        };
      });

      const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const order: Order = {
        id: `TN-${String(Date.now()).slice(-6)}`,
        createdAt: new Date().toLocaleString('vi-VN'),
        customerName: payload.customerName,
        phone: payload.phone,
        address: payload.address,
        paymentMethod: payload.paymentMethod,
        items: orderItems,
        subtotal,
        discount: payload.discount,
        voucherCode: payload.voucherCode,
        total: Math.max(0, subtotal - payload.discount),
        status: 'processing',
      };

      setOrders((prev) => [order, ...prev]);

      // Cập nhật tồn kho & lượt bán thật -> tác động trực tiếp đến Điểm Nổi Bật!
      setProducts((prev) =>
        prev.map((p) => {
          const orderedQty = cart
            .filter((c) => c.productId === p.id)
            .reduce((s, c) => s + c.quantity, 0);
          if (orderedQty === 0) return p;
          return {
            ...p,
            stock: Math.max(0, p.stock - orderedQty),
            soldCount: p.soldCount + orderedQty,
          };
        })
      );

      setCart([]);
      pushToast(`Đặt hàng thành công! Mã đơn #${order.id}`, 'success');
      return order;
    },
    [cart, products, pushToast]
  );

  const addProduct = useCallback(
    (newProduct: Omit<Product, 'id' | 'reviews'>) => {
      const created: Product = {
        ...newProduct,
        id: `p-custom-${Date.now()}`,
        reviews: [],
      };
      setProducts((prev) => [created, ...prev]);
      pushToast(`Đã thêm "${created.name}" vào kho hàng.`, 'success');
    },
    [pushToast]
  );

  const updateProduct = useCallback(
    (productId: string, patch: Partial<Product>) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, ...patch } : p))
      );
      pushToast('Đã cập nhật thông tin sản phẩm & tính lại điểm nổi bật.', 'success');
    },
    [pushToast]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCart((prev) => prev.filter((c) => c.productId !== productId));
      setWishlistIds((prev) => prev.filter((id) => id !== productId));
      setCompareIds((prev) => prev.filter((id) => id !== productId));
      pushToast('Đã xóa sản phẩm khỏi danh mục.', 'info');
    },
    [pushToast]
  );

  const resetCatalog = useCallback(() => {
    setProducts(INITIAL_PRODUCTS);
    setWeightsState(DEFAULT_FEATURED_WEIGHTS);
    pushToast('Đã khôi phục toàn bộ dữ liệu sản phẩm mẫu ban đầu.', 'info');
  }, [pushToast]);

  const addProductReview = useCallback(
    (productId: string, review: Omit<ProductReview, 'id' | 'date' | 'verified'>) => {
      const fullReview: ProductReview = {
        ...review,
        id: `rev-${Date.now()}`,
        date: new Date().toLocaleDateString('vi-VN'),
        verified: true,
      };
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const nextCount = p.reviewCount + 1;
          const nextRating =
            Math.round(((p.rating * p.reviewCount + review.rating) / nextCount) * 10) / 10;
          return {
            ...p,
            rating: Math.min(5, Math.max(1, nextRating)),
            reviewCount: nextCount,
            reviews: [fullReview, ...p.reviews],
          };
        })
      );
      pushToast('Cảm ơn bạn đã đánh giá! Điểm Bayesian đã được cập nhật.', 'success');
    },
    [pushToast]
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        scoredProducts,
        weights,
        setWeights,
        resetWeights,
        activeAlgorithm,
        setActiveAlgorithm,
        presentationMode,
        setPresentationMode,
        searchTrie,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlistIds,
        toggleWishlist,
        compareIds,
        toggleCompare,
        clearCompare,
        orders,
        placeOrder,
        recentlyViewedIds,
        recordProductView,
        addProduct,
        updateProduct,
        deleteProduct,
        resetCatalog,
        addProductReview,
        toasts,
        pushToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
