---
name: colorlab-illustration
description: Vẽ hoặc sửa hình minh họa SVG cho bài viết Blog của Alpha Color Lab theo kiểu low poly chibi (người đầu to, máy Sony A7 và A7C đúng dáng, cảnh khối ít mặt). Dùng khi cần thêm, vẽ lại hay chỉnh hình `/blog/<id>-dN.svg`, sơ đồ trong bài viết, hoặc khi chủ dự án nói hình xấu, nhàm chán, quá chi tiết hay "mùi AI". Không dùng cho icon giao diện, đồ thị canvas hay ảnh chụp.
---

# Hình minh họa low poly chibi

Hình phải dạy được một ý khi người đọc chỉ liếc qua trên điện thoại. Mọi vật thể là khối 3D ít mặt, tô phẳng, dựng bằng code nên nhân vật, máy ảnh và hướng sáng giống nhau ở mọi bài.

## Quy trình

1. **Đọc bài trước.** Mở khối `figure` trong `data/articles.json` cùng đoạn văn quanh nó. Ghi ra các số và tên menu mà hình phải giữ đúng. Hình không được thêm số liệu bài không có.
2. **Viết một câu: hình này dạy gì?** Hai câu thì tách hai hình. Ưu tiên cho thấy kết quả (ảnh mờ và ảnh nét cạnh nhau) hơn là hộp và mũi tên.
3. **Viết `scripts/illustrations/figures/<id>-dN.mjs`.** Dòng đầu là ghi chú một câu về ý của hình. Mở một file sẵn có cùng dạng để theo.
4. **Dựng:** `npm run illustrations -- <id>`.
5. **Nhìn hình thật**, ở khoảng 670px và 340px bề ngang (cỡ hiện trong bài trên máy tính và điện thoại). Không báo xong khi chưa nhìn.
6. **Cắt bớt.** Với từng vật trong hình, hỏi: bỏ đi thì ý còn không? Còn thì bỏ.
7. **Cập nhật bài:** khối `figure` có `width: 1200, height: 800`, `alt` tả đúng thứ đang thấy, `caption` không nhắc chi tiết đã bỏ.
8. **Phong cách mới hoặc cả loạt hình:** đặt file ở `scripts/illustrations/drafts/`, gửi chủ dự án duyệt, sửa xong mới chuyển sang `figures/`, dựng và cập nhật khối `figure`. File trong `drafts/` không được dựng vào `public/`.

## Luật vẽ

Nên:

- Hai đến bốn vật chính, nhiều khoảng trắng, nền trắng.
- Một điểm cam là nơi mắt cần tới. Áo nhân vật chính cũng cam, nên đừng thêm màu nóng khác tranh chỗ.
- Tên đậm bằng `B()`, giải thích ngắn bằng `T()`. Tối đa khoảng 8 nhãn.
- So sánh thì giữ nguyên cảnh, chỉ đổi đúng một thứ đang dạy.

Không:

- Gradient, bóng đổ, phát sáng, viền sáng, bokeh, hạt nhiễu, tối góc. Đây là thứ chủ dự án gọi là "mùi AI".
- Viên nhãn, thẻ bo góc, thanh HUD, số thứ tự trong vòng tròn, dấu tích trang trí.
- Sợi tóc, vân da, nút nhỏ và chữ trên thân máy.
- Làm mờ, trừ khi độ mờ là nội dung bài (nền mờ, rung tay, hụt nét).
- Chuyển động, trừ khi chuyển động là nội dung (con số nhấp nháy). Truyền qua `css` của `svg()` để có nhánh giảm chuyển động.

Chữ nhỏ nhất 42 đơn vị; `T()` báo lỗi nếu nhỏ hơn. Chữ nằm trong nhóm bị thu nhỏ thì tự nhân lại: cỡ × tỷ lệ phải từ 42.

## Nhân vật

`M.person({ pose, style, shirt, look })`: cao khoảng 197, đầu to bằng gần nửa người, mặt chỉ có mắt và miệng. Không thêm mũi, má hồng, ngón tay.

- `pose`: `stand`, `wave`, `sit`, `run`. Tư thế mới thì thêm khớp vào `POSE`; góc nghiêng 45 đến 60 độ mới đọc được dáng chạy và dáng ngồi, rồi dùng `look` âm để mặt quay về người xem.
- `style`: `bob`, `pony`, `short`. Người thứ hai trong hình đổi `style` và `shirt` để phân biệt.

## Máy ảnh

`M.camera("a7" | "a7c", { lens, top })`, lưng máy quay về phía người xem. `cameraBack(model, v, screen)` đặt nội dung hệ 300×200 lên màn hình. Nhìn từ trước thì `yaw: 180 + 28`. Tháo ống (`lens: false`) thì thấy ngàm và cảm biến.

Dáng phải đúng, vì người đọc cầm máy thật để đối chiếu:

| | A7 | A7C |
|---|---|---|
| Nóc | Gù kính ngắm ở giữa, chân đèn trên gù | Phẳng, chân đèn ở giữa |
| Kính ngắm | Giữa, ngay trên màn hình | Góc trên trái |
| Joystick | Có, dưới AF-ON | Không |
| Tay cầm | Sâu, cao | Nông, thấp |

