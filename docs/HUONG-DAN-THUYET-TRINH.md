# Kịch bản Thuyết trình: TechNova — Hệ thống Sắp xếp Sản phẩm Nổi bật (CTDL & Giải thuật)

Tài liệu này giúp bạn trình bày mượt mà trong **7–10 phút** trước giảng viên, làm nổi bật chiều sâu thuật toán gắn với sản phẩm web thương mại thực tế.

---

## 1. Giới thiệu bài toán (1 phút)
- **Bối cảnh**: TechNova là một web bán đồ công nghệ đầy đủ tính năng (tìm kiếm, lọc, chi tiết, biến thể, so sánh, giỏ hàng, mã giảm giá, thanh toán, quản trị kho, lưu trên `localStorage`).
- **Trọng tâm chuyên sâu**: Bài toán **"Sắp xếp Sản phẩm Nổi bật" (Featured Product Ranking)** — không chỉ gọi hàm `Array.sort()` có sẵn mà tự cài đặt hoàn toàn trong thư mục `src/algorithms/`.

## 2. Trình diễn trực tiếp trên Web (5–6 phút)

### Bước A — Trang chủ & Bài toán Top-K (`HomeView`)
1. Chỉ vào mục **Top 8 Sản phẩm Nổi bật Nhất**.
2. Giải thích: Trong thực tế kho có $N = 10.000$ sản phẩm nhưng trang chủ chỉ hiển thị $K = 8$ sản phẩm nổi bật.
3. Bấm chuyển đổi giữa **`Top-K Min-Heap O(n log k)`** và **`Merge Sort O(n log n)`** ngay trên Trang chủ -> chỉ cho thầy thấy số phép so sánh giảm ngay lập tức.
4. Kéo xuống mục **Sản phẩm bạn vừa xem** -> giới thiệu ngắn cấu trúc **LRU Cache (`HashMap + Doubly Linked List`, $O(1)$)**.

### Bước B — Trang Cửa hàng & 5 Thuật toán Sắp xếp (`CatalogView`)
1. Gõ vào thanh tìm kiếm không dấu (vd: `"dien thoai iph"` hoặc `"tai nghe"`) -> chỉ vào badge **`Trie O(L)`** và số bước duyệt.
2. Chọn bộ lọc khoảng giá -> chỉ badge **`Binary Search O(log n)`** với số lần chia đôi (probes).
3. Chuyển lần lượt các nút thuật toán **`Merge Sort` → `Quick Sort` → `Heap Sort` → `Top-K Heap` → `Insertion Sort`** trên thanh công cụ để thầy thấy thông số thực thi live (`ms`, `so sánh`, `hoán đổi`, `Stable/Unstable`).

### Bước C — Đào sâu trong Phòng Lab Sắp xếp (`Lab Sắp xếp`) — *Phần ăn điểm cao nhất*
1. **Tab 1 — Công thức & Bayesian Average (`src/algorithms/featuredScoring.ts`)**:
   - Chỉ tình huống thực tế #1: **Hub Anker Prime (5.0★ nhưng chỉ 3 lượt đánh giá)** KHÔNG thể vượt mặt **iPhone 16 Pro Max (4.9★ với 1.840 lượt)** nhờ công thức:
     $$WR = \frac{v}{v+m}R + \frac{m}{v+m}C$$
   - Chỉ tình huống #2: **MacBook Pro 14" M4 Pro** dù đánh giá cao nhưng **tồn kho = 0** nên bị nhân hệ số $\times 0.55$, tự động nhường Top trang chủ cho hàng sẵn kho.
   - Kéo thử thanh trượt trọng số (`w1..w4` và `m`) để thầy thấy bảng xếp hạng biến đổi tức thì.
2. **Tab 2 — Mô phỏng từng bước (`VisualizerTab`)**:
   - Bấm **Chạy mô phỏng** với **Merge Sort** hoặc **Quick Sort** để chỉ rõ cơ chế chia-trộn / chọn chốt Pivot ngay trên 10 sản phẩm thật.
3. **Tab 3 — Benchmark 10.000 sản phẩm (`src/algorithms/benchmark.ts`)**:
   - Chọn **`N = 10.000`** + **`Ngẫu nhiên`** -> chứng minh **Top-K Min-Heap** giảm >60% phép so sánh so với sắp xếp toàn bộ.
   - Chuyển sang **`Gần như đã sắp xếp`** -> chỉ cho thầy thấy **Insertion Sort** đạt $O(n)$ nhanh bất ngờ (giải thích tại sao thực tế Python/JS dùng **TimSort** kết hợp Merge + Insertion!).
4. **Tab 4 — Chứng minh Tính Ổn định (`StabilityTab`)**:
   - Cho thầy xem các sản phẩm **đồng giá** (5.390.000đ, 6.890.000đ, 10.490.000đ...): **Merge Sort** giữ nguyên thứ tự Thương hiệu `A → Z`, còn **Heap Sort / Quick Sort** làm đảo lộn thứ tự.

### Bước D — Tương tác thực tế (`Admin` & `Giỏ hàng`)
1. Vào **Quản trị**, bấm **`Nhập 20`** cho MacBook Pro đang hết hàng (hoặc bấm `+500 bán` cho 1 sản phẩm) -> quay lại Trang chủ thấy sản phẩm lập tức nhảy hạng!
2. Mở chi tiết sản phẩm -> gửi 1 đánh giá mới hoặc đặt 1 đơn hàng -> số liệu cập nhật thật vào `localStorage`.

## 3. Cấu trúc mã nguồn cần mở khi thầy hỏi code
- `src/algorithms/featuredScoring.ts`: Bayesian Average & hàm chấm điểm tổng hợp $O(n)$.
- `src/algorithms/sorting.ts`: Tự cài đặt thuần **Merge Sort**, **Quick Sort (Median-of-3 + 3-Way Partition)**, **Heap Sort**, **Insertion Sort**, **Top-K Min-Heap**.
- `src/algorithms/benchmark.ts`: Sinh dữ liệu lớn có seed & đo hiệu năng.
- `src/algorithms/trie.ts`: Cây tiền tố tìm kiếm tiếng Việt không dấu.
- `src/algorithms/binarySearch.ts`: Tìm kiếm nhị phân Lower/Upper bound lọc giá.
- `src/algorithms/lruCache.ts`: HashMap + Doubly Linked List cho sản phẩm vừa xem.
- `src/algorithms/algorithms.test.ts`: Bộ unit test tự động kiểm chứng toàn bộ thuật toán (`npm test`).
