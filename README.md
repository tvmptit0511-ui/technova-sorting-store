# TechNova — Siêu thị Công nghệ & Hệ thống Sắp xếp Sản phẩm Nổi bật

Ứng dụng web thương mại điện tử đầy đủ nghiệp vụ, được xây dựng cho môn **Cấu trúc Dữ liệu & Giải thuật (`IT-301`)** với trọng tâm phân tích chuyên sâu bài toán **Xếp hạng & Sắp xếp Sản phẩm Nổi bật (Featured Product Ranking)**.

## Điểm nổi bật về Thuật toán (`src/algorithms/`)

Toàn bộ thuật toán được **tự cài đặt thuần bằng TypeScript** (không sử dụng `Array.prototype.sort`):

- **Bayesian Average Rating & Composite Scoring** ([`featuredScoring.ts`](src/algorithms/featuredScoring.ts)): Giải quyết bài toán "đánh giá ảo" (5.0★ với 3 lượt đánh giá không vượt mặt 4.9★ với 1.840 lượt) kết hợp sức bán thang Logarit, % giảm giá, suy giảm độ mới và hệ số tồn kho.
- **5 Thuật toán Sắp xếp** ([`sorting.ts`](src/algorithms/sorting.ts)):
  - **Top-K Min-Heap** — $O(n \log k)$ cho block *Top 8 Sản phẩm Nổi bật* trên Trang chủ.
  - **Merge Sort** — $O(n \log n)$, **Stable (Ổn định)**.
  - **Quick Sort** — Median-of-3 + 3-Way Partition.
  - **Heap Sort** — $O(n \log n)$ tại chỗ, bộ nhớ phụ $O(1)$.
  - **Insertion Sort** — $O(n^2)$ / $O(n)$ trên dữ liệu gần như đã sắp xếp.
- **Phòng Lab Sắp xếp 4 tab**: Chỉnh trọng số trực tiếp, Mô phỏng từng bước (Step-by-step Visualizer), Benchmark dữ liệu lớn **500 → 10.000 sản phẩm** ([`benchmark.ts`](src/algorithms/benchmark.ts)), và Chứng minh tính Ổn định trên các cặp sản phẩm đồng giá.
- **Cấu trúc dữ liệu phụ trợ**:
  - **Trie** ([`trie.ts`](src/algorithms/trie.ts)): Tìm kiếm gợi ý tiếng Việt không dấu $O(L)$.
  - **Binary Search** ([`binarySearch.ts`](src/algorithms/binarySearch.ts)): Lọc khoảng giá $O(\log n)$.
  - **LRU Cache** ([`lruCache.ts`](src/algorithms/lruCache.ts)): HashMap + Doubly Linked List $O(1)$ cho *Sản phẩm vừa xem*.

## Tính năng Web Thương mại Điện tử
- Trang chủ, Cửa hàng 24 sản phẩm công nghệ kèm ảnh studio lưu cục bộ (chạy 100% offline).
- Tìm kiếm thông minh, lọc đa tiêu chí, chi tiết sản phẩm + chọn phiên bản + gửi đánh giá trực tiếp.
- So sánh tối đa 3 sản phẩm, Yêu thích, Giỏ hàng + Mã giảm giá (`TECHNOVA10`, `SVPTIT500`, `FREESHIP200`), Thanh toán & Lịch sử đơn hàng.
- Trang Quản trị CRUD (thêm/xóa, mô phỏng hết hàng / tăng lượt bán tác động trực tiếp đến điểm nổi bật).
- Lưu trạng thái hoàn toàn bằng `localStorage` (không cần Database).

## Chạy dự án cục bộ

```bash
npm install
npm run dev
```

Chạy kiểm thử tự động toàn bộ thuật toán:

```bash
npm test
```

Xem kịch bản thuyết trình chi tiết tại [`docs/HUONG-DAN-THUYET-TRINH.md`](docs/HUONG-DAN-THUYET-TRINH.md).