Cả hai có tay cầm và bánh xe bên phải khi nhìn từ lưng, màn hình lệch trái, nút chụp trên đỉnh tay cầm. Đối chiếu trang "Names of parts" trong Help Guide của Sony khi sửa. ZV-E10 là `zve10({ focusRing })` trong `props.mjs`: nóc phẳng, không kính ngắm, bản lề màn hình bên trái, ống kit ngắn; đặt nội dung lên màn hình bằng `onPlane(ZV_SCREEN, 300, 200, …, v)`, ngón tay bấm nút chụp ở `ZV_SHUTTER`. A6400 chưa có mẫu: dựng mẫu mới, không mượn máy khác rồi ghi tên A6400.

## Dụng cụ

| Hàm | Việc |
|---|---|
| `svg(title, body, { css, defs })` | Gốc SVG. `title` tả trọn nội dung hình |
| `draw(parts, { x, y, s, yaw, pitch, contrast })` | Xuất khối; `x, y` là gốc của vật trên canvas |
| `move`, `rot`, `scale` | Đặt và xoay khối trước khi vẽ. Các khối chạm hoặc che nhau phải vẽ trong cùng một `draw()` |
| `box`, `loft`, `ring`, `limb`, `tubeZ`, `extrude`, `sheet` | Dựng vật mới. `loft` và `extrude` chỉ cho khối lồi |
| `landDef`, `whoDef`, `picDef`, `blurDef` | Phần dùng lại, đặt trong `defs` |
| `frame(x, y, w, h, nội dung)` | Khung ảnh cắt thẳng |
| `pic(x, y, w, "raw")` | Tấm ảnh mẫu 3:2, thêm `"raw"` thì nhạt màu |
| `onPlane(mặt, rộng, cao, nội dung, v)` | Dán hình phẳng lên màn hình, thẻ nhớ, tấm ảnh; `v` giống hệt `draw()` |
| `arrow(điểm, màu)` | Mũi tên nét thẳng |

Vật dựng sẵn trong `models.mjs`: `bird`, `pine`, `peak`, `ground`, `slab` (đảo cỏ), `phone`, `laptop`, `sdCard`, `print`. Màu ở `K`.

Đạo cụ và bối cảnh trong `props.mjs` (`import * as P from "../props.mjs"`, màu ở `P.C`): `dog`, `cat`, `perched` (chim đậu), `tree`, `bench`, `house`, `pot`, `lawn`, `flower`, `ladybug`, `finger`, `af` (khung lấy nét bốn góc). Mỗi hình chọn bối cảnh riêng theo ví dụ trong bài (phố, công viên, trong nhà, cận cảnh), không lặp lại cô bé trước núi. Vật dùng từ hai hình trở lên thì đưa vào `props.mjs`.

Cảnh dựng sẵn nằm ở `scenes.mjs` (`import * as S from "../scenes.mjs"`), mỗi hàm ghi cỡ khung trong chú thích: phố neon, phố đêm, phố đèn lồng, cắm trại, hải đăng, hồ có tháp, công viên, đường ven biển, thác nước, sân khấu, sàn nhảy, bàn làm việc, cửa sổ họp, người đi xe tay ga (`rider`), máy gắn flash (`flashCam`), tia flash (`burst`). Đọc danh sách này trước khi dựng cảnh mới, và đừng dùng một cảnh cho hai hình trong cùng một bài khi không so sánh.

Bài về ánh sáng và đèn dùng `studio.mjs` (`import * as L from "../studio.mjs"`). `bust()` là đầu người mẫu có mũi và gò má (chủ dự án chọn kiểu mặt này thay cho mặt chibi, 2026-12-24), chỉ dùng khi hình cần thấy bóng trên mặt. `relit(khối, đèn, v)` tính bóng đổ thật theo từng đèn `{ az, el, size, power }`: `az` 0 là phía máy ảnh, 90 là bên phải hình, 180 là sau lưng; `size` là góc nguồn sáng chiếm, nhỏ thì bóng cứng, lớn thì bóng mềm. `portraitBox` đặt chân dung vào khung, `topMap` vẽ sơ đồ nhìn từ trên. Đèn và phụ kiện có sẵn: `strobe`, `reflector`, `speedlight`, `ledPanel`, `softbox`, `octabox`, `beautyDish`, `magnum`, `para`, `vflat`, `stand`. Sáu đầu người trong một hình là sát giới hạn 160 KB: tăng `step`, giảm `sub`.

Dùng `rng(seed)` thay cho `Math.random()`: dựng lại phải ra đúng file cũ.

## Lỗi hay gặp

- Vật lặp nhiều lần làm file nặng: đặt vào `defs` rồi `<use>`. Giới hạn 160 KB.
- Ảnh quá sáng trên nền trắng mất mép: thêm viền `INK` mảnh.
- Tên tiếng Việt dài tràn mép: giảm còn 50 hoặc tách hai dòng, không rút dưới 42.
- `id` trùng trong cùng một hình làm khung cắt sai: test sẽ báo.

## Kiểm tra trước khi báo xong

```bash
npm run illustrations
node --experimental-strip-types --test test/illustrations.test.ts
npm run check:design
```
