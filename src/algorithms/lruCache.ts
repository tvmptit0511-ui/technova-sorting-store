/**
 * LRU CACHE (Least Recently Used) cài đặt bằng HashMap + Doubly Linked List
 * - get(key): O(1)
 * - put(key, value): O(1)
 * Dùng cho tính năng "Sản phẩm vừa xem gần đây" (tối đa capacity sản phẩm).
 */
interface LRUNode<K, V> {
  key: K;
  value: V;
  prev: LRUNode<K, V> | null;
  next: LRUNode<K, V> | null;
}

export class LRUCache<K, V> {
  private readonly capacity: number;
  private readonly map = new Map<K, LRUNode<K, V>>();
  private head: LRUNode<K, V> | null = null; // Gần đây nhất (MRU)
  private tail: LRUNode<K, V> | null = null; // Lâu nhất (LRU - sẽ bị loại khi đầy)

  constructor(capacity = 6) {
    this.capacity = Math.max(1, capacity);
  }

  private moveToHead(node: LRUNode<K, V>): void {
    if (node === this.head) return;

    if (node.prev) node.prev.next = node.next;
    if (node.next) node.next.prev = node.prev;
    if (node === this.tail) this.tail = node.prev;

    node.prev = null;
    node.next = this.head;
    if (this.head) this.head.prev = node;
    this.head = node;
    if (!this.tail) this.tail = node;
  }

  public get(key: K): V | undefined {
    const node = this.map.get(key);
    if (!node) return undefined;
    this.moveToHead(node);
    return node.value;
  }

  public put(key: K, value: V): void {
    const existing = this.map.get(key);
    if (existing) {
      existing.value = value;
      this.moveToHead(existing);
      return;
    }

    const node: LRUNode<K, V> = {
      key,
      value,
      prev: null,
      next: this.head,
    };

    if (this.head) this.head.prev = node;
    this.head = node;
    if (!this.tail) this.tail = node;
    this.map.set(key, node);

    if (this.map.size > this.capacity && this.tail) {
      this.map.delete(this.tail.key);
      this.tail = this.tail.prev;
      if (this.tail) {
        this.tail.next = null;
      } else {
        this.head = null;
      }
    }
  }

  public entries(): V[] {
    const result: V[] = [];
    let cur = this.head;
    while (cur) {
      result.push(cur.value);
      cur = cur.next;
    }
    return result;
  }

  public keys(): K[] {
    const result: K[] = [];
    let cur = this.head;
    while (cur) {
      result.push(cur.key);
      cur = cur.next;
    }
    return result;
  }

  public size(): number {
    return this.map.size;
  }
}
