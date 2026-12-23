import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FEATURED_WEIGHTS,
  computeBayesianRating,
  scoreAllProducts,
} from './featuredScoring';
import {
  buildProductComparator,
  heapSort,
  insertionSort,
  mergeSort,
  quickSort,
  topKWithHeap,
} from './sorting';
import { ProductSearchTrie } from './trie';
import { filterByPriceRangeBinarySearch } from './binarySearch';
import { LRUCache } from './lruCache';
import { INITIAL_PRODUCTS } from '../data/products';

describe('Featured Scoring & Bayesian Rating', () => {
  it('ranks high-volume 4.8★ product higher in Bayesian rating than 5.0★ with 2 reviews', () => {
    const highVolume = computeBayesianRating(4.8, 1500, 4.5, 60);
    const tinySample = computeBayesianRating(5.0, 2, 4.5, 60);
    expect(highVolume).toBeGreaterThan(tinySample);
  });

  it('penalizes out-of-stock products in featured score', () => {
    const scored = scoreAllProducts(INITIAL_PRODUCTS, DEFAULT_FEATURED_WEIGHTS);
    const outOfStock = scored.find((p) => p.stock === 0);
    expect(outOfStock).toBeDefined();
    expect(outOfStock!.scoreBreakdown.stockMultiplier).toBeLessThan(1);
  });
});

describe('Sorting Algorithms Correctness & Stability', () => {
  const scored = scoreAllProducts(INITIAL_PRODUCTS, DEFAULT_FEATURED_WEIGHTS);
  const cmp = buildProductComparator('featured');

  it('produces identical total ordering across Merge, Quick, Heap, and Insertion Sort', () => {
    const m = mergeSort(scored, cmp, 'featured');
    const q = quickSort(scored, cmp, 'featured');
    const h = heapSort(scored, cmp, 'featured');
    const ins = insertionSort(scored, cmp, 'featured');

    const mScores = m.items.map((p) => p.featuredScore);
    const qScores = q.items.map((p) => p.featuredScore);
    const hScores = h.items.map((p) => p.featuredScore);
    const insScores = ins.items.map((p) => p.featuredScore);

    expect(qScores).toEqual(mScores);
    expect(hScores).toEqual(mScores);
    expect(insScores).toEqual(mScores);

    for (let i = 1; i < mScores.length; i++) {
      expect(mScores[i - 1]).toBeGreaterThanOrEqual(mScores[i]);
    }
  });

  it('Top-K Min-Heap returns the exact top K featured products in order', () => {
    const full = mergeSort(scored, cmp, 'featured').items;
    const top8 = topKWithHeap(scored, 8, cmp, 'featured');
    expect(top8.items).toHaveLength(8);
    expect(top8.items.map((p) => p.id)).toEqual(full.slice(0, 8).map((p) => p.id));
  });

  it('Merge Sort preserves relative order of equal keys (Stable)', () => {
    const items = [
      { id: '1', brand: 'Apple', tier: 2 },
      { id: '2', brand: 'ASUS', tier: 1 },
      { id: '3', brand: 'Apple', tier: 1 },
      { id: '4', brand: 'Samsung', tier: 2 },
      { id: '5', brand: 'Sony', tier: 1 },
    ];
    const sorted = mergeSort(items, (a, b) => a.tier - b.tier).items;
    const tier1 = sorted.filter((x) => x.tier === 1).map((x) => x.id);
    const tier2 = sorted.filter((x) => x.tier === 2).map((x) => x.id);
    expect(tier1).toEqual(['2', '3', '5']);
    expect(tier2).toEqual(['1', '4']);
  });
});

describe('Supporting Data Structures (Trie, Binary Search, LRU Cache)', () => {
  it('Trie supports accent-insensitive Vietnamese prefix search', () => {
    const trie = new ProductSearchTrie();
    trie.insert('Điện thoại iPhone 16 Pro Max', 'p1');
    trie.insert('Tai nghe Sony WH-1000XM5', 'p2');
    const res = trie.search('dien thoai iph');
    expect(res.productIds).toContain('p1');
    expect(res.productIds).not.toContain('p2');
  });

  it('Binary Search filters exact price bounds on sorted array', () => {
    const scored = scoreAllProducts(INITIAL_PRODUCTS, DEFAULT_FEATURED_WEIGHTS);
    const byPrice = mergeSort(scored, (a, b) => a.price - b.price, 'price-asc').items;
    const res = filterByPriceRangeBinarySearch(byPrice, 10_000_000, 25_000_000);
    expect(res.items.length).toBeGreaterThan(0);
    for (const p of res.items) {
      expect(p.price).toBeGreaterThanOrEqual(10_000_000);
      expect(p.price).toBeLessThanOrEqual(25_000_000);
    }
    expect(res.probes).toBeLessThanOrEqual(12);
  });

  it('LRU Cache keeps most recently accessed items and evicts oldest', () => {
    const cache = new LRUCache<string, string>(3);
    cache.put('a', 'A');
    cache.put('b', 'B');
    cache.put('c', 'C');
    cache.get('a'); // 'a' becomes MRU; 'b' becomes LRU
    cache.put('d', 'D'); // evicts 'b'
    expect(cache.keys()).toEqual(['d', 'a', 'c']);
  });
});
