---
name: alphacolorlab.com
description: Trang tiếng Việt cài máy ảnh Sony, lấy đồ thị kiến thức làm lối đi chính. Giao diện sáng, chấm và khung lấy nét làm ngôn ngữ hình ảnh.
colors:
  bg: "#f2f2f7"
  card: "#ffffff"
  card-elevated: "#ffffff"
  label: "#0b0d12"
  secondary: "#4a5260"
  tertiary: "#7c8594"
  separator: "#e3e6eb"
  fill: "rgb(11 13 18 / 0.05)"
  fill-strong: "rgb(11 13 18 / 0.09)"
  accent: "#c2410c"
  on-accent: "#ffffff"
  accent-text: "#c2410c"
  app-colors: "#0789b0"
  app-wiki: "#0b9468"
  app-blog: "#5a55d6"
  warning: "#a84e00"
  success: "#127a3a"
  danger: "#c8261b"
  success-fill: "rgb(18 160 70 / 0.1)"
  warning-fill: "rgb(240 140 20 / 0.12)"
  danger-fill: "rgb(220 40 30 / 0.08)"
  google-blue: "#4285f4"
  google-red: "#ea4335"
  google-yellow: "#fbbc05"
  google-green: "#34a853"
typography:
  family: "Noto Sans (tự host, public/fonts)"
  footnote: "13px / 19px"
  subhead: "15px / 22px"
  callout: "16px / 24px"
  body: "17px / 27px"
  title3: "20px / 28px"
  title2: "24px / 32px, -0.01em"
  title: "clamp(28px, 4vw, 40px) / 1.12, -0.03em"
  display: "clamp(40px, 7vw, 76px) / 1.02, -0.045em"
rounded:
  card: "24px"
  control: "14px"
  badge: "8px"
  sheet: "32px"
shadow:
  card: "0 0 0 1px rgb(11 13 18 / 0.06), 0 1px 2px rgb(11 13 18 / 0.04)"
  thumb: "0 0 0 1px rgb(11 13 18 / 0.08), 0 2px 6px rgb(11 13 18 / 0.12)"
  floating: "0 12px 32px rgb(11 13 18 / 0.14), 0 2px 6px rgb(11 13 18 / 0.08)"
size:
  control: "44px (web) / 50px (app)"
spacing:
  toolbarGroup: "12px"
motion:
  spring:
    snappy: { response: 0.3, dampingFraction: 0.86 }
    smooth: { response: 0.45, dampingFraction: 1.0 }
    bouncy: { response: 0.5, dampingFraction: 0.72 }
    sheet: { response: 0.42, dampingFraction: 0.9 }
    morph: { response: 0.38, dampingFraction: 0.82 }
  duration:
    micro: "120ms"
    short: "200ms"
    medium: "320ms"
    long: "480ms"
    glassTint: "180ms"
    ambient: "6000ms"
  press:
    button: 0.96
    card: 0.98
  stagger:
    step: "30ms"
    maxItems: 8
    maxTotal: "240ms"
material:
  glass:
    regular:
      blur: 24
      saturate: 180
      light: { tint: "rgb(255 255 255 / 0.8)", rim: "rgb(255 255 255 / 0.9)", hairline: "rgb(11 13 18 / 0.08)", scrim: "rgb(0 0 0 / 0)" }
      dark: { tint: "rgb(28 28 30 / 0.8)", rim: "rgb(255 255 255 / 0.2)", hairline: "rgb(255 255 255 / 0.14)", scrim: "rgb(0 0 0 / 0.5)" }
    clear:
      blur: 16
      saturate: 150
      light: { tint: "rgb(255 255 255 / 0.78)", rim: "rgb(255 255 255 / 0.9)", hairline: "rgb(11 13 18 / 0.08)", scrim: "rgb(0 0 0 / 0)" }
      dark: { tint: "rgb(28 28 30 / 0.78)", rim: "rgb(255 255 255 / 0.2)", hairline: "rgb(255 255 255 / 0.14)", scrim: "rgb(0 0 0 / 0.5)" }
    prominent:
      blur: 24
      saturate: 180
      light: { tint: "rgb(194 65 12 / 0.92)", rim: "rgb(255 255 255 / 0.35)", hairline: "rgb(255 255 255 / 0.12)", scrim: "rgb(0 0 0 / 0)" }
      dark: { tint: "rgb(194 65 12 / 0.92)", rim: "rgb(255 255 255 / 0.3)", hairline: "rgb(255 255 255 / 0.14)", scrim: "rgb(0 0 0 / 0.5)" }
---

# Design System: alphacolorlab.com

> Nguồn token duy nhất: `design/tokens/tokens.json`. `npm run tokens` ghi khối `@theme` sáng vào `app/globals.css` (giữa `/* tokens:start */` và `/* tokens:end */`) và ghi `design/tokens/out/`; không sửa tay khối đó. File này mô tả token và luật dùng, không được kiểm tự động: khi đổi token, sửa cả frontmatter và bảng dưới đây. Kiểm tra: `npm run check:design` (chạy trước mỗi `npm run build`, báo lỗi nếu khối trong `globals.css` không khớp kết quả `npm run tokens`).

## Overview

**Creative North Star: "Kính ngắm trong studio"**

Người dùng mang máy ảnh của họ tới, và trang dựng quanh chính bộ máy đó. Mọi nội dung (bước cài, công thức màu, sản phẩm, bài viết) là một nút trong đồ thị; người dùng đi bằng cách chọn nút, không phải đọc danh sách dài. Hình ảnh mượn từ kính ngắm máy Sony: chấm, khung lấy nét bốn góc, bộ đếm số khung. Nền sáng như bàn studio, chữ gần đen, một màu cam Alpha làm tín hiệu.

Chỉ có giao diện sáng. Không có chế độ tối.

