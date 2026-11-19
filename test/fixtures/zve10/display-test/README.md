# Fixture ZV-E10 thí nghiệm hiển thị (file máy thật)

Bốn file `CAMPR0nP.DAT` do máy ZV-E10 lưu cho bộ thử hiển thị, copy nguyên byte từ `backups/zve10-display-test-2026-11-19`. Không sửa. Đồng hồ máy chưa cài nên ngày trong header là 2021.

| File | Chế độ | Ngày lưu trong file | Nguồn |
|---|---|---|---|
| CAMPR01P.DAT | Ảnh (0x17E = 0) | 20210102_062650 | backups/zve10-display-test-2026-11-19 |
| CAMPR02P.DAT | Ảnh (0x17E = 0) | 20210102_062713 | backups/zve10-display-test-2026-11-19 |
| CAMPR03P.DAT | Ảnh (0x17E = 0) | 20210102_062733 | backups/zve10-display-test-2026-11-19 |
| CAMPR04P.DAT | Ảnh (0x17E = 0) | 20210102_062758 | backups/zve10-display-test-2026-11-19 |

Kết quả so sánh:

- Byte 0x39–0xFFF giống hệt nhau trên cả bốn file. Test: `test/zve10-display.test.ts`.
- Header (0x00–0x38) chỉ khác ở 0x21–0x23 (chữ số phút và giây trong dấu thời gian), 0x2E (số khe M1–M4) và 0x35 (chưa giải mã, giá trị 0x7e, 0x00, 0x02, 0x0e theo từng file).
- Các byte khác ngoài dải 0x39–0xFFF (từ 0x1002 trở đi) cũng khác nhau, nhưng test này không kiểm tra vùng đó.

Thí nghiệm (19/11/2026, ZV-E10 PAL fw 2.03, người dùng thao tác trên máy):

| Ô | Chất lượng hiển thị | Độ sáng màn hình | Nhiệt độ tự tắt nguồn |
|---|---|---|---|
| M1 | Tiêu chuẩn | Thủ công ±0 | Tiêu chuẩn |
| M2 | **Cao** | Thủ công ±0 | Tiêu chuẩn |
| M3 | Cao | **Thời tiết nắng** | Tiêu chuẩn |
| M4 | Cao | Thời tiết nắng | **Cao** |

Mỗi ô chỉ đổi một mục so với ô trước rồi lưu (MENU › Cài đặt máy ảnh1 › Bộ nhớ).

Kết luận: ZV-E10 không lưu vào M1–M4 cả ba mục Chất lượng hiển thị, Độ sáng màn hình và Nhiệt độ tự tắt nguồn. Vùng cài đặt và checksum 0x38 không đổi giữa các ô.

Lưu ý:

- Bộ này không đưa vào `test/fixtures/camera-saved.json`. Thêm vào sẽ làm `data/decode-observed.json` lệch với bản quét mới, mà chưa có giá trị nào được giải mã từ đây.
- Chỉ đọc, không ghi.
