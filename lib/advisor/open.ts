/** false: chọn theo quy tắc (lib/advisor/pick.ts), không cần khóa, không gửi gì ra ngoài. true: gọi Claude (lib/advisor/ask.ts), cần ANTHROPIC_API_KEY. */
export const ADVISOR_AI: boolean = false;
/** Tư vấn combo mở công khai (chủ dự án duyệt 2026-12-22) khi chọn theo quy tắc. Bật AI thì production tự đóng lại, vì mỗi lượt tốn tiền: chỉ bỏ điều kiện này khi đã có giới hạn lượt theo IP và trần chi phí mỗi ngày. */
export const ADVISOR_OPEN = !ADVISOR_AI || process.env.NODE_ENV !== "production";