**Key Characteristics:**
- Landing "/": không có thanh điều hướng, không tiêu đề trang hiển thị (chỉ `h1` cho trình đọc màn hình). Nút cài đặt luôn ở góc trên phải mọi màn, kể cả landing (một nút cố định, đặt một lần trong `Landing.tsx`). Một trang cuộn gồm ba màn (quyết định của chủ dự án 2026-11-19: bỏ "không cuộn trang" và bỏ flow 3 bước; 2026-12-28 thêm màn ba lối theo nhu cầu): màn 1 giới thiệu, màn 2 "Bạn đang cần gì?" (`LandingNeeds`), màn 3 đồ thị tổng hợp (`LandingGraph`, `allGraph()`, `controls={false}`) toàn màn hình. Đồ thị là lớp cố định dưới cả trang: chưa tới màn 3 thì zoom gần làm nền (`1.3 ** 3`), tới màn 3 (`data-graph="on"` trên `.landing-page`) thì lùi về vừa khung.
- Màn 1, giới thiệu: nền `bg-card/85` phủ trên đồ thị (lớp `.intro-overlay`, trắng 85% và 30% cuối trong dần, nay ở màn 2), nội dung nằm giữa màn: tiêu đề "alphacolorlab.com" với chữ "color" tô dải màu Alpha + 3 app chạy và đổi sắc (`.hue-text`), 2 câu giới thiệu chung cho mọi máy Sony Alpha (`landing.intro.lines`, xuống hàng cố định từ md, không nêu tên mẫu máy), quầng trắng `.intro-glow` và viền chữ `.over-graph`; dưới nội dung là nút cam "Bắt đầu" (`landing.start`, nút cam duy nhất tới hết màn 2) cuộn mượt xuống màn 2. Glow, gradient chữ và lớp phủ trong suốt ở đây là ngoại lệ người dùng yêu cầu (2026-11-10), chỉ ở landing; mọi chuyển động tắt khi `prefers-reduced-motion`.
- Màn 2, ba lối theo nhu cầu (`LandingNeeds`, `min-h-dvh`, chữ ở `landing.needs`): `h2` ở giữa rồi **một** thẻ `rounded-card bg-card shadow-card` rộng `max-w-3xl`. Dưới md là ba hàng `divide-y` (ảnh 3:2 `w-28 rounded-badge` bên trái), từ md là ba cột ngăn bằng viền `separator` (ảnh 3:2 tràn mép thẻ). Mỗi lối là một ảnh, một tên `text-callout font-semibold` và mũi tên; không icon, không dòng chữ phụ. "Tôi vừa có máy" mở danh sách máy ngay trong thẻ (`aria-expanded`, chip `h-11 rounded-full bg-fill`, 3 cột, từ sm 4 cột). Dưới thẻ là nút "Xem đồ thị" (`h-11 rounded-full bg-card shadow-thumb`), không cam.
- Màn 3, đồ thị: vừa khung, đã lọc theo túi đồ. Chú giải 3 app ở trên trái; nút cài đặt (viên tròn `bg-card shadow-thumb`, cùng menu như ở các app, cố định ở `Landing.tsx` cho cả trang) sát góc trên phải, bên trái nó là kính lúp và nút chế độ xem (dưới sm hai nút này xuống hàng thứ hai vì chú giải chiếm bề ngang, nút cài đặt vẫn ở hàng đầu); ô tìm (`SearchField`, ô tìm duy nhất của landing; mở là con trỏ vào luôn, Esc để đóng) mở ra ngay dưới hai nút đó. Nút chế độ xem (icon khung bốn góc + dot meter 3 chấm) xoay vòng 3 chế độ: (1) toàn bộ đồ thị vừa khung, (2) phóng to 1.6 lần, (3) chỉ một app vừa khung (app xem gần nhất, chưa xem app nào thì Color Bank). Chế độ 3 chính là lọc theo app của chú giải: bấm một app ở chú giải cũng vào chế độ 3, bấm lại app đó thì về chế độ 1. Đang chọn nút hoặc đã zoom tay thì lần bấm đầu chỉ đưa về chế độ xem hiện tại. Mặt nút cao 32px `bg-card shadow-thumb`, vùng chạm 44px. Khi chờ, mỗi app chỉ hiện nhãn 4 nút chính nhiều liên kết nhất (2 ở màn hẹp hơn 640px; `quietLabels`). Các nút của đồ thị ẩn khi chưa tới màn 3 (`.landing-page:not([data-graph="on"]) .graph-legend`).
- Cá nhân hóa theo túi đồ: nút cam của landing khi túi đã lưu có món là "Tối ưu nội dung và Truy cập". Segmented "Của tôi / Tất cả" (`PersonalToggle`): ở đầu danh sách Color Bank (giáo trình Blog không lọc) (Product Wiki không lọc, luôn hiện đủ sản phẩm) là rãnh `bg-fill` núm `bg-card shadow-thumb` kèm nút "i". Trên đồ thị không có nút riêng: bật tắt bằng hàng "Nội dung" trong menu cài đặt. Đồ thị ở màn 3 của landing mở ở "Của tôi" (lần đầu tới màn 3 mỗi lần tải trang thì bỏ lựa chọn "Tất cả" đã lưu, `resetPersonalOff`). Menu cài đặt có thêm một hàng "Nội dung hiển thị" cùng kiểu hàng Danh sách/Lưới (nhãn trái, hai núm chữ `rounded-badge` trong rãnh `bg-fill rounded-control`), hiện khi túi có món kể cả khi chưa từng bật.
- Nút cam của landing (`EnterLink`, nút cam duy nhất của màn 3, góc dưới phải): đích là app đang chọn ở chú giải, chưa chọn thì Blog. Chữ đổi theo người dùng: túi đã lưu có món thì "Tối ưu nội dung và Truy cập" (bấm thì bật cá nhân hóa); túi trống thì "Mở <app>".
- Không có tài khoản (gỡ 2026-11-20): không đăng nhập, không bình luận, không KOL. Mọi trang, kể cả landing, mở tự do. Góc trên phải là nút cài đặt (bánh răng, `SettingsButton`), không avatar. `/admin` và `/admin/decode` chỉ chạy khi `npm run dev` (production 404).
- Mỗi app là danh sách 2 cột: index bên trái, nội dung chi tiết bên phải (`SplitLayout`), trừ `/wiki` khi ở Lưới (mặc định, xem "Lưới index"). Blog luôn 2 cột (cây giáo trình trái, nội dung phải).
- Đồ thị của từng app còn là trang riêng `/do-thi/[app]`, mở từ menu cài đặt ("Xem đồ thị"). Mọi đồ thị cùng kiểu, cùng chức năng (một component `Constellation`).
- Nền `bg` trắng lạnh, thẻ `card` trắng có viền tóc. Không gradient, không phát sáng. Ngoại lệ: glow và gradient chữ của màn 1 landing (xem trên).
- Một màu nhấn `accent` (cam Alpha) cho hành động chính, trạng thái chọn và focus. Chữ trên nền cam là `on-accent` (trắng, 5.2:1 trên `accent`).
- Mỗi app một màu nhận diện (`app-*`), chỉ dùng cho nút đồ thị và chấm nhận diện. Không làm nền nút.
- Noto Sans là font duy nhất, tự host, chạy offline.
- Chuyển động mềm, dùng spring từ token (`design/living-glass.md`, mục M). Khi `prefers-reduced-motion`: bỏ dịch chuyển và co giãn, giữ đổi màu và độ mờ ngắn (≤ 200ms) để vẫn thấy trạng thái đổi.

## Colors

| Token | Giá trị | Dùng cho |
|---|---|---|
| `bg` | #f2f2f7 | Nền trang, sân khấu đồ thị |
| `card` | #ffffff | Thẻ, thanh điều hướng, hộp thoại |
| `label` | #0b0d12 | Chữ chính, nhãn trên đồ thị |
| `secondary` | #4a5260 | Chữ phụ (7.9:1 trên card) |
| `tertiary` | #7c8594 | Chỉ trang trí: nút lá trên đồ thị, chấm trống, icon mờ. Không dùng cho chữ |
| `separator` | #e3e6eb | Đường kẻ, viền ô |
| `fill` / `fill-strong` | đen 5% / 9% | Chip, rãnh segmented, nền nút phụ / hover |
| `accent` | #c2410c | Nền nút chính, chấm tín hiệu, khung chọn, vòng focus |
| `on-accent` | #ffffff | Chữ và icon trên nền `accent` (5.2:1) |
| `accent-text` | #c2410c | Chữ và link màu nhấn trên nền sáng (5.2:1 trên card, 4.6:1 trên bg) |
| `app-colors` / `app-wiki` / `app-blog` | xanh lục lam / xanh lá / chàm | Nút chính trên đồ thị của app, chấm cạnh tên app. ≥3:1 trên bg |
| `warning`, `success`, `danger` (+ `-fill`) | | Ghi chú cảnh báo, trạng thái, lỗi |
| `google-blue` / `google-red` / `google-yellow` / `google-green` | #4285f4 / #ea4335 / #fbbc05 / #34a853 | Thương hiệu Google. Hiện không còn chỗ dùng (không còn đăng nhập Google). Không dùng cho nút, chữ hay trạng thái |

Tokens có giá trị `dark` trong `design/tokens/tokens.json` (mọi màu và `material.glass.*.dark` trong frontmatter) không được ghi ra CSS: khối `@theme` chỉ có giá trị sáng, và Web không có chế độ tối. Đây là drift chưa giải quyết, không phải luật cho Web; bảng trên là giá trị sáng đang chạy.

### Named Rules
- **Một nút cam mỗi màn.** Hành động chính duy nhất dùng `bg-accent text-on-accent`. Nút phụ dùng `bg-fill text-label`.
- **Màu app không phải màu nút.** `app-*` chỉ vẽ chấm và nút đồ thị.
- **Không chữ xám nhạt.** Chữ đọc được tối thiểu là `secondary`. Người dùng đã phản ánh chữ xám nhạt khó đọc.
- **Màu Google chỉ cho thương hiệu Google.** `google-*` chỉ dành cho logo Google; hiện không còn chỗ dùng.

## Typography

Noto Sans biến thiên 100–900 (SIL OFL), file ở `public/fonts`, `@font-face` trong `app/globals.css`, preload bản Latin và tiếng Việt trong `app/layout.tsx`. `unicode-range` của bản latin-ext không được chồng lên bản tiếng Việt (ă đ ĩ ũ ơ ư, U+1EA0–1EF9, ₫): bản khai báo sau được thử trước, chồng lên thì mọi trang tải thêm 168 KB (`test/fontRanges.test.ts`).

