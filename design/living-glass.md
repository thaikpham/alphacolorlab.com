# Living Glass: hợp đồng thiết kế (Web + App)

Chủ dự án duyệt hướng 2026-11-20. Áp cho `Web.AlphaColorLab` và `App.Alphacolorlab`. Nguồn: Apple "Adopting Liquid Glass", SwiftUI updates (06/2026, 09/2026), mẫu Landmarks; OPPO ColorOS 17 "Living Flow Design". Đây là **mở rộng** thế giới "Kính ngắm trong studio", không thay: giữ nền sáng (Web), một màu cam Alpha, đồ thị, chấm và khung lấy nét.

Mỗi luật có mã để người duyệt đánh dấu đạt/không đạt.

## L. Lớp và vật liệu

- **L1** Kính chỉ ở lớp điều hướng và lớp nổi: thanh trên, thanh dọc, toolbar, menu, popover, dialog/sheet, nút nổi trên ảnh hoặc đồ thị. Nội dung (thẻ, bài, bảng, danh sách) đặc.
- **L2** Không chồng kính lên kính. Popover mở từ thanh kính thì thanh không vẽ thêm lớp kính dưới popover.
- **L3** Nhóm nút theo chức năng, mỗi nhóm một capsule kính; khoảng cách giữa nhóm cố định (`spacing.toolbarGroup`), nhóm đẩy về hai phía bằng khoảng trống co giãn. Không trộn chữ và icon trong một nhóm. Mọi nút chỉ có icon có nhãn cho trình đọc màn hình.
- **L4** Kính có viền sáng chức năng (Contour rim): 1px sáng ở mép trên + viền tóc mảnh. Không glow tỏa ra ngoài, không gradient trang trí, không blob.
- **L5** Phản hồi ánh sáng khi chạm/kéo trên kính (vệt sáng theo ngón tay hoặc con trỏ) chỉ trong khối kính, tắt khi Reduce Motion hoặc Reduce Transparency.
- **L6** Reduce Transparency (iOS/Android) và `prefers-reduced-transparency` (Web): kính thành nền đặc `card`, giữ viền tóc, bỏ blur.
- **L7** Chữ trên kính đạt ≥ 4.5:1 ở trường hợp xấu nhất (nền đen thuần và nền trắng thuần dưới kính). `build.mjs` kiểm bằng phép trộn tint kính trên `#000` và `#fff`.
- **L8** Chữ đặt thẳng trên ảnh (không kính) có lớp đổ tối từ đáy ảnh (đen 80% ở đáy → trong ở giữa).
- **L9** Một nút chính mỗi màn: nền `accent`, chữ `on-accent` (iOS: `.glassProminent`). Nút phụ: kính hoặc `fill`.

## R. Hình dạng

- **R1** Góc đồng tâm: bo trong = bo ngoài − padding. Không bo trong lớn hơn bo ngoài.
- **R2** Capsule (`rounded-full`) cho nút, nhóm toolbar, chip, segmented. `card` 24, `control` 14, `badge` 8, `sheet` theo token.

## M. Chuyển động

- **M1** Chuyển động giải thích trạng thái, quan hệ hoặc phản hồi. Không chuyển động trang trí, không hiệu ứng hiện khi cuộn cho từng khối.
- **M2** Dùng spring từ token (`snappy`, `smooth`, `bouncy`, `sheet`, `morph`); không viết cứng thời lượng, easing hay hằng số spring trong component.
- **M3** Ngắt được giữa chừng: thao tác mới bắt đầu từ trạng thái đang chạy, không nhảy về đầu.
- **M4** Theo tay: kéo sheet, núm segmented, thanh trượt đi đúng theo ngón; khi thả dùng vận tốc tay làm vận tốc đầu của spring.
- **M5** Nảy (`bouncy`) chỉ khi thả một thứ người dùng vừa cầm (nút, chip, núm, sheet về nấc). Không nảy cho chuyển cảnh tự động.
- **M6** Nhấn: nút co 0.96, thẻ co 0.98 theo `snappy`; thả về theo `bouncy`.
- **M7** Kính nhập/tách (morph) khi đổi trạng thái: nút → menu, nút → sheet, nhóm toolbar đổi nút. Dùng `morph`.
- **M8** Thoát nhanh hơn vào.
- **M9** Reduce Motion / `prefers-reduced-motion`: bỏ dịch chuyển và co giãn, giữ đổi độ mờ và màu ngắn (≤ `duration.short`) để vẫn thấy trạng thái đổi.
- **M10** Danh sách xuất hiện lần đầu được stagger tối đa 8 phần tử, tổng trễ ≤ 240 ms. Không stagger khi cuộn.

## F. Phản hồi (App)

- **F1** Haptic theo token: `selection` khi đổi lựa chọn (segmented, picker, chip), `impactLight` khi nhấn nút chính, `impactRigid` khi sheet chạm nấc, `success` / `warning` / `error` khi ghi thẻ xong hoặc lỗi.
- **F2** Web không rung. Haptic trên web là no-op.

## P. Theo nền tảng

- **P1 iOS**: kính native (`expo-glass-effect`: `GlassView`, `GlassContainer`), tự theo thanh trượt Liquid Glass của iOS 27; không tự cố định độ trong. Control hệ thống qua `@expo/ui` (SwiftUI) khi có. Giữ cử chỉ vuốt mép để quay lại.
- **P2 Android (ColorOS)**: kính bằng `BlurView` + Contour rim + tint thích ứng độ sáng; control qua `@expo/ui` (Jetpack Compose); Back hệ thống luôn chạy; vùng chạm 48dp.
- **P3 Console web (RN web)**: kính giả lập CSS, giao diện sáng; không phụ thuộc module chỉ có native.
- **P4 Web**: utility kính duy nhất từ token; chỉ dùng ở các file thuộc danh sách lớp điều hướng/lớp nổi trong `scripts/check-design.mjs`. Spring CSS là `linear()` sinh từ token. Chuyển cảnh bằng View Transitions khi trình duyệt hỗ trợ, không có thì đổi ngay.

## Khoảnh khắc chính (focal moment)

- **App**: "Ghi vào máy" (`write`). Vòng tiến độ đầy theo spring; xong thì nhóm toolbar kính morph thành capsule kết quả, kèm haptic `success`; lỗi thì `error` và nút thử lại.
- **Web**: menu avatar morph ra từ nút avatar; núm segmented trượt theo spring. Đồ thị landing giữ nguyên là hero.

## Không làm

- Không kính trên nội dung, không thẻ kính trong thẻ.
- Không chế độ tối cho Web (giữ sau 2026-11-20). App: iOS/Android theo hệ thống, console web sáng.
- Không thư viện motion/UI mới cho Web. App chỉ thêm `react-native-reanimated`, `react-native-gesture-handler`, `expo-haptics`, `@expo/ui`.
- Không đổi chữ nội dung, không thêm câu quảng cáo.
