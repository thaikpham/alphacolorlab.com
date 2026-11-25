export const adminCopy = {
  title: "Quản lý bộ preset",
  lead: "Chỉ trên dev: lưu dữ liệu vào data/preset-sets.json, sau đó build/deploy để đưa lên production.",

  // Thanh chọn bộ
  setList: "Danh sách bộ",
  addSet: "Thêm bộ",
  duplicateSet: "Nhân bản bộ",
  deleteSet: "Xóa bộ",
  defaultChip: "Mặc định",
  unlistedChip: "Ẩn",
  errorChip: "Có lỗi",
  search: "Tìm theo tên hoặc ID",
  counts: (total: number, listed: number) => `${total} bộ · ${listed} đang hiện`,
  noMatch: "Không có bộ nào khớp.",
  moveUp: (name: string) => `Đưa "${name}" lên trên`,
  moveDown: (name: string) => `Đưa "${name}" xuống dưới`,
  orderTip: "Thứ tự trong danh sách là thứ tự hiện ở Alpha Console và trang bộ chia sẻ.",

  // Tạo bộ
  createTitle: "Tạo bộ mới",
  createFrom: "Bắt đầu từ",
  createBlank: "Bộ trống",
  createTemplate: "Từ bộ mẫu",
  createTemplatePick: "Bộ mẫu",
  create: "Tạo bộ",
  cancel: "Hủy",
  copyName: (name: string) => `${name} (bản sao)`,

  // Xóa bộ
  deleteTitle: "Xóa bộ này?",
  deleteBody: (name: string) => `Bộ "${name}" sẽ bị xóa khỏi danh sách. Bạn vẫn hoàn tác được trong phiên này; bấm Lưu thì file mới đổi.`,
  deleted: (name: string) => `Đã xóa "${name}".`,
  undoDelete: "Hoàn tác xóa",

  // Thông tin bộ
  setInfo: "Thông tin bộ",
  setName: "Tên bộ",
  setDescription: "Mô tả",
  setId: "ID",
  setIdTip: "Đường dẫn của bộ: /bo-m1-m4/<id>. Chữ thường, số, gạch ngang. Đổi ID thì link cũ và bộ đã sưu tầm không còn trỏ tới bộ này.",
  authorName: "Tên tác giả",
  authorNameTip: "Để trống cả bốn ô tác giả nếu không ghi tác giả.",
  authorHandle: "Handle",
  authorHandleTip: "Chữ thường, số, gạch ngang.",
  authorAvatar: "Ảnh đại diện",
  authorAvatarTip: "Link https://, tùy chọn.",
  authorLink: "Liên kết tác giả",
  authorLinkTip: "Link http:// hoặc https://, tùy chọn.",
  makeDefault: "Bộ mặc định cho người mới",
  unlisted: "Ẩn khỏi danh sách bộ chia sẻ",
  idChanged: (oldId: string) => `ID đã đổi: link /bo-m1-m4/${oldId} sẽ không còn mở được bộ này.`,
  fieldError: {
    required: "Không được trống.",
    idFormat: "Chỉ dùng chữ thường không dấu, số và dấu gạch ngang.",
    idTaken: "ID này đã có ở bộ khác.",
    handleFormat: "Chỉ dùng chữ thường không dấu, số và dấu gạch ngang.",
    https: "Cần link đầy đủ bắt đầu bằng https://",
    url: "Cần link đầy đủ bắt đầu bằng http:// hoặc https://",
  },

  // Bốn ô nhớ
  slots: "Bốn ô nhớ",
  resetSlot: "Đặt lại cài đặt ô này",

  // Thanh lưu
  unsavedChanges: "Chưa lưu thay đổi",
  savedAt: "Đã lưu lúc",
  undo: "Bỏ thay đổi",
  setsWithErrors: (n: number) => `${n} bộ còn lỗi, sửa xong mới lưu được.`,
  downloadJson: "Tải JSON",
  save: "Lưu",

  // Thông báo
  beforeUnload: "Bạn có thay đổi chưa lưu. Bạn có muốn rời đi?",

  // Bộ mới
  newSetName: "Bộ mới",
  slotName: (num: number) => `Ô ${num}`,

  // Tiền tố thông báo lỗi
  errorPrefix: "Lỗi:",
} as const;