| Vai trò | Utility | Độ đậm |
|---|---|---|
| Tiêu đề lớn | `text-display` | `font-light` (300), tracking âm sẵn trong token |
| Tiêu đề trang | `text-title` | `font-normal` |
| Tiêu đề nhóm | `text-title3` | `font-medium` |
| Đề mục bài viết | `text-title2` | `font-semibold` |
| Nội dung | `text-body` | `font-normal` |
| Nhãn, nút | `text-subhead`, `text-callout` | `font-semibold` |
| Chú thích | `text-footnote` | `font-medium` |

### Named Rules
- Tiêu đề lớn nét mảnh, nội dung nét thường. Không dùng nét 200 trở xuống cho chữ đọc.
- Số đếm (3/6, bước 04) dùng `tabular-nums`.
- Không viết hoa toàn bộ, không eyebrow trên tiêu đề.

## Layout

- Từ `lg`: chỉ có thanh điều hướng dọc bên trái (`w-sidebar`): logo, tìm kiếm, 3 app, rồi index của app đang mở. Không có thanh trên cùng. Nút cài đặt luôn ở góc trên phải mọi màn; có thanh dọc thì nó là nút cố định `fixed top-4 right-4` (z-50, cùng menu), không nằm trong thanh, và lề phải `--spacing-avatar-gutter` (4.5rem) của `#main-content` giữ chỗ cho nó. Dưới `lg` (điện thoại, máy gập, tablet dọc): chỉ có thanh trên cùng `h-14`; đổi app bằng nút launcher, không có thanh tab ở đáy (bỏ 2026-11-16).
- Mỗi app: master–detail (`SplitLayout`) ở md+; điện thoại thấy danh sách, chọn mục thì sang trang chi tiết.
- Trang đồ thị `/do-thi/[app]`: sân khấu full chiều rộng, cao `h-stage` ở lg+, `h-stage-phone` dưới lg (trừ thanh trên cùng và vùng an toàn đáy). Mở từ trang chi tiết thì đồ thị chọn sẵn đúng nút của trang đó (`?n=<id>`, id = đoạn cuối URL).
- Trang danh sách của app khi chưa chọn mục nào: cột phải để trống (chỉ có `h1` cho trình đọc màn hình), không lời nhắc "Chọn một…". Riêng `/blog` cột phải là trang tổng quan giáo trình (xem "Giáo trình Blog"). Khi Lưới ở `/wiki` (xem "Lưới index") không có cột phải: header và lưới thẻ nằm trong luồng trang.
- Ghi chú kiến thức trải hết cột phải, lề trong `px-4 sm:px-6 md:px-8 xl:px-12`; không giới hạn `max-w-2xl`. Bài viết (`/blog/[id]`, cùng lề trong) có biên an toàn bên phải (chủ trang, 2026-11-16): cột đọc gồm thân bài, liên kết liên quan, nguồn và bình luận rộng tối đa `max-w-article` (52rem, token `--container-article`), căn trái sát mục lục; phần còn lại bên phải để trống, không đặt gì vào đó. Trang bài viết rộng tối đa `max-w-article-page` (90rem, token `--container-article-page`) và căn giữa khi màn rộng hơn: ở 1440px (Lưới) biên phải bằng đúng cột mục lục cộng khoảng cách (16rem), bài nằm cân giữa hai bên; hẹp hơn thì biên phải thu dần về 0, cột đọc không hẹp lại trước khi biên hết. Tiêu đề, mô tả và nhãn đầu trang không bị giới hạn bởi cột đọc. Bài blog có mục lục: khung `@container` đủ `@3xl` (48rem) thì mục lục là cột trái `14rem`, dính (`@3xl:sticky`, `top-navbar` từ token `--spacing-navbar`: 3.5rem dưới thanh h-14, 0 ở lg+ khi không có thanh; cao `max-h-split`, tự cuộn). Dưới `@3xl` mục lục ẩn; liên kết liên quan đặt sau bài, trước nguồn. Mục lục là danh sách liên kết thuần: không nền, không viền, không bóng. Nhãn `Trong bài` là `text-footnote font-medium text-label`; mỗi dòng là `text-subhead` thu về cỡ footnote bằng `.toc-row` (`app/globals.css`, scale 13/15) màu `secondary`. Mục lục theo vị trí đọc như bánh xe chọn của iPhone: dòng đang đọc (`ArticleToc`; chỉ số từ `activeIndex` trong `lib/tocSpy.ts`, tức đề mục cuối cùng đã qua vạch 30% chiều cao khung nhìn, tối thiểu 120px) hiện `text-subhead` màu `label`, đậm 500, có `aria-current="location"`; hai dòng cạnh (`data-near` 1 và 2) co nhẹ và nhạt dần về `secondary`; các dòng xa là `data-near="3"`; trước đề mục đầu không dòng nào sáng. Khung mục lục cuộn để giữ dòng đang đọc ở giữa; cỡ, màu và độ đậm chuyển trong 0.35s `ease-ios`, tắt khi `prefers-reduced-motion`. Dòng xa nhất dừng ở `secondary`, không nhạt hơn (chữ đọc được). Hover và focus bàn phím chuyển `text-label`, `min-h-9` (36px), chạm `pointer-coarse:min-h-11` (44px), thẳng hàng với nhãn. Nhãn dòng lấy từ `toc` của khối `h` (tối đa `tocMax` ký tự, không kết thúc bằng dấu câu); không có `toc` thì dùng tiêu đề đầy đủ, dài tối đa hai dòng. Cột trái hiện từ khoảng 832px viewport ở Lưới (có thanh trên cùng), khoảng 1200px ở Danh sách (có thanh dọc, lg; `main` còn `md:px-6`). Đề mục `scroll-mt-20`; `prefers-reduced-motion` tắt cuộn mượt. Đề mục bài viết là `text-title2 font-semibold`, cách trên `pt-10`; khối `h` có thể kèm `icon` (tên trong `headingIcons`), vẽ bởi `ArticleIcon` (SVG 24px nét 1.5px, `text-accent-text`, đặt trước chữ, không nền, không khung). Nhãn câu hỏi thường gặp dùng cùng kiểu, với icon `question`. Khối `steps` là một thẻ `rounded-card bg-card shadow-card divide-y divide-separator` gồm `ol`: cột số `w-6` `text-footnote font-semibold text-secondary`, nội dung `text-body text-label`, dòng «Kiểm:» `text-footnote` (nhãn `font-medium text-label`, nội dung `text-secondary`); chú thích dưới thẻ như bảng, không cuộn ngang.
- Trang sản phẩm (Product Wiki): một cột duy nhất trải hết cột phải: tên, tóm tắt, ảnh (khung `aspect-[21/9]` từ sm), thông số, bài nhắc đến, thanh chia sẻ.
- Hộp thoại (`.dialog-sheet`, `app/globals.css`): dưới `40rem` (640px) là sheet trượt từ đáy, góc trên `rounded-sheet`, cao tối đa `90dvh`, mở bằng spring `sheet`; từ `40rem` là khung giữa, phóng nhẹ và mờ dần. Reduce Motion chỉ còn mờ.
- Xem ở 390px, 840px, 1440px.

## Elevation & Depth

Ba mức: `shadow-card` (viền tóc + bóng 1–2px) cho thẻ; `shadow-thumb` cho núm segmented; `shadow-floating` cho lớp nổi (chỉ đi cùng kính). Không bóng màu, không glow tỏa ra ngoài.

**Kính (Living Glass, 2026-11-20, `design/living-glass.md`):** chỉ ở lớp điều hướng và lớp nổi (thanh trên, thanh dọc, menu cài đặt, popover, gợi ý tìm kiếm, dialog, nút nổi trên đồ thị). Nội dung luôn đặc. Kính có viền sáng chức năng 1px ở mép trên (Contour rim), không glow, không gradient trang trí. Ba biến thể: `glass` (regular: thanh, menu, popover, dialog), `glass-clear` (nút nổi trên đồ thị và ảnh), và `--glass-prominent-*` (nút chính trên kính, chữ `on-accent`). Web chỉ có hai utility `glass` và `glass-clear`; prominent là token không có utility và không có chỗ dùng trên Web. `glassProminent` là API của App. Scrim tối nằm dưới tint chỉ ở dark; light không có scrim. `prefers-reduced-transparency` và trình duyệt không có `backdrop-filter` → nền đặc `card`. Chữ trên kính đạt 4.5:1 ở trường hợp xấu nhất (kiểm trong `build.mjs`).

