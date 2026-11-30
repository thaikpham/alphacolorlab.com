# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Người Việt dùng máy ảnh Sony Alpha (ZV-E10, A6400 dùng Legacy Menu; A7C II dùng New-gen Menu), phần lớn mới hoặc trung cấp. Họ muốn cài máy đúng, nạp bộ màu M1–M4 (Memory Recall) vào thẻ nhớ từ máy tính hoặc điện thoại, không phải bấm menu tay từng mục. Nhóm phụ: KOL chia sẻ bộ M1–M4, ảnh mẫu và túi đồ của mình. (Chủ dự án xác nhận 2026-11-20.)

## Product Purpose
Một trang tiếng Việt gom bốn app quanh chính bộ máy của người dùng: Alpha Console (tạo và ghi bộ M1–M4), Color Bank (công thức màu, bản mod PP riêng), Product Wiki (sản phẩm Sony), Blog (kiến thức, bài hướng dẫn menu). Thành công là người dùng cài xong máy và nạp được bộ màu đúng, không lỗi File Error trên máy.

## Positioning
Đọc và ghi file Memory Recall `.DAT` đúng từng byte cho từng mẫu máy, ghi thẳng vào thẻ nhớ (File System Access API); kiến thức tiếng Việt nối thành đồ thị quanh túi đồ của chính người dùng. (Chủ dự án xác nhận 2026-11-20.)

## Operating Context
- Người dùng mang máy ảnh và thẻ nhớ tới; Alpha Console chạy trong iframe `/console` (bản export web của App) để ghi thẻ trên Chrome/Edge máy tính.
- Tên menu theo đúng chữ trên máy; đối chiếu Help Guide chính thức của Sony.
- Máy bán ở Việt Nam mặc định PAL (`CAMPR0xP.DAT`).
- Không có tài khoản hay đăng nhập (gỡ 2026-11-20): mọi trang mở tự do, dữ liệu người dùng chỉ lưu trên máy.

## Capabilities and Constraints
- Next.js 16, React 19, Tailwind CSS v4. Không thêm thư viện UI, icon, đồ thị/3D hay motion.
- Token một nguồn: `design/tokens/tokens.json` → `npm run tokens`.
- Codec `.DAT` phải khớp từng byte với bản Python; không đổi khi chưa có file máy thật.
- Push lên `main` là deploy production (Cloudflare Workers Builds, Worker `alphacolorlab-web`).
- Không nhắc "giải mã" ở giao diện khách hàng.

## Brand Commitments
- Tên: alphacolorlab.com, Alpha Console. Logo trong `brand/`.
- Một màu nhấn cam Alpha; font Noto Sans tự host; chỉ giao diện sáng (giữ sau quyết định 2026-11-20).
- Giọng: tiếng Việt ngắn, hướng dẫn, không quảng cáo ("Khám phá ngay", "Mở khóa" bị cấm).

## Evidence on Hand
- Bộ preset `data/preset-sets.json`, bài viết `data/articles.json`, danh mục sản phẩm, file máy thật trong `test/fixtures/`.
- Không có testimonial, số liệu người dùng, báo chí: không được bịa.

## Product Principles
1. Máy của người dùng là trung tâm: đồ thị, danh sách, lối vào đều mở ở máy họ.
2. Đúng trước đẹp: file ghi ra phải chạy trên máy thật.
3. Một việc chính mỗi màn, một nút cam.
4. Chữ tiếng Việt ngắn, đúng tên menu trên máy.

## Accessibility & Inclusion
Vùng chạm ≥ 44px; chữ đọc được tối thiểu màu `secondary`; tương phản WCAG AA (kiểm trong `build.mjs`); mọi chuyển động có nhánh `prefers-reduced-motion`; kính có nhánh `prefers-reduced-transparency`. Xem ở 390, 840, 1440px.
