/**
 * TRIE (Cây Tiền Tố) hỗ trợ tìm kiếm Tiếng Việt không dấu
 * - Chèn một từ khóa độ dài L: O(L)
 * - Gợi ý tiền tố độ dài L: O(L + K) với K là số kết quả trả về
 */
export function normalizeVietnamese(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface TrieNode {
  children: Map<string, TrieNode>;
  productIds: Set<string>;
  isEnd: boolean;
}

function createNode(): TrieNode {
  return {
    children: new Map(),
    productIds: new Set(),
    isEnd: false,
  };
}

export class ProductSearchTrie {
  private root: TrieNode = createNode();

  public insert(text: string, productId: string): void {
    const normalized = normalizeVietnamese(text);
    if (!normalized) return;

    // Chèn cả cụm đầy đủ và từng từ riêng để tìm được cả "macbook" lẫn "m4"
    const tokens = new Set<string>([normalized, ...normalized.split(' ')]);
    for (const token of tokens) {
      if (token.length < 1) continue;
      let node = this.root;
      for (let i = 0; i < token.length; i++) {
        const ch = token[i];
        let next = node.children.get(ch);
        if (!next) {
          next = createNode();
          node.children.set(ch, next);
        }
        next.productIds.add(productId);
        node = next;
      }
      node.isEnd = true;
    }
  }

  public search(query: string): { productIds: string[]; steps: number } {
    const normalized = normalizeVietnamese(query);
    if (!normalized) return { productIds: [], steps: 0 };

    const words = normalized.split(' ').filter(Boolean);
    let totalSteps = 0;
    let intersected: Set<string> | null = null;

    for (const word of words) {
      let node: TrieNode | undefined = this.root;
      for (let i = 0; i < word.length; i++) {
        totalSteps++;
        node = node.children.get(word[i]);
        if (!node) {
          return { productIds: [], steps: totalSteps };
        }
      }
      if (intersected === null) {
        intersected = new Set(node.productIds);
      } else {
        const nextSet = new Set<string>();
        for (const id of intersected) {
          if (node.productIds.has(id)) nextSet.add(id);
        }
        intersected = nextSet;
      }
    }

    return {
      productIds: intersected ? Array.from(intersected) : [],
      steps: totalSteps,
    };
  }
}