## Shapes

`rounded-card` 24px cho thẻ và sân khấu; `rounded-control` 14px cho ô nhập; `rounded-full` cho nút, chip, segmented; `rounded-badge` 8px cho nhãn nhỏ; `rounded-sheet` 32px cho góc ngoài của sheet và dialog kính (chỉ góc trên của sheet dưới 640px).

## Components

### Constellation (signature)
`app/components/Constellation.tsx`. Đồ thị 3D vẽ trên canvas, dữ liệu từ `lib/appGraphs.ts`, kiểu ở `lib/constellation.ts`.
- Đồ thị luôn tràn viền: không thẻ, không bo góc, không bóng, không khung bao quanh. Bố cục 3D trải đều các nút trong khối cầu (`lib/layout3d.ts`) để thoáng mắt: lực hút về tâm đủ mạnh (`CENTER` 0.1) để mật độ đều khắp khối, không lõi dày rìa thưa; `test/layout3d.test.ts` giữ mức đều này cho đồ thị tổng hợp.
- Chú giải màu (`legend`, chỉ đồ thị tổng hợp ở landing): một viên `bg-card shadow-thumb` ở góc trên trái, 4 nút chấm màu + tên app (hàng ngang từ sm, lưới 2×2 dưới sm, cao 44px, `aria-pressed`). Bấm một app thì nút và cạnh ngoài app đó mờ còn 12%/8%, nhãn chỉ còn của app đó, camera bay tới tâm cụm nút của app và zoom vừa khung riêng cụm đó (phần mờ có thể tràn ra ngoài khung); bấm lại để bỏ và về toàn cảnh. Không làm dừng trạng thái chờ. App đang lọc nằm trong URL (`?app=wiki`), mở link là thấy đúng trạng thái.
- Tâm của chế độ xem: camera lúc chờ luôn đặt ở tâm các nút màu (nút chính), đang lọc theo app thì tâm nút màu của app đó; đồ thị xoay và zoom quanh tâm này ở mọi mức. Áp cho mọi đồ thị.
- Nút là chấm. Nút chính mang màu app; nút lá màu `tertiary`; nút trong túi đồ của người dùng có vòng chấm ngoài.
- Cạnh là đường chấm cong nhẹ, màu `tertiary` (độ đậm 55%); cạnh của nút đang chọn mang màu app.
- Tín hiệu: chấm sáng có đuôi chạy dọc liên kết giữa hai nút như xung thần kinh, chiều và màu ngẫu nhiên trong bảng màu (`accent`, `app-*`). Đang chọn nút thì phần lớn tín hiệu chạy trên liên kết của nút đó.
- Phối cảnh thật: chấm, nét cạnh và cỡ chữ tỉ lệ với độ sâu (`depthScale`, `depthFog`, `depthFont` trong `lib/constellationView.ts`). Khi xoay, nút tới gần to và đậm lên, đi xa nhỏ và nhạt dần (chấm, cạnh và chữ cùng một độ đậm theo độ sâu: mặt sau khối ~30%, giữa ~60%, mặt trước 100%; người dùng chọn chữ xa nhạt dần cho giống thật; nút đang chọn và nút kề luôn đậm 100%). Vẽ từ xa tới gần.
- Nhãn chữ thường, nét thường (400): 13px ở độ sâu giữa, 11–17px theo độ sâu (làm tròn 0.5px); nút đang chọn cố định 15px. Nhãn chồng nhau thì chỉ vẽ nhãn ưu tiên hơn (nút chọn, nút kề, nút chính, túi đồ, rồi nút gần camera; `selectLabelsToRender` trong `lib/constellationView.ts`).
- Trạng thái chờ: mới mở, đồ thị tự xoay chậm quanh trục đứng như trái đất và luôn vừa khung. Hết khi người dùng chạm, kéo, lăn để zoom, bấm phím, tìm hay chọn nút. Góc dưới phải chỉ có hai nút zoom nhỏ (mặt 32px, vùng chạm 44px), không có nút Toàn cảnh. Đồ thị tổng hợp ở landing tắt hai nút này (`controls={false}`). Bố cục đã được cho lực dàn lại một nhịp lúc build nên mở ra là cân. Không tự chọn nút nào, trừ khi URL có `?n=`. Bỏ chọn (bấm nền, Esc) thì về toàn cảnh và xoay lại.
- Chỉ dẫn lần đầu: đồ thị lớn hiện một viên chỉ dẫn ở đáy ("Bấm một nút để chọn, bấm lần nữa để mở", bản cảm ứng dùng "Chạm"), tắt ở lần tương tác đầu và nhớ trong `localStorage` (`graph-hint-seen-<app>`).
- Chọn nút: nút bay về giữa, khung lấy nét bốn góc khóa vào nút, các nút nối với nó xếp thành vòng đều, phần còn lại lùi ra và mờ còn 12%.
- Bấm (hoặc chạm) lần hai vào nút đang chọn thì mở trang. Rê chuột lên nút đang chọn hiện chỉ dẫn "Bấm lần nữa để mở"; trên màn cảm ứng chỉ dẫn hiện ngay sau lần chạm đầu.
- Kéo nền để xoay, kéo nút để dời, lăn chuột hoặc hai ngón để zoom. Bấm nền để về toàn cảnh.
- Trang chứa đồ thị mà cuộn được: lăn chuột để cuộn trang, Ctrl/⌘ + lăn hoặc chụm trackpad để zoom; trên cảm ứng vuốt dọc cuộn trang, vuốt ngang xoay. Landing (hai màn cuộn được) thì lăn chuột cuộn trang kể cả trên đồ thị, Ctrl/⌘ + lăn để zoom. `/do-thi/[app]` không cuộn nên lăn chuột là zoom.
- Các nút đung đưa rất nhẹ; tắt khi `prefers-reduced-motion`, dừng vẽ khi khuất màn hình.
- Máy chậm (lần vẽ đầu hoặc trung bình trượt quá 12 ms, `SLOW_MS`): không bật tự xoay, đung đưa, tín hiệu và không đặt hẹn nào sau khi vẽ. Đồ thị đứng yên, chỉ vẽ lại khi chạm, lăn, tìm, lọc hoặc đổi cỡ. Máy nhanh giữ chuyển động.
- Tìm nút bằng thanh tìm kiếm chung trên thanh điều hướng (nhóm gợi ý "Trên đồ thị").
- Bàn phím: canvas nhận Tab, mũi tên đi qua các nút kề, Enter chọn rồi mở, Esc về toàn cảnh. Có vùng `aria-live` đọc nút đang chọn.
- Màu đọc từ biến CSS `--color-*`, không viết cứng trong component.

### AF bracket (khung lấy nét)
Bốn góc vuông mảnh, như khung theo dõi lấy nét trên máy Sony. Chỉ dùng cho nút đang chọn trên đồ thị. Avatar trên khung hồ sơ (`ProfileShell`) là hình tròn, không có khung này. Không bao quanh cả đồ thị, không dùng như trang trí ở chỗ khác.

### Dot meter
Hàng chấm đếm theo bước hoặc tiến độ, chấm đầy màu `accent`, chấm trống `separator`, kèm số dạng `tabular-nums`. Túi đồ không dùng (không giới hạn số món). Đang dùng ở trang chặng của giáo trình (`PathSteps`): hàng chấm và số bài đã học, rồi một thẻ; cả hàng là liên kết tới bài, đầu hàng là vòng tròn số thứ tự (thành dấu kiểm `bg-success-fill text-success` khi đạt quiz, `LearnedCircle`); bài đánh dấu từ trước khi có quiz thêm dòng `text-accent-text` "Làm quiz để xác nhận đã học". Đọc thêm và Thuật ngữ dùng cùng thẻ, vòng tròn không số là nút tự đánh dấu (vùng chạm 56px), không hàng chấm. Đầu `/blog` là thẻ tiến độ chung: một vạch `h-1.5` mỗi bài chính, nhóm theo chặng (vạch cam khi đã học, `separator` khi chưa), kèm nút "Học tiếp".

### Giáo trình Blog
Blog luôn 2 cột (chủ trang, 2026-12-22). Cột trái (`CourseTree`) là cây giáo trình: thẻ tiến độ gọn (nút "Học tiếp" cam dưới md vì cột trái là cả màn, `bg-fill` từ md), rồi danh sách 9 chặng `space-y-1`. Hàng chặng: tên `text-subhead font-semibold` (dẫn tới trang chặng) và `x/y` `tabular-nums`, nút mũi tên 44px bên phải xoay 90° khi mở. Mở ra: lùi `ml-3 border-l border-separator pl-2`, bài chính có vòng tròn số (`LearnedCircle`, thành dấu kiểm khi đã học), rồi nhãn `text-footnote` "Đọc thêm", "Thuật ngữ" với vòng trống; mỗi hàng `min-h-11 rounded-control`, hover và đang đọc là `bg-fill` (đang đọc thêm `font-semibold`). Cột phải của `/blog` (`CourseOverview`, md+): `h1` `text-display font-light`, thẻ tiến độ với nút cam duy nhất của màn, rồi lưới thẻ chặng 1 cột, 2 từ lg, 3 từ 2xl: ảnh 3:2 (ảnh đầu bài chính đầu tiên có ảnh), tên chặng `text-callout font-semibold`, hàng vạch tiến độ của chặng và "Đã học x/y bài" sát đáy. Cuối thân bài và ghi chú của giáo trình là mục "Giáo trình" (`CourseNav`): một thẻ gồm hàng đã học (bài chính: dẫn lên quiz khi chưa đạt; Đọc thêm và Thuật ngữ: nút tự đánh dấu), hàng bài tiếp, hàng chặng (nút xám, không cam). Đầu bài có ô "Cần biết trước" (`Prerequisites`): nhãn `text-footnote font-semibold text-secondary` trên một thẻ, mỗi hàng là `LearnedCircle`, tên bài và mũi tên; bài không cần gì trước thì không có ô này. Trang chặng mở đầu bằng thẻ ba dòng "Học xong bạn làm được", rồi "Bài học", Đọc thêm, Thuật ngữ. Danh sách kiểm trong bài (`Checklist`): nhãn kèm nút "i" và số `x/y` `tabular-nums`, một thẻ, mỗi hàng là `label` cao tối thiểu 44px với checkbox gốc của trình duyệt `size-5 accent-success`.

### Quiz
Ở cuối bài chính (`LessonQuiz`), trang chặng (`ChapterTest`) và `/blog/on-tap` (`ReviewQuiz`). Một thẻ `divide-y`, mỗi câu là `fieldset` (`QuizQuestion`): đề `text-callout font-semibold`, đáp án là radio gốc của trình duyệt `size-5 accent-accent` trong `label` cao tối thiểu 44px, bo `rounded-control`. Sau khi chấm: hàng đã chọn nền `bg-success-fill` hoặc `bg-danger-fill`, dưới câu là "Đúng." hoặc "Chưa đúng." đậm màu tương ứng (luôn có chữ, không chỉ dựa vào màu). Trong bài, câu sai không lộ đáp án mà dẫn về phần cần đọc lại; ở ôn tập và bài kiểm thì hiện đáp án đúng và giải thích. Nút chính (`Chấm bài`, `Trả lời`) là nút cam của màn. Đã đạt thì quiz gập thành một hàng có dấu kiểm và nút "Làm lại". Có câu tới hạn thì thẻ tiến độ thêm nút xám "Ôn tập n câu".

### Tư vấn combo
`/wiki/tu-van` (`Advisor`, `AdvisorResult`), vào bằng nút "Tìm combo hợp với bạn" ở đầu index Product Wiki (cam ở `/wiki`, xám ở trang khác). Mỗi màn một câu: số câu và vạch tiến độ (`h-1.5`, nền `bg-fill-strong`, phần đã qua `bg-accent`), một thẻ rộng tối đa 42rem với lưới đáp án (2 cột; từ sm là 4 cột khi có tám đáp án, 3 cột khi có ba hoặc hơn bốn), mỗi đáp án là ảnh 3:2 `rounded-badge` trên radio hoặc checkbox gốc và chữ `text-subhead`, đang chọn thì nền `bg-fill` viền `accent`. Câu về màu dùng một ảnh chỉnh theo từng gu; câu về lỗi dùng ảnh có đúng lỗi đó. Chạm một đáp án thì tự sang câu sau (câu cuối và câu chọn nhiều thì bấm nút); bàn phím luôn dùng nút. Dưới thẻ là nút "Quay lại" xám và "Tiếp" cam. Cột bên (từ lg, dưới lg thì nằm dưới nút) là `AdvisorLineup`: "Còn N máy hợp với bạn" kèm nút "i" ghi nguồn giá, lưới 3 cột ảnh máy, tên và "từ N triệu" (`text-footnote text-secondary tabular-nums`), mỗi máy dẫn tới Product Wiki; máy bị loại nằm trong phần gập kèm lý do; và danh sách "Máy của bạn cần" dài thêm theo từng câu. Chọn theo quy tắc thì có kết quả ngay; khi chờ AI: thẻ ghi việc đang làm, số giây, nút "Dừng" xám. Kết quả: tên gu (`text-title`) và nhu cầu, cạnh cặp ảnh trước và sau kéo để so sánh (`BeforeAfter`, thanh trượt gốc trong suốt phủ lên ảnh; nút "i" ghi rõ là ảnh minh họa đã chỉnh), thẻ `bg-warning-fill` khi chưa cần mua, ba thẻ mức mua có ảnh máy và ống (3 cột từ xl; dưới xl chọn bằng segmented, mở sẵn mức nên mua), nhãn "Nên mua" `bg-accent/10 text-accent-text`, tổng giá mỗi mức `text-title2 font-semibold tabular-nums` rồi dòng `text-subhead text-secondary` ghi trong hay hơn khoảng đã chọn (chỉ khi khách chọn khoảng), giá từng món `text-subhead text-secondary` dưới tên món, nguồn giá và ngày xem trong nút "i" cạnh "Ba mức mua", đường nâng cấp ba chặng kèm giá, câu trả lời cho điều khách còn chần chừ, màu và bài học, cuối trang là lưới các câu đã trả lời để đổi thử một câu. Nút cam duy nhất là "Chép danh sách món" ở mức nên mua. Cách chọn và nơi lưu dữ liệu nằm trong nút "i" cạnh tiêu đề.

### Bộ lọc index (`FilterPanel`)
Thẻ thu gọn (`details`) ở đầu cột index: tên bộ lọc, số chip đang bật trong viên `bg-accent`, mũi tên. Mở ra là các nhóm chip `h-9 rounded-full` (vùng chạm 44px) kèm số mục còn lại; chip không còn mục nào thì mờ và không bấm được. Dùng ở Product Wiki (ống kính) và Color Bank (tình huống). Giải thích đặt trong nút "i" cạnh tên nhóm.

### Gear bag (túi đồ)
`GearManager`: một ô nhập tên hoặc mã (có gợi ý) và nút Thêm; không liệt kê catalog, không giới hạn số món. Món không có trong dự án thì hộp thoại "Sản phẩm này chưa được hỗ trợ". Đặt trong trang hồ sơ `/tai-khoan`. Chạy cả khi chưa đăng nhập.

### Profile (hồ sơ)
`/tai-khoan` (menu cài đặt › Hồ sơ và túi đồ): chỗ người dùng khoe túi đồ, dựng trên `ProfileShell` và `ProfileView` như `/ho-so`, theo kiểu trang mạng xã hội. Thẻ tiêu đề: dải xám (hoặc ảnh món trong túi), ô chữ cái đầu, tên, @username, dòng đếm máy/ống kính/phụ kiện, hàng nút: Chia sẻ hồ sơ (nút cam duy nhất), Sửa hồ sơ (xám); thanh tab ở đáy thẻ. Thân trang: cột trái (từ lg, rộng `w-sidebar`) là thẻ Giới thiệu (tiểu sử và liên kết chỉ http/https, tối đa 5, dạng viên; khi sửa, form thay phần đọc trong thẻ); dưới lg cột trái đứng trước. Cột phải là panel của tab đang mở. Tab "Túi đồ" (đếm món): thông báo hoàn tác (khi vừa bỏ món), ô Thêm đồ (nút xám), rồi lưới thẻ món: ảnh sản phẩm (`aspect-[4/3]`, `object-contain`), tên, mã; bấm vào mở Product Wiki; nút bỏ chỉ hiện khi đang sửa. Tab "Bộ đã sưu tầm" (chỉ hiện khi có bộ): mỗi hàng là `SetRow` với tên tác giả ở cuối hàng và nút "Bỏ sưu tầm" xám. Thanh tab chỉ hiện khi có từ hai tab. `/ho-so` (chỉ xem) dùng cùng khung, không có thanh tab; nút cam duy nhất là "Tạo túi đồ của bạn". Chia sẻ tạo link `/ho-so#<dữ liệu>` (hồ sơ + túi đồ nén trong phần #, không cần server); `/ho-so` chỉ xem và kiểm tra lại mọi trường (`lib/profile.ts`). Hồ sơ (`user-profile`) và túi đồ (`gear-bag`) chỉ lưu `localStorage` trên máy này.

### Profile tabs
`ProfileTabs.tsx` (`ProfileTabs`, `ProfileTabPanel`, `useActiveTab`): thanh tab gạch chân ở đáy thẻ tiêu đề hồ sơ (`/tai-khoan`), role `tablist`/`tab`, `aria-selected`, roving tabindex, Trái/Phải/Home/End. Chỉ hiện khi có từ hai tab. Thanh tab cuộn ngang khi hết chỗ (390px) và tab đang mở được cuộn vào khung. Tab đang mở có gạch chân `accent` và chữ `label`, tab khác chữ `secondary`. Gạch chân là chỉ báo, không phải nút cam. Panel không mở vẫn được mount, chỉ ẩn bằng `hidden`. Lựa chọn loại trừ dùng segmented control, không dùng thanh tab.

### Bộ M1–M4 chia sẻ
`PresetSets.tsx` (`SetRow`, `SaveSetButton`), `PresetSetActions.tsx`, `SetDetail.tsx`, trang `/bo-m1-m4/[id]` và khối `set` trong bài viết. `SetRow` dùng ở tab "Bộ đã sưu tầm" của `/tai-khoan`: tên bộ, tên tác giả ở cuối hàng (`secondary`), nút bỏ sưu tầm. Bộ `unlisted: true` (checkbox ở `/admin`) không mở được `/bo-m1-m4/[id]`, nhưng id vẫn bị chiếm. Trang bộ: thẻ đầu gồm mô tả bộ, hàng tác giả (avatar hoặc chữ cái đầu, tên, @handle dạng chữ, liên kết) và nút sưu tầm; thẻ "Cài đặt từng ô": mỗi ô là mục `<details>` có tên M1–M4 kèm nhãn ô, M1 mở sẵn, bên trong là ghi chú (khối xám, rule 7) và các dòng cài đặt (`summaryRows` trong `lib/presetSummary.ts`); chọn hệ PAL/NTSC (segmented, nút "i" cạnh nhãn); nút cam "Tải ZIP 4 file" là nút chính duy nhất của màn. Máy chưa giải mã không thấy phần tải, chỉ có dòng "Bộ này gồm file cho ZV-E10…" và nút "Tôi dùng ZV-E10".

### Bảng tham số giải mã
Bảng nằm ở `app/components/decode/DecodeTable.tsx`, chỉ trên `/admin/decode` (chỉ khi `npm run dev`, production 404; không có cổng đăng nhập). Trang admin gồm nhóm chọn máy (segmented `h-11`, ghi máy đang chọn), bảng, rồi `NextRound`; nút "Lưu lượt này vào dự án" nằm trong `RoundRunner`. Dưới `NextRound` (`app/components/decode/NextRound.tsx`, "Lượt giải mã tiếp theo") là nút "Chạy một lượt giải mã" mở `RoundRunner` (`app/components/decode/RoundRunner.tsx`): hộp thoại ba màn, sao lưu thẻ, cài 4 ô theo đề, đọc lại và kiểm tra. Tiến độ theo máy, chip trạng thái và phần trăm chỉ hiện khi `showDecodeStatus` (`lib/decodeProgress.ts`, tức npm run dev); bản production không có chữ hay số tiến độ. Bảng gồm dòng tóm tắt từng máy, bộ lọc, bảng chia bốn nhóm theo `lib/decode/groups.ts` (Phơi sáng, AF, Màu & da, Hiển thị): tiêu đề nhóm là hàng đầu của nhóm, `text-title3 font-medium`; nhóm "Màu & da" có nhóm con "Picture Profile" (`text-callout font-medium`, nhỏ hơn tiêu đề nhóm) gồm pictureProfile và 25 hàng PP, đặt sau hàng chính của nhóm; nhóm không còn hàng nào sau bộ lọc thì ẩn, nhóm "Khác" cuối bảng chỉ hiện khi có id lạ. Bảng có cột Mục và ba máy; cột máy đang chọn in đậm và có `aria-current`. Ô là huy hiệu `confirmed/total` (giá trị đã xác nhận trên tổng giá trị có trong danh mục): đủ thì `bg-success-fill text-success`, có một phần hoặc đã định vị thì `bg-warning-fill text-warning`, chưa có gì thì `bg-fill text-secondary`; máy không có mục là "—" kèm chữ ẩn cho trình đọc màn hình. Bộ lọc "Tất cả" và "Còn thiếu" là segmented `h-11`. Bấm tên mục để mở chi tiết (`aria-expanded`): với mỗi máy là vị trí, từng giá trị kèm huy hiệu trạng thái, mã và file máy thật (`text-footnote`, `break-all`).
Bốn trạng thái giá trị, cùng màu ở bảng và ở chú giải dưới bảng: đã xác nhận `bg-success-fill text-success`; có mã, chưa thấy `bg-accent/10 text-accent-text`; đã định vị, chưa có mã `bg-warning-fill text-warning`; chưa định vị `bg-fill text-secondary`. Nút "Ưu tiên ở lượt tới" là pill `bg-fill`; khi bật thì `bg-accent/10 text-accent-text` và `aria-pressed`. Bảng không có nút cam.
Thẻ "Lượt giải mã tiếp theo": bốn ô M1–M4 là `rounded-control bg-fill`, 4 cột từ md, xếp dọc dưới md; mỗi ô có nhóm "Cần giải mã" và "Giữ để kiểm tra". Máy chưa giải mã chỉ có một dòng ghi chú. Nút "Lập lượt khác" là pill `bg-fill`. Nút "Chạy một lượt giải mã" là `bg-accent/10` (`RoundRunner`), nút cam đặc chỉ hiện trong hộp thoại.

### KOL

Đã gỡ 2026-11-20 cùng tài khoản (không trang KOL, không ảnh mẫu, không trình soạn bộ). `SlotDashboard.tsx` (bốn ô M1–M4) chỉ còn dùng ở `/admin`.

### Nhập vào máy (Color Bank)

`EnterRecipe` ở `/colors/[slug]`, đứng trước Cân bằng trắng: `h2` `text-title3 font-medium` kèm nút "i", một thẻ `divide-y` gồm `ModelPicker`, ba bước đánh số theo hệ menu của máy đang chọn, rồi hai `LinkRow` tới ghi chú Picture Profile và cân bằng trắng. Công thức dùng S-Cinetone mà máy đang chọn là Legacy Menu thì hiện ghi chú cam (`bg-warning-fill`). Không nút cam.

### Tôi có máy này

- Trang một thân máy (`OwnCamera`): nút `h-11 rounded-control bg-fill` cạnh nút So sánh, đã có thì thêm dấu tích `success` và đổi chữ. Vừa bấm xong thì hiện một thẻ `divide-y` "Bắt đầu với <máy>" ngay dưới; lần vào sau không hiện, để trang không nhảy.
- Kết quả tư vấn (`OwnKit`): nút xám dưới nút chép ở mỗi mức; bấm xong thì thay bằng link tới bài menu đúng máy và link túi đồ.

### Mod PP (Color Bank)
Bản mod là bản chỉnh PP riêng của người dùng, lưu trên máy (khóa `pp-mods`). Không có bảng server, không chia sẻ công khai.
- Nơi dùng: `RecipeDetailContent` (`/colors/[slug]`: tạo, sửa, xóa); `ColorsIndex` (nhóm "Bản mod của tôi" đầu Color Bank). Giá trị đi qua `lib/ppMods.ts`.
- Trình soạn thảo mở ngay trong trang (inline), không dùng modal.
- Một nút cam mỗi màn: khi đang mở trình soạn thảo, liên kết cam của trang công thức bị ẩn; nút Lưu là nút cam duy nhất.
- Công thức bị chặn (`blocked`) không tạo được bản mod.

### Buttons
Nút chính: `h-11 rounded-full bg-accent px-5 text-subhead font-semibold text-on-accent`. Nút phụ: `bg-fill text-label`, hover `bg-fill-strong`. Vùng chạm tối thiểu 44px.

### Segmented control
Rãnh `bg-fill rounded-full p-1`, núm `bg-card shadow-thumb`. Dùng cho lựa chọn loại trừ. Núm kéo được: núm đi theo ngón tay khi kéo (không có chuyển động trong lúc kéo); khi thả nhảy về nấc gần nhất bằng `bouncy`, bấm hoặc phím dùng `snappy`. Reduce Motion tắt kéo. Nút gốc vẫn giữ Tab, Enter và Space.
Công tắc bản của bài (`ArticleVariants.tsx`, `role="group"`, nhãn đọc màn hình là `blog.detail.variants`): đặt dưới tiêu đề và mô tả, trên thân bài, trong cột đọc `max-w-article`. Rãnh `mb-6 flex gap-1 rounded-full bg-fill p-1`; mỗi nút `flex-1 min-h-11 rounded-full px-3 py-2 text-subhead text-label`; nút đang chọn `bg-card shadow-thumb font-semibold` với `aria-pressed="true"`, nút còn lại `font-medium`, hover `bg-fill-strong`. Nhãn là `label` của bản. Không nhãn phía trên, không màu cam (công tắc không phải nút chính).

### Inputs
`h-11 rounded-control bg-card text-callout` với viền `separator`; focus vòng `accent`. Không nhỏ hơn 16px chữ (iOS tự zoom).

### Cards / grouped lists
Một thẻ `rounded-card bg-card shadow-card divide-y divide-separator`. Không thẻ trong thẻ.

### Lưới index
Mặc định là lưới. Hai núm "Danh sách / Lưới" (`IndexViewSwitch`, mỗi app một hàng gọn trong menu cài đặt: tên app, hai nút icon 36px có vùng chạm cao 44px, không đóng menu) nằm trong menu cài đặt (`SettingsButton`, nút bánh răng); chỉ còn Product Wiki (`/wiki`), Blog luôn 2 cột. Lưu trên máy này (`lib/indexView.ts`, khóa `index-view-wiki`; khóa cũ `index-view` chỉ đọc khi chưa có khóa riêng), không đồng bộ tài khoản. Lưới ở `/wiki` (`SplitLayout` prop `browse`) không có cột index trái ở mọi kích thước: header rồi index là lưới thẻ trong luồng trang, 2 cột dưới md, 3 md, 4 xl, 5 2xl (`aspect-[4/3]`). Thẻ chặng ở `/blog`: mọi thẻ trong một hàng cao bằng nhau (thẻ là flex cột, hàng tiến độ `mt-auto` sát đáy), sơ đồ SVG (vẽ 720×480) lấp kín ô ảnh 3:2 không đệm. Chọn mục thì chỉ hiện chi tiết, index ẩn bằng `hidden` nhưng vẫn mount. Từ lg, Lưới cũng bỏ thanh dọc: thanh trên cùng (`site-nav-wide`, cùng hàng `h-14`) có logo trái đúng chỗ launcher của thanh dọc, tìm kiếm giữa, nút cài đặt phải. Núm loại và núm phần (`md:max-w-md`), bộ lọc và lộ trình (`md:max-w-2xl`) không kéo hết trang. Danh sách giữ 2 cột như cũ. Mỗi thẻ là một link; hai ảnh đầu của nhóm đầu tải sớm (`preload`), còn lại lazy. Lộ trình học chỉ có danh sách.

### Navigation
Từ lg (mọi trang trừ landing): thanh dọc `AppSidebar` cố định bên trái, rộng `w-sidebar` (20rem), nền `bg`, viền phải `separator`, không có thanh trên cùng (trừ `/wiki` ở Lưới, xem dưới). Phần đầu cao đúng `h-sidebar-head` (7rem): nút launcher bên trái (logo chấm 3×3, chấm giữa cam, + tên app đang dùng, chưa ở app nào thì "alphacolorlab.com"; bấm bung popover `.app-launcher` gồm 3 app, chấm màu + tên, mục đang mở `bg-fill`); ô tìm kiếm. Avatar luôn ở góc trên phải mọi màn, không nằm trong thanh (nút cố định, xem Layout). Ngay dưới là index của app đang mở: cột index của `SplitLayout` rời lưới, cố định `top-sidebar-head` tới đáy, cuộn riêng; trang split chỉ còn cột chi tiết; `/wiki` ở Lưới không có thanh dọc, thay bằng thanh trên cùng `site-nav-wide` (xem "Lưới index"). `/admin` và `/admin/decode` luôn như vậy (`wideBrowseOf` trong `lib/indexView.ts`), không có cột index. Nội dung lùi trái đúng `--spacing-sidebar` và lùi phải đúng `--spacing-avatar-gutter` (globals.css, `body:has(> .app-sidebar)`); `h-split`, `h-stage` thành 100dvh (`:root:has(.site-nav-wide)` trừ thêm 3.5rem); thanh cố định ở đáy (so sánh) dùng `lg:left-sidebar`, trừ khay so sánh ở Wiki Lưới. Tìm kiếm và avatar chỉ mount ở một nơi (`useLg` trong `AppNav.tsx`: thanh trên cùng dưới lg hoặc khi wide, avatar cố định của `AppSidebar` từ lg). Dưới lg: thanh trên cùng gồm launcher trái (logo chấm + tên app đang mở, cắt gọn ở `max-w-28` dưới sm; chưa ở app nào thì dưới sm chỉ có logo chấm), tìm kiếm + avatar phải. Nút avatar mở menu: Túi đồ (`/tai-khoan`), Xem đồ thị (của app đang mở, chọn sẵn nút của trang đang xem), Danh sách/Lưới của Product Wiki (`IndexViewSwitch`), Đăng nhập/Đăng xuất. Dưới lg không có thanh tab ở đáy: launcher là lối đổi app duy nhất; các thanh cố định ở đáy (so sánh, thanh lưu của `/admin`) dính `bottom-0` kèm `pb-safe`.

Viền dưới thanh trên cùng (`SiteHeader`) là hairline kính: `border-separator` khi đã cuộn, `border-transparent` ở đầu trang. Chiều cao không đổi giữa hai trạng thái.

### Search
Cả trang chỉ có **một** ô tìm kiếm: `SearchField` trên thanh điều hướng; landing không có thanh điều hướng nên ô đó nằm trên đồ thị tổng hợp, mở bằng nút kính lúp cạnh nút cài đặt ở góc trên phải, chỉ có ở màn 3. Không đặt ô tìm thứ hai trong trang hay trên đồ thị. Trang cần tìm riêng thì đăng ký nguồn qua `lib/pageSearch.ts`: đồ thị thêm nút của nó lên đầu gợi ý (chọn thì bay tới nút), Ngoại lệ: ô nhập thêm đồ của `GearManager` (nhập để thêm, không phải tìm trang) và hộp thoại modal (thanh điều hướng bị che).

### InfoTip
Nút "i" cạnh nhãn, nội dung trong `app/content.ts`. Thay cho mọi dòng chữ phụ dưới tiêu đề.

### Hình minh họa bài viết
Hình SVG trong bài (`figure` với `src` là `/blog/<id>-dN.svg`, `width` 1200, `height` 800). Kiểu vẽ **low poly chibi** (chủ dự án duyệt 2026-12-22): khối 3D ít mặt, tô phẳng, người đầu to thân ngắn, máy ảnh đúng dáng A7 và A7C. Cách vẽ từng bước ở skill `.claude/skills/colorlab-illustration/SKILL.md`. Figure đầu tiên của bài nên là ảnh chụp: og:image lấy ảnh chụp đầu tiên và bỏ qua SVG (`lib/jsonld.ts`).

- Hình do `scripts/illustrations/figures/<id>-dN.mjs` sinh ra bằng `npm run illustrations`. Không sửa tay file SVG của các hình này; `test/illustrations.test.ts` so file với lần dựng lại.
- Mỗi hình một ý, tối đa khoảng 8 nhãn. Chi tiết không phục vụ ý đó thì bỏ.
- Màu vật thể lấy từ bảng `K` trong `scripts/illustrations/models.mjs`, không phải token giao diện: hình là tranh, không phải UI. Cam chỉ dành cho nhân vật chính và điểm cần nhìn.
- Không gradient, bóng đổ, phát sáng, đốm bokeh, hạt nhiễu, viên nhãn, thẻ bo góc, emoji, mũi tên là ký tự. Chỉ làm mờ khi độ mờ là nội dung bài.
- Chữ tối thiểu 42 đơn vị trên khung 1200×800 (khoảng 12,5px trên điện thoại). SVG qua `<img>` không tải được font tự host, nên chữ phải đọc được cả khi rơi về font hệ thống.
- Chỉ chuyển động khi chuyển động là nội dung (con số nhấp nháy), có nhánh `prefers-reduced-motion`.
- Các sơ đồ cũ chưa có file trong `scripts/illustrations/figures/` giữ nguyên tới khi được vẽ lại theo kiểu này; không vẽ thêm sơ đồ theo kiểu cũ.

### Thử ngay và Thực hành
Trong bài học, thứ tự sau thân bài là **Trên máy của bạn** (`OnYourCamera`), **Thử ngay** (`PhotoSim`), **Thực hành** (`PhotoCheck`), Kiểm tra bài học, Giáo trình. Ba phần đầu cùng khuôn: `h2` `text-title3 font-medium` kèm nút "i", rồi một thẻ `divide-y`, không nút cam.

- **Trên máy của bạn**: `ModelPicker` (`Segmented` chọn một trong năm máy có hướng dẫn, chữ `text-footnote` dưới sm; dùng chung với phần "Nhập vào máy" của công thức màu), một đoạn `text-callout`, rồi các `LinkRow` tới công thức màu.
- **Thử ngay**: tranh mô phỏng 3:2 tràn mép thẻ (canvas 600×400, màu lấy từ tranh `public/sim/`, không viết màu trong `.tsx`), một dòng kết quả `text-callout font-semibold`, các thanh kéo gốc của trình duyệt `h-11 accent-accent` (nhãn trái, giá trị phải `tabular-nums`; 1 cột, 2 cột từ sm), cuối thẻ là nhiệm vụ với vòng tròn thành dấu kiểm `success` khi làm được. Ảnh đổi ngay theo tay kéo, không chuyển động riêng.
- **Thực hành**: đề bài, nút chọn ảnh `bg-fill`, ảnh vừa chọn, dòng thông số `text-footnote text-secondary`, rồi mỗi tiêu chí một hàng: dấu tròn 28px (`success`, `danger`, hoặc xám khi file không ghi), tên tiêu chí, số đo được, cách sửa khi chưa đạt. Trạng thái luôn có chữ cho trình đọc màn hình.

### Tra tên menu Anh–Việt
`/blog/ten-menu`: tiêu đề kèm nút "i" (nguồn của tên), một hàng nút nhảy tới nhóm (`h-11 rounded-full bg-fill px-4 text-subhead`, không đếm số mục), rồi mỗi nhóm là `h2` `text-title3 font-medium` và một thẻ `dl` `divide-y`. Mỗi mục 2 cột từ sm (`grid-cols-[2fr_3fr]`), dưới sm xếp dọc: trái là tên tiếng Anh `text-callout font-semibold` (`lang="en"`), cách viết khác `text-footnote text-secondary`, tên tiếng Việt `text-callout`, tên máy `text-footnote text-secondary` chỉ khi có máy thiếu mục đó (thiếu ít máy thì ghi "Không có trên A7 V", thiếu nhiều thì ghi các máy có); phải là câu giải thích và link bài liên quan `text-subhead text-accent-text` cao 44px, không đậm và chỉ gạch chân khi rê chuột vì lặp lại ở nhiều mục. Không có nút cam. Lối vào là hàng cuối cây giáo trình (`ToolLink`).

### Mang tiến độ sang máy khác
`/blog/tien-do` (`ProgressTransfer`): mỗi phần là một thẻ `rounded-card bg-card`, ba con số `text-title3 tabular-nums` với nhãn `text-footnote text-secondary` ở dưới, rồi một nút. Nút cam là "Gộp vào máy này" khi mở từ link, còn lại là "Chép link tiến độ".

### Motion
Spring từ token (`design/living-glass.md` mục M): `snappy` cho nhấn, toggle, núm segmented; `smooth` cho bố cục và đổi trạng thái; `bouncy` chỉ khi thả thứ người dùng vừa cầm; `sheet` cho menu, popover, dialog; `morph` cho nút → menu. CSS dùng `ease-spring-*` (`linear()` sinh từ token) đi cùng `--motion-spring-<tên>-duration`. Token CSS: `--ease-ios`, `--ease-spring-{snappy,smooth,bouncy,sheet,morph}`, `--motion-spring-<tên>-duration`, `--motion-duration-{micro,short,medium,long,glass-tint,ambient}`, `--motion-press-{button,card}`, `--motion-stagger-step`, `--motion-stagger-max-total`. Thời lượng là utility `duration-micro` (120ms), `duration-short` (200ms, trần khi Reduce Motion), `duration-medium` (320ms), `duration-long` (480ms), `duration-glass-tint` (180ms, đổi màu kính), `duration-ambient` (6000ms, chữ đổi sắc landing, lặp). Tailwind 4 không có namespace duration nên các utility này viết tay trong `app/globals.css`. Nhấn: nút co 0.96, thẻ 0.98. Stagger: bước 30ms, tối đa 8 mục và 240ms ở lần hiện đầu. `ease-ios` giữ cho chuyển màu/độ mờ. Không viết cứng thời lượng hay easing trong `.tsx` hay CSS (`npm run check:design`). Thoát nhanh hơn vào. Ngắt được giữa chừng. Đồ thị dùng nội suy riêng theo khung hình. `prefers-reduced-motion`: bỏ dịch chuyển và co giãn, giữ đổi độ mờ/màu ngắn.

## Do's and Don'ts

### Do:
- Túi đồ của người dùng hiện rõ trên đồ thị (vòng chấm), đồ thị wiki mở ở máy của họ.
- Đường đi liền mạch: trang → menu cài đặt → đồ thị ở đúng nút của trang (`?n=`) → nút khác → trang.
- Dùng token cho mọi màu, cỡ chữ, bo góc, bóng.
- Viết tiếng Việt ngắn, đúng tên menu trên máy.

### Don't (dấu vết "AI làm"):
- Không gradient, không glow trang trí, không kính trên nội dung hay ngoài lớp điều hướng/lớp nổi, không blob trang trí. (Viền sáng chức năng của kính là ngoại lệ có luật, L4–L5.)
- Không hero căn giữa với badge, không lưới 3 thẻ tính năng có icon trong vòng tròn, không số liệu khoe.
- Không emoji, không ký tự làm icon (›, ✓, →, •). Icon là SVG nét 1.5px.
- Không chữ kiểu "Khám phá ngay", "Mở khóa", "Trải nghiệm vượt trội".
- Không dòng chữ phụ màu xám dưới tiêu đề, nút hay ô chọn (dùng InfoTip).
- Không thẻ trong thẻ, không viết hoa toàn bộ, không file CSS mới, không `style={{ color }}`.
- Không màu palette Tailwind, không giá trị tùy ý trong className (ngoại lệ: `grid-cols-[…]`, `grid-rows-[…]`, `aspect-[…]`).
