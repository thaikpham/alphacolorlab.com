export type ModelId = (typeof cameraModels)[number]["id"];

// menu: "legacy" = Legacy Menu (tab Cài đặt máy ảnh1/2), "new" = menu mới (tab Chụp, Phơi sáng/màu, Lấy nét, Cài đặt)
export const cameraModels = [
  { id: "zve10" as const, slug: "zv-e10", name: "ZV-E10", menu: "legacy" as const, dat: true as const, helpGuide: "https://helpguide.sony.net/ilc/2070/v1/en/index.html" },
  { id: "a6400" as const, slug: "a6400", name: "A6400", menu: "legacy" as const, dat: true as const, helpGuide: "https://helpguide.sony.net/ilc/1810/v1/en/index.html" },
  { id: "a6700" as const, slug: "a6700", name: "A6700", menu: "new" as const, dat: false as const, helpGuide: "https://helpguide.sony.net/ilc/2320/v1/en/index.html" },
  { id: "a7c2" as const, slug: "a7c-ii", name: "A7C II", menu: "new" as const, dat: true as const, helpGuide: "https://helpguide.sony.net/ilc/2360/v1/en/index.html" },
  { id: "a7v" as const, slug: "a7-v", name: "A7 V", menu: "new" as const, dat: false as const, helpGuide: "https://helpguide.sony.net/ilc/2540/v1/en/index.html" },
] as const;

// dat: máy có trong dự án đọc file Memory Recall (/admin/decode, lib/decode). Máy còn lại chỉ có hướng dẫn menu.
export type DatModelId = Extract<(typeof cameraModels)[number], { dat: true }>["id"];
export const datModels = cameraModels.filter((m): m is Extract<(typeof cameraModels)[number], { dat: true }> => m.dat);

// Máy Sony ngàm E chụp ảnh đang kinh doanh (Alpha ILCE và ZV-E), nhóm theo hệ menu. id: máy có hướng dẫn riêng (chọn được).
// like: máy chưa có hướng dẫn riêng thì "Máy của bạn" mở theo máy này, vì cùng hệ menu (lib/bodies.ts).
// decoded: trang tạo được file Memory Recall M1–M4 cho máy này.
export const sonyBodies: { slug: string; name: string; code: string; menu: "legacy" | "new"; id?: ModelId; like?: ModelId; decoded?: true }[] = [
  { slug: "zv-e10", name: "ZV-E10", code: "ZV-E10", menu: "legacy", id: "zve10", decoded: true },
  { slug: "a6400", name: "A6400", code: "ILCE-6400", menu: "legacy", id: "a6400" },
  { slug: "a7c", name: "A7C", code: "ILCE-7C", menu: "legacy", like: "a6400" },
  { slug: "a7c-ii", name: "A7C II", code: "ILCE-7CM2", menu: "new", id: "a7c2" },
  { slug: "zv-e10-ii", name: "ZV-E10 II", code: "ZV-E10M2", menu: "new", like: "a6700" },
  { slug: "zv-e1", name: "ZV-E1", code: "ZV-E1", menu: "new", like: "a7c2" },
  { slug: "a6700", name: "A6700", code: "ILCE-6700", menu: "new", id: "a6700" },
  { slug: "a7-iv", name: "A7 IV", code: "ILCE-7M4", menu: "new", like: "a7c2" },
  { slug: "a7-v", name: "A7 V", code: "ILCE-7M5", menu: "new", id: "a7v" },
  { slug: "a7cr", name: "A7CR", code: "ILCE-7CR", menu: "new", like: "a7c2" },
  { slug: "a7r-v", name: "A7R V", code: "ILCE-7RM5", menu: "new", like: "a7c2" },
  { slug: "a7r-vi", name: "A7R VI", code: "ILCE-7RM6", menu: "new", like: "a7c2" },
  { slug: "a7s-iii", name: "A7S III", code: "ILCE-7SM3", menu: "new", like: "a7c2" },
  { slug: "a9-iii", name: "A9 III", code: "ILCE-9M3", menu: "new", like: "a7c2" },
  { slug: "a1-ii", name: "A1 II", code: "ILCE-1M2", menu: "new", like: "a7c2" },
];

export type Step = {
  n: number;
  title: string;
  en: string;
  value: string;
  path: string[]; // Legacy Menu breadcrumb: tab → mục (tên theo bộ nhớ dịch ILDC)
  note?: string;
  noteTone?: "warning"; // cảnh báo: bước không làm được trên một model, hoặc cài đặt âm thầu không có tác dụng
  optional?: boolean; // hiện nhãn "(tùy chọn)" màu xám sau tiêu đề
  memory?: "ready" | "absent" | "notStored"; // ready: đã ghi được vào file; absent: ZV-E10 không có mục này; notStored: máy không lưu mục này vào ô nhớ
  only?: ModelId[]; // bước chỉ có trên những model này
  skipNote?: Partial<Record<ModelId, string>>; // ghi chú khi bước bị bỏ qua trên model này
  noteBy?: Partial<Record<ModelId, string>>; // dòng ghi chú thêm cho từng model
  pathBy?: Partial<Record<ModelId, string[]>>; // đường dẫn menu khác theo model; [] = không có đường dẫn menu (dùng nút, vòng xoay)
  enBy?: Partial<Record<ModelId, string>>; // tên tiếng Anh khác theo model
  valueBy?: Partial<Record<ModelId, string>>; // giá trị khác theo model
  noteFor?: ModelId[]; // note chung chỉ hiện cho các model này; model khác dùng noteBy riêng
};

export type Section = {
  id: string;
  title: string;
  lead: string;
  images: { src: string; alt: string; caption: string; w: number; h: number }[];
  steps: Step[];
};

export const hero = {
  title: "Tối ưu cài đặt và màu sắc trên menu máy ảnh",
};

// Máy chưa có file M1–M4: khối bộ trong bài viết, trang bộ (SetDetail) và /admin/decode
export const notDecoded = {
  text: (name: string) => `${name} chưa tạo được file M1–M4 trên trang này. Bạn vẫn cài tay được theo bài hướng dẫn menu trong Blog.`,
  useZve10: "Tôi dùng ZV-E10",
};

// Bộ M1–M4 chia sẻ (/bo-m1-m4/[id]): bộ lấy từ data/preset-sets.json. Chỉ hiện tên tác giả khi bộ có ghi tên.
export const kolSets = {
  title: "Bộ M1–M4 chia sẻ",
  authorLink: "Mở liên kết tác giả",
  system: "Hệ của máy",
  download: "Tải ZIP 4 file",
  downloadError: "Không tải được file mẫu. Kiểm tra mạng rồi thử lại.",
  save: "Sưu tầm",
  saved: "Đã sưu tầm",
  remove: "Bỏ sưu tầm",
  viewSet: "Xem bộ",
  slots: "Cài đặt từng ô",
  slotName: (n: number) => `M${n}`,
  slotLabel: "Tên ô",
  slotNote: "Ghi chú",
  savedTitle: "Bộ đã sưu tầm",
  onlyZve10: "Bộ này gồm file cho ZV-E10. Máy khác chưa có file để tải.",
  description: (name: string) => `${name}: bộ Memory Recall M1–M4 cho ZV-E10, tải về rồi chép vào thẻ nhớ.`,
  notFound: "Không tìm thấy bộ này. Bộ có thể đã được gỡ hoặc chưa công khai.",
};

// Đường dẫn cũ của trang chủ một trang (/#…) → route mới; may-cua-ban ở lại "/"
export const MENU_ARTICLE = "/blog/menu-may-anh-toi-uu-nguoi-moi";
export const LEGACY_MENU_ARTICLE = `${MENU_ARTICLE}?menu=legacy`;
// Bài có bộ M1–M4 tải được (khối "set") và các bước chép vào thẻ
export const SET_ARTICLE = "/blog/zv-e10-may-hybrid-aps-c";
export const legacyHashRoutes: Record<string, string> = {
  "phoi-sang": LEGACY_MENU_ARTICLE,
  "lay-net": LEGACY_MENU_ARTICLE,
  "mau-da": LEGACY_MENU_ARTICLE,
  "man-hinh": LEGACY_MENU_ARTICLE,
  "tom-tat": LEGACY_MENU_ARTICLE,
  "huong-dan": LEGACY_MENU_ARTICLE,
  "tao-preset": SET_ARTICLE,
};

// Số bước của một máy (bỏ các bước máy đó không có); không truyền model thì đếm mọi bước
export function getStepCount(model?: ModelId) {
  return sections.reduce((sum, s) => sum + s.steps.filter((st) => !model || !st.only || st.only.includes(model)).length, 0);
}

export type PresetSupport = { item: string; status: 'co' | 'chua' | 'khong'; note?: string };

export const presetSupport: PresetSupport[] = [
  { item: "Chế độ chụp", status: "co" },
  { item: "ISO AUTO", status: "co", note: "giới hạn Min/Max chưa xác nhận" },
  { item: "Tốc độ tối thiểu ISO AUTO", status: "khong", note: "ZV-E10 không có mục này" },
  { item: "Tự động xem lại", status: "co", note: "Tắt, 2, 5, 10 giây" },
  { item: "Chế độ lấy nét AF-C", status: "co" },
  { item: "Vùng lấy nét (5 chế độ)", status: "co" },
  { item: "Tách lấy nét khỏi nút chụp / Nút tùy chỉnh", status: "khong", note: "máy không lưu mục này vào ô nhớ, cài tay một lần" },
  { item: "Chế độ đo sáng + Ưu tiên mặt", status: "co", note: "6 chế độ, kèm Ưu tiên mặt" },
  { item: "Làm mịn da", status: "co", note: "Tắt, Thấp, Trung bình, Cao" },
  { item: "Chế độ flash", status: "co", note: "Đèn flash cưỡng bức, Đồng bộ chậm, Đồng bộ sau" },
  { item: "Cài đặt bù sáng", status: "co", note: "Môi trường & flash, Chỉ môi trường" },
  { item: "Màn trập trước điện tử", status: "co", note: "Bật, Tắt" },
  { item: "Pre-AF", status: "co", note: "Bật, Tắt" },
  { item: "SteadyShot", status: "co", note: "Bật, Tắt (chỉ với ống kính OSS)" },
  { item: "Ưu tiên trong AWB", status: "co", note: "Chuẩn, Môi trường, Trắng" },
  { item: "Hiển thị Live View", status: "co", note: "Bật hiệu ứng, Tắt hiệu ứng" },
  { item: "Vòng xoay/bánh xe bù sáng", status: "khong", note: "máy không lưu mục này vào ô nhớ, cài tay một lần" },
  { item: "Độ sáng màn hình", status: "khong", note: "máy không lưu mục này vào ô nhớ, cài tay một lần" },
  { item: "Chất lượng hiển thị", status: "khong", note: "máy không lưu mục này vào ô nhớ, cài tay một lần" },
  { item: "Nhiệt độ tự tắt nguồn", status: "khong", note: "máy không lưu mục này vào ô nhớ, cài tay một lần" },
  { item: "Cân bằng trắng AWB / Nhiệt độ màu + Shift A-B, G-M", status: "co", note: "WB đặt sẵn Daylight/Cloudy chưa xác nhận" },
  { item: "Picture Profile PP1 25 mục, hoặc Tắt PP", status: "co", note: "chưa thử gọi lại trên máy thật" },
  { item: "Khẩu / Tốc / ISO cố định", status: "co" },
];

export const sections: Section[] = [
  {
    id: "phoi-sang",
    title: "Phơi sáng",
    lead: "Chế độ A, ISO AUTO, giữ tốc độ 1/125 s",
    images: [
      {
        src: "/img/01-aperture.jpg",
        alt: "Ảnh chân dung xóa phông chụp ở chế độ ưu tiên khẩu độ",
        caption: "Chế độ A: bạn chọn khẩu độ để xóa phông, máy lo tốc độ và ISO.",
        w: 667,
        h: 1000,
      },
    ],
    steps: [
      {
        n: 1,
        title: "Chế độ chụp",
        en: "Shoot Mode: Aperture Priority",
        value: "A",
        path: ["Cài đặt máy ảnh1", "Chế độ chụp"],
        pathBy: { a7c2: [] },
        enBy: { a7c2: "Mode Dial: A (Aperture Priority)" },
        note: "Xoay vòng chế độ sang A hoặc chọn trong menu.",
        noteFor: ["zve10", "a6400"],
        noteBy: {
          a7c2: "A7C II: gạt vòng Ảnh tĩnh/Phim/S&Q về ảnh tĩnh, rồi xoay vòng chế độ sang A.",
          zve10: "ZV-E10 không có vòng chế độ: nhấn nút Ảnh tĩnh/Phim/S&Q để về chế độ ảnh tĩnh, rồi chọn Ưu tiên khẩu độ trong menu.",
          a6400: "A6400: xoay vòng chế độ sang A.",
        },
        memory: "ready",
      },
      {
        n: 2,
        title: "Tắt tự động xem lại ảnh vừa chụp",
        en: "Auto Review: Off",
        value: "Tắt",
        path: ["Cài đặt máy ảnh2", "Tự động xem lại"],
        pathBy: { a7c2: ["Cài đặt", "Tùy chọn hiển thị", "Tự động xem lại"] },
        note: "Màn hình không dừng lại để hiện ảnh vừa chụp, bạn bám chủ thể liên tục và đỡ tốn pin.",
        memory: "ready",
      },
      {
        n: 3,
        title: "Tốc độ tối thiểu cho ISO AUTO",
        optional: true,
        en: "ISO AUTO Min. SS",
        value: "1/125",
        path: ["Cài đặt máy ảnh1", "Cài đặt ISO", "ISO AUTO tốc độ tối thiểu"],
        pathBy: { a7c2: ["Phơi sáng/màu", "Phơi sáng", "ISO AUTO tốc độ tối thiểu"] },
        only: ["a6400", "a7c2"],
        skipNote: {
          zve10: "Máy này không có mục này. Khi cần giữ tốc độ, dùng chế độ S ở 1/125 s, hoặc chế độ M kèm ISO AUTO.",
        },
        memory: "absent",
      },
      {
        n: 4,
        title: "Chế độ flash",
        en: "Flash Mode: Rear Sync.",
        value: "Đồng bộ sau",
        path: ["Cài đặt máy ảnh1", "Chế độ flash"],
        pathBy: { a7c2: ["Phơi sáng/màu", "Đèn flash", "Chế độ flash"] },
        noteFor: ["zve10", "a6400"],
        note: "Ở chế độ P/A/S/M có ba lựa chọn: Đèn flash cưỡng bức, Đồng bộ chậm, Đồng bộ sau. Đồng bộ sau: flash nháy ngay trước khi kết thúc phơi sáng, nên vệt chuyển động của xe chạy hay người đi trông tự nhiên.",
        noteBy: {
          zve10: "ZV-E10 không có flash tích hợp. Cài đặt này hoạt động với flash ngoài gắn trên giày Multi Interface.",
          a6400: "A6400 có flash tích hợp.",
          a7c2: "Đồng bộ sau: flash nháy ngay trước khi kết thúc phơi sáng, nên vệt chuyển động trông tự nhiên. A7C II không có flash tích hợp: cài đặt này dùng với flash ngoài gắn trên giày Multi Interface.",
        },
        memory: "ready",
      },
      {
        n: 5,
        title: "Cài đặt bù sáng",
        en: "Exp.comp.set: Ambient&flash",
        value: "Môi trường & flash",
        path: ["Cài đặt máy ảnh1", "Cài đặt bù sáng"],
        pathBy: { a7c2: ["Phơi sáng/màu", "Đèn flash", "Cài đặt bù sáng"] },
        note: "Bù sáng điều chỉnh cả ánh sáng xung quanh lẫn công suất flash. Chọn Chỉ môi trường nếu muốn flash giữ nguyên.",
        memory: "ready",
      },
      {
        n: 6,
        title: "Màn trập trước điện tử",
        en: "e-Front Curtain Shutter: On",
        value: "Bật",
        path: ["Cài đặt máy ảnh2", "Màn trập trước điện tử"],
        only: ["zve10", "a6400"],
        skipNote: { a7c2: "A7C II không có mục này: Loại màn trập chỉ có Màn trập cơ và Màn trập điện tử." },
        note: "Rút ngắn độ trễ từ lúc nhấn nút chụp đến lúc màn trập mở. Đặt Tắt khi dùng ống kính hãng khác, ống kính qua ngàm chuyển, hoặc khi vùng bokeh bị cắt ở tốc độ cao với ống kính khẩu lớn.",
        memory: "ready",
      },
      {
        n: 7,
        title: "Vòng xoay/bánh xe bù sáng",
        en: "Dial/Wheel Ev Comp: Dial",
        value: "Vòng xoay",
        path: ["Cài đặt máy ảnh2", "Vòng xoay/bánh xe bù sáng"],
        only: ["zve10", "a6400"],
        skipNote: { a7c2: "A7C II đã gán bù sáng cho vòng xoay sau R từ đầu, không cần cài." },
        note: "Xoay vòng xoay điều khiển để bù sáng, không cần vào menu. Chức năng gốc của vòng xoay chuyển sang bánh xe. Không dùng được ở chế độ M khi ISO là ISO AUTO.",
        memory: "notStored",
      },
    ],
  },
  {
    id: "lay-net",
    title: "Lấy nét",
    lead: "AF-C và Theo dõi: Vùng",
    images: [
      {
        src: "/img/02-eye-af.jpg",
        alt: "Khung lấy nét mắt màu xanh bám theo mắt người mẫu đang đi bộ",
        caption: "Máy nhận dạng chủ thể và bám mắt khi người di chuyển.",
        w: 1600,
        h: 745,
      },
      {
        src: "/img/03-afc.jpg",
        alt: "Chủ thể chuyển động được AF liên tục bám nét",
        caption: "AF-C bám nét liên tục với chủ thể chuyển động.",
        w: 1000,
        h: 667,
      },
    ],
    steps: [
      {
        n: 8,
        title: "Pre-AF",
        en: "Pre-AF (still image): On",
        value: "Bật",
        path: ["Cài đặt máy ảnh1", "Pre-AF"],
        pathBy: { a7c2: ["Lấy nét", "AF/MF", "Pre-AF"] },
        note: "Máy lấy nét sẵn trước khi bạn nhấn nửa nút chụp, nên bắt nét nhanh hơn. Chỉ có khi gắn ống kính ngàm E.",
        memory: "ready",
      },
      {
        n: 9,
        title: "Chế độ lấy nét",
        en: "Focus Mode: Continuous AF",
        value: "AF-C",
        path: ["Cài đặt máy ảnh1", "Chế độ lấy nét"],
        pathBy: { a7c2: ["Lấy nét", "AF/MF", "Chế độ lấy nét"] },
        note: "Chọn AF liên tục: máy bám nét liên tục khi chủ thể hoặc người chụp di chuyển.",
        memory: "ready",
      },
      {
        n: 10,
        title: "Vùng lấy nét",
        en: "Focus Area: Tracking: Zone",
        value: "Theo dõi: Vùng",
        path: ["Cài đặt máy ảnh1", "Vùng lấy nét"],
        pathBy: { a7c2: ["Lấy nét", "Vùng lấy nét", "Vùng lấy nét"] },
        note: "Các mục Theo dõi chỉ chọn được khi Chế độ lấy nét đang là AF-C.",
        memory: "ready",
      },
      {
        n: 11,
        title: "Tách lấy nét khỏi nút chụp",
        optional: true,
        en: "Custom Key → AEL Button: AF On · AF w/ shutter: Off",
        value: "Bật AF",
        path: ["Cài đặt máy ảnh2", "Nút tùy chỉnh", "Nút AEL"],
        pathBy: {
          zve10: ["Cài đặt máy ảnh2", "Nút tùy chỉnh", "Nút giữa"],
          a7c2: ["Lấy nét", "AF/MF", "AF khi chụp"],
        },
        enBy: { a7c2: "AF w/ Shutter: Off" },
        valueBy: { a7c2: "Tắt" },
        note: "Sau đó đặt Cài đặt máy ảnh1 → AF khi chụp: Tắt.",
        noteFor: ["zve10", "a6400"],
        noteBy: {
          a7c2: "A7C II có sẵn nút AF-ON: chỉ cần tắt AF khi chụp, rồi giữ AF-ON bằng ngón cái để lấy nét.",
          zve10: "ZV-E10 không có nút AEL: gán Bật AF cho nút giữa bánh xe điều khiển (Center Button). Ngón cái giữ nút giữa để lấy nét, ngón trỏ bấm nút chụp. Bấm thẳng xuống để không xoay bánh xe. Nút C1 cũng dùng được. Người mới có thể giữ mặc định.",
        },
        memory: "notStored",
      },
      {
        n: 12,
        title: "SteadyShot",
        en: "SteadyShot (still image): Off",
        value: "Tắt",
        path: ["Cài đặt máy ảnh2", "SteadyShot"],
        pathBy: { a7c2: ["Chụp", "Ổn định ảnh", "SteadyShot"] },
        note: "ZV-E10 và A6400 không có chống rung trên thân, nên mục này bật hoặc tắt chống rung của ống kính. Chỉ chọn được khi tên ống kính có chữ OSS. Sony khuyên tắt khi dùng chân máy.",
        noteFor: ["zve10", "a6400"],
        noteBy: { a7c2: "A7C II có chống rung trên thân. Gắn ống có công tắc SteadyShot thì chỉ đổi được bằng công tắc trên ống. Sony khuyên tắt khi dùng chân máy." },
        memory: "ready",
      },
    ],
  },
  {
    id: "mau-da",
    title: "Màu và da",
    lead: "Màu trung tính, da mịn tự nhiên",
    images: [
      {
        src: "/img/04-soft-skin.jpg",
        alt: "So sánh các mức làm mịn da trên cùng một khuôn mặt",
        caption: "Các mức làm mịn da trên cùng một khuôn mặt.",
        w: 1600,
        h: 745,
      },
    ],
    steps: [
      {
        n: 13,
        title: "Chế độ đo sáng",
        en: "Metering Mode: Multi · Face Priority in Multi Metering: On",
        value: "Đa điểm + mặt",
        path: ["Cài đặt máy ảnh1", "Chế độ đo sáng"],
        pathBy: { a7c2: ["Phơi sáng/màu", "Đo sáng", "Chế độ đo sáng"] },
        note: "Chọn Đa điểm, rồi bật thêm Cài đặt máy ảnh1 → Ưu tiên mặt (đa điểm): Bật để máy đo sáng theo khuôn mặt.",
        noteFor: ["zve10", "a6400"],
        noteBy: { a7c2: "Chọn Đa điểm, rồi bật thêm Phơi sáng/màu → Đo sáng → Ưu tiên mặt (đa điểm): Bật để máy đo sáng theo khuôn mặt." },
        memory: "ready",
      },
      {
        n: 14,
        title: "Màu bằng Picture Profile",
        en: "Picture Profile: PP1",
        value: "PP1",
        path: ["Cài đặt máy ảnh1", "Picture Profile"],
        pathBy: { a7c2: ["Phơi sáng/màu", "Màu/tông màu", "Picture Profile"] },
        noteFor: ["zve10", "a6400"],
        noteBy: { a7c2: "Trang này chỉnh màu hoàn toàn bằng Picture Profile. A7C II áp Picture Profile cho cả ảnh tĩnh và phim: chọn PP1, nhấn cạnh phải bánh xe điều khiển để vào từng mục." },
        note: "Trang này chỉnh màu hoàn toàn bằng Picture Profile. Bạn có thể giữ màu hiện tại hoặc chỉnh tay PP1: chọn PP1, nhấn cạnh phải bánh xe điều khiển để vào từng mục. Thư viện màu đang được cập nhật. ZV-E10 và A6400 cùng đường dẫn này.",
        memory: "ready",
      },
      {
        n: 15,
        title: "Làm mịn da",
        en: "Soft Skin Effect: On: Mid",
        value: "Bật: Trung bình",
        path: ["Cài đặt máy ảnh1", "Làm mịn da"],
        pathBy: { a7c2: ["Phơi sáng/màu", "Màu/tông màu", "Làm mịn da"] },
        note: "Không áp dụng cho file RAW, không hoạt động khi dùng Zoom số.",
        noteBy: {
          a6400: "A6400: chỉ áp dụng ảnh tĩnh.",
          zve10: "ZV-E10: áp dụng cả khi quay phim.",
          a7c2: "A7C II: áp dụng cả khi quay phim.",
        },
        memory: "ready",
      },
      {
        n: 16,
        title: "Ưu tiên trong AWB",
        en: "Priority Set in AWB: White",
        value: "Trắng",
        path: ["Cài đặt máy ảnh1", "Ưu tiên trong AWB"],
        pathBy: { a7c2: ["Phơi sáng/màu", "Cân bằng trắng", "Ưu tiên trong AWB"] },
        note: "Chỉ có tác dụng khi cân bằng trắng là Tự động. Trắng: giữ màu trắng trung tính khi nguồn sáng có nhiệt độ màu thấp, như đèn sợi đốt.",
        memory: "ready",
      },
    ],
  },
  {
    id: "man-hinh",
    title: "Màn hình",
    lead: "Nhìn rõ khi ra nắng",
    images: [
      {
        src: "/img/05-monitor.jpg",
        alt: "Mặt sau máy ZV-E10 với màn hình lật và các nút MENU, Fn",
        caption: "Màn hình sáng hơn khi ra nắng, hình xem lại mịn hơn để kiểm tra nét.",
        w: 500,
        h: 500,
      },
    ],
    steps: [
      {
        n: 17,
        title: "Độ sáng màn hình",
        en: "Monitor Brightness: Sunny Weather",
        value: "Thời tiết nắng",
        path: ["Cài đặt", "Độ sáng màn hình"],
        pathBy: { a7c2: ["Cài đặt", "Ống ngắm/màn hình", "Độ sáng màn hình"] },
        note: "Vào trong nhà: trả về Thủ công để đánh giá phơi sáng đúng và đỡ tốn pin.",
        memory: "notStored",
      },
      {
        n: 18,
        title: "Chất lượng hiển thị",
        en: "Display Quality: High",
        value: "Cao",
        path: ["Cài đặt", "Chất lượng hiển thị"],
        pathBy: { a7c2: ["Cài đặt", "Ống ngắm/màn hình", "Chất lượng hiển thị"] },
        note: "Tốn pin hơn mức Tiêu chuẩn. Khi máy nóng, máy có thể tự khóa về Tiêu chuẩn.",
        memory: "notStored",
      },
      {
        n: 19,
        title: "Nhiệt độ tự tắt nguồn",
        en: "Auto Pwr OFF Temp.: High",
        value: "Cao",
        path: ["Cài đặt", "Nhiệt độ tự tắt nguồn"],
        pathBy: { a7c2: ["Cài đặt", "Tùy chọn nguồn", "Nhiệt độ tự tắt nguồn"] },
        note: "Cao giúp máy quay được lâu hơn trước khi tự tắt vì nóng. Thân máy có thể nóng khi chạm vào.",
        memory: "notStored",
      },
      {
        n: 20,
        title: "Hiển thị Live View",
        en: "Live View Display: Setting Effect ON",
        value: "Bật hiệu ứng cài đặt",
        path: ["Cài đặt máy ảnh2", "Hiển thị Live View"],
        pathBy: { a7c2: ["Chụp", "Hiển thị khi chụp", "Cài đặt hiển thị Live View", "Hiển thị Live View"] },
        note: "Màn hình hiện ảnh gần giống kết quả cuối, theo bù sáng và cân bằng trắng đang đặt. Chế độ tự động và chế độ cảnh không cho chọn Tắt hiệu ứng cài đặt.",
        memory: "ready",
      },
    ],
  },
];

// Hướng dẫn chép file và gọi lại M1–M4; dùng chung cho thẻ hướng dẫn trên trang và HUONG_DAN.txt trong ZIP
export type GuideStep = { title: string; path?: string[]; note?: string };

export const recallGuide: { title: string; lead: string; steps: GuideStep[] }[] = [
  {
    title: "Chép file vào thẻ nhớ",
    lead: "Làm trên máy tính. Ubuntu, Windows hay macOS đều được.",
    steps: [
      {
        title: "Tải ZIP và giải nén",
        note: "Trong ZIP có thư mục PRIVATE chứa 4 file CAMPR01P–CAMPR04P.DAT (đuôi N nếu bạn chọn NTSC) và file HUONG_DAN.txt.",
      },
      {
        title: "Nối thẻ với máy tính",
        path: ["MENU", "Setup", "USB Connection", "Mass Storage"],
        note: "Đặt kết nối USB như trên rồi cắm cáp USB dữ liệu vào máy ảnh. Hoặc tháo thẻ, cắm vào đầu đọc thẻ.",
      },
      {
        title: "Chép thư mục PRIVATE vào gốc thẻ",
        note: "Chọn gộp thư mục và ghi đè khi máy tính hỏi. Muốn giữ bộ M1–M4 cũ thì sao lưu thư mục PRIVATE/SONY/SETTING/E10 trước.",
      },
      {
        title: "Tháo thẻ an toàn",
        note: "Ubuntu, Windows: bấm Eject (Safely Remove) rồi mới rút cáp. macOS: chạy dot_clean -m /Volumes/<tên thẻ> trước khi Eject để xoá file ._ mà máy ảnh không đọc được.",
      },
      {
        title: "Khởi động lại máy ảnh",
        note: "Tắt máy, tháo thẻ ra lắp lại, rồi bật máy. Máy chỉ đọc bộ M1–M4 mới sau bước này.",
      },
    ],
  },
  {
    title: "Gọi lại trên máy ảnh",
    lead: "Làm lại các bước này mỗi khi muốn đổi sang ô khác.",
    steps: [
      {
        title: "Về chế độ chụp ảnh tĩnh",
        note: "Nhấn nút Still/Movie/S&Q trên đỉnh máy đến khi góc trái màn hình hiện biểu tượng máy ảnh. Ở chế độ quay phim, máy dùng bộ M1–M4 khác.",
      },
      {
        title: "Mở Shoot Mode",
        path: ["MENU", "Camera Settings1", "Shoot Mode"],
        note: "Menu tiếng Việt: Cài đặt máy ảnh1 › Chế độ chụp.",
      },
      {
        title: "Chọn MR · Recall Camera Set.",
        note: "Trong dãy biểu tượng iAuto, P, A, S, M…, chọn MR (Gọi lại cài đặt). Màn hình hiện các ô 1, M1, M2, M3, M4.",
      },
      {
        title: "Chọn ô và nhấn nút giữa",
        note: "Xoay vòng xoay để chọn M1–M4, rồi nhấn nút giữa để áp dụng.",
      },
      {
        title: "Kiểm tra màn hình chụp",
        note: "Chế độ, tốc, ISO và cân bằng trắng đổi theo ô vừa gọi. Chưa gắn lens thì khẩu độ hiện F--.",
      },
    ],
  },
];

export const recallWarning = {
  title: "Đừng nhầm MR Memory với MR Recall",
  text: "Hai mục dùng chung biểu tượng MR. Mục Memory (Bộ nhớ cài đặt) dùng để lưu: bản xem trước giống nhau ở mọi ô, và nhấn nút giữa sẽ ghi đè file bạn vừa chép (máy báo Registered). Muốn áp dụng, luôn đi từ Shoot Mode.",
};

export const recallStatus =
  "Đã thử trên ZV-E10 bán tại Việt Nam (PAL) ngày 06/11/2026: máy gọi lại được bộ file tạo từ trang này. Cân bằng trắng, Picture Profile và lấy nét chưa được kiểm tra riêng từng mục trên máy, hãy xem lại sau lần gọi đầu tiên. Luôn sao lưu thư mục SETTING cũ trước khi ghi đè.";

export function recallGuideText(opts?: { setName: string; labels: string[] }): string {
  const lines = ["HƯỚNG DẪN NẠP BỘ M1–M4 CHO ZV-E10", ""];
  if (opts) {
    lines.push(opts.setName, "");
    opts.labels.forEach((label, i) => {
      lines.push(`M${i + 1} · ${label}`);
    });
    lines.push("");
  }
  for (const g of recallGuide) {
    lines.push(g.title.toUpperCase(), g.lead);
    g.steps.forEach((s, i) => {
      lines.push(`${i + 1}. ${s.title}${s.path ? ": " + s.path.join(" > ") : ""}`);
      if (s.note) lines.push(`   ${s.note}`);
    });
    lines.push("");
  }
  lines.push(`LƯU Ý: ${recallWarning.title}. ${recallWarning.text}`, "", recallStatus);
  return lines.join("\n");
}

// Chữ hiện của từng giá trị ZV-E10. Dùng chung cho lựa chọn trong ô và nhãn "Mặc định" (SlotCard).
export const apertureLabel = (value: string) => `F${value}`;

export const valueLabels: Record<string, Record<string, string>> = {
  iso: { auto: "AUTO" },
  wbMode: { awb: "AWB", ctemp: "Nhiệt độ màu (K)" },
  ppOn: { off: "Tắt Picture Profile", on: "PP của file nền" },
  metering: {
    multi: "Đa điểm",
    center: "Trung tâm",
    "spot-standard": "Điểm: Tiêu chuẩn",
    "spot-large": "Điểm: Lớn",
    entire: "Trung bình toàn khung",
    highlight: "Vùng sáng",
  },
  expCompSet: { "ambient-only": "Chỉ môi trường", "ambient-flash": "Môi trường & flash" },
  flashMode: { "fill-flash": "Đèn flash cưỡng bức", "slow-sync": "Đồng bộ chậm", "rear-sync": "Đồng bộ sau" },
  focusArea: {
    wide: "Rộng",
    zone: "Vùng",
    "flexible-spot-l": "Điểm linh hoạt: L",
    "tracking-zone": "Theo dõi: Vùng",
    "tracking-flexible-spot-l": "Theo dõi: Điểm linh hoạt L",
  },
  facePriority: { off: "Tắt", on: "Bật" },
  preAF: { off: "Tắt", on: "Bật" },
  awbPriority: { standard: "Chuẩn", ambience: "Môi trường", white: "Trắng" },
  softSkin: { off: "Tắt", low: "Bật: Thấp", mid: "Bật: Trung bình", high: "Bật: Cao" },
  autoReview: { off: "Tắt", "2s": "2 giây", "5s": "5 giây", "10s": "10 giây" },
  steadyShot: { off: "Tắt", on: "Bật" },
  eFrontCurtain: { off: "Tắt", on: "Bật" },
  liveView: { "setting-effect-off": "Tắt hiệu ứng cài đặt", "setting-effect-on": "Bật hiệu ứng cài đặt" },
};

// Chữ nhãn Giữ: plain khi không có file nền; còn lại ghép từ giá trị PAL và NTSC của file nền.
export const keepCopy = {
  value: {
    plain: "Mặc định",
    unknown: "Mặc định (chưa rõ giá trị)",
    same: (label: string) => `Mặc định: ${label}`,
    differ: (pal: string, ntsc: string) => `Mặc định: ${pal} (NTSC: ${ntsc})`,
  },
  mode: {
    plain: "Mặc định",
    unknown: "Mặc định (chưa rõ giá trị)",
    same: (label: string) => `Mặc định (${label})`,
    differ: (pal: string, ntsc: string) => `Mặc định (${pal}/${ntsc})`,
  },
};

export const presetConsole = {
  copySlot: "Chép từ ô khác",
  copyFrom: (n: number) => `M${n}`,
  slotEditor: "Nhóm cài đặt của ô",
  groups: [
    { id: "exposure", label: "Phơi sáng" },
    { id: "focus", label: "Lấy nét" },
    { id: "color", label: "Màu" },
    { id: "camera", label: "Máy" },
  ] as const,
  summary: {
    mode: "Chế độ chụp",
    aperture: "Khẩu độ",
    shutter: "Tốc độ màn trập",
    iso: "ISO",
    focus: "Chế độ lấy nét",
    focusArea: "Vùng lấy nét",
    metering: "Chế độ đo sáng",
    facePriority: "Ưu tiên mặt",
    softSkin: "Làm mịn da",
    autoReview: "Tự động xem lại",
    flashMode: "Chế độ flash",
    expCompSet: "Cài đặt bù sáng",
    awbPriority: "Ưu tiên trong AWB",
    preAF: "Pre-AF",
    steadyShot: "SteadyShot",
    eFrontCurtain: "Màn trập trước điện tử",
    liveView: "Hiển thị Live View",
    wb: "Cân bằng trắng",
    color: "Màu",
    keep: "Giữ nguyên",
    custom: "Tùy chỉnh",
  },
  notStoredTitle: "Các bước không lưu được vào ô nhớ",
};

// PP2–PP10 banks (Color Bank recipes for M1–M4; max 9 per slot)
export const ppBanksUI = {
  empty: "Chưa có bank nào. Thêm bank để dùng PP2–PP10.",
  addNumber: "Số bank",
  addRecipe: "Công thức",
  add: "Thêm bank",
  edit: "Chỉnh thông số",
  customName: "Tự chỉnh",
  removeBank: (k: number) => `Xóa PP${k}`,
  bankLabel: (k: number, name: string) => `PP${k} · ${name}`,
  note: "Máy ảnh giữ một cân bằng trắng cho cả ô nhớ; file lưu WB của PP1. Khi bật PP2–PP10 trên máy, bạn cần chỉnh WB tay theo danh sách dưới.",
};

// Thanh tab trên cùng. match: các đường dẫn làm tab sáng lên ("/" chỉ khớp đúng trang chủ)
// Thanh điều hướng: launcher các app, tìm kiếm, túi đồ, cài đặt.
export const nav = {
  siteName: "alphacolorlab.com",
  tabBarLabel: "Ứng dụng",
  skipLink: "Bỏ qua đến nội dung",
  apps: [
    { href: "/colors", label: "Color Bank", match: ["/colors", "/do-thi/colors"] },
    { href: "/wiki", label: "Product Wiki", match: ["/wiki", "/do-thi/wiki"] },
    { href: "/blog", label: "Blog", match: ["/blog", "/bo-m1-m4", "/do-thi/blog"] },
  ] as { href: string; label: string; match: string[] }[],
};

// Trang tài khoản /tai-khoan: mở từ menu cài đặt (bánh răng) trên thanh điều hướng, chứa túi đồ
export const account = {
  guest: "Khách",
  // Nút bánh răng trên thanh điều hướng và tiêu đề menu thả xuống của nó
  menu: "Cài đặt",
  bag: "Hồ sơ và túi đồ",
  graph: (app: string) => `Xem đồ thị ${app}`,
  graphHere: "Xem trang này trên đồ thị",
  help: "Hướng dẫn",
};

// Trang hướng dẫn /huong-dan: câu hỏi thường gặp dạng disclosure list
export const help = {
  title: "Hướng dẫn",
  description: "Câu hỏi thường gặp: máy được hỗ trợ, có cần tài khoản không, cách dùng đồ thị, Memory Recall M1–M4, túi đồ và hồ sơ.",
  sections: [
    {
      title: "Bắt đầu",
      items: [
        {
          q: "Máy ảnh nào được hỗ trợ?",
          link: { href: MENU_ARTICLE, label: "Mở bài menu máy ảnh" },
          a: "Hướng dẫn menu có riêng cho ZV-E10, A6400, A6700, A7C II và A7 V, trong bài Menu máy ảnh tối ưu cho người mới ở chặng 1 của Blog. Máy Sony khác thì trang mở sẵn đường menu của máy cùng kiểu menu, nên vài mục có thể khác. Bộ Memory Recall M1–M4 tải sẵn hiện chỉ dành cho ZV-E10.",
        },
        {
          q: "\"Của tôi\" và \"Tất cả\" khác nhau thế nào?",
          a: "Thêm máy và ống kính vào túi đồ ở menu cài đặt (bánh răng) › Hồ sơ và túi đồ, rồi cuộn xuống đồ thị ở trang chủ và bấm Tối ưu nội dung và Truy cập. Từ đó Color Bank và các đồ thị chỉ hiện nội dung nối với sản phẩm của bạn: bài viết, kiến thức, công thức màu. Giáo trình Blog luôn hiện đủ bài để bạn học theo thứ tự. Product Wiki luôn hiện đủ sản phẩm. Chọn Tất cả ở đầu danh sách hoặc trong menu cài đặt để xem toàn bộ. Mục nào không có nội dung nối với túi đồ thì vẫn hiện đủ.",
        },
        {
          q: "Máy để tiếng Anh, tra tên menu tiếng Việt ở đâu?",
          link: { href: "/blog/ten-menu", label: "Tra tên menu Anh–Việt" },
          a: "Gõ tên tiếng Anh trên máy vào ô tìm kiếm, hoặc mở trang Tra tên menu Anh–Việt trong Blog. Mỗi mục có tên tiếng Anh, tên tiếng Việt, một câu giải thích và bài liên quan nếu có. Trang gồm các mục chụp ảnh và quay phim hay dùng trên ZV-E10, A6400, A6700, A7C II và A7 V, không phải toàn bộ menu.",
        },
        {
          q: "Người mới nên đọc Blog từ đâu?",
          link: { href: "/blog", label: "Mở Blog" },
          a: "Blog là một giáo trình 9 chặng, đi từ ngày đầu cầm máy tới phơi sáng, lấy nét, bố cục, màu sắc, ánh sáng khó, thông số máy, quay phim và kỹ thuật nâng cao. Bấm Bắt đầu ở đầu trang Blog để mở bài đầu tiên. Bài nào cần kiến thức khác thì ghi ở ô Cần biết trước đầu bài. Danh sách kiểm trong bài tick được khi bạn làm theo. Cuối mỗi bài chính có vài câu hỏi, trả lời đúng hết thì bài được tính là đã học. Câu từng trả lời sai hiện lại ở phần Ôn tập sau 1, 3 và 7 ngày. Cuối mỗi chặng có bài kiểm tối đa 10 câu. Nút Học tiếp luôn đưa bạn tới bài chính đầu tiên chưa học. Tiến độ và dấu tick chỉ lưu trên trình duyệt này.",
        },
        {
          q: "Phần Thử ngay và Thực hành trong bài dùng thế nào?",
          a: "Thử ngay là tranh mô phỏng: kéo khẩu độ, tốc độ, ISO hoặc nhiệt độ màu để thấy ảnh đổi, kèm một nhiệm vụ nhỏ. Thực hành là phần chấm ảnh bạn chụp: chọn file JPEG gốc hoặc ARW, trang đọc thông số và vùng sáng tối rồi báo tiêu chí nào đạt. Ảnh chỉ được đọc trên máy của bạn, không gửi đi và không lưu. Hai phần này không bắt buộc để được tính là đã học.",
        },
        {
          q: "Học trên điện thoại rồi học tiếp trên máy tính được không?",
          link: { href: "/blog/tien-do", label: "Mang tiến độ sang máy khác" },
          a: "Được. Mở trang Mang tiến độ sang máy khác, bấm Chép link tiến độ rồi mở link đó trên máy kia và bấm Gộp vào máy này. Bài đã học, câu cần ôn và dấu tick được gộp thêm, không xóa gì đang có. Hai máy không tự đồng bộ.",
        },
        {
          q: "Trang có theo dõi tôi không?",
          a: "Trang không biết bạn là ai. Thống kê, khi được bật, chỉ đếm số lần: mở một bài, sai một câu, đạt quiz, chọn một lối ở trang chủ, xem kết quả tư vấn, bấm Tôi có máy này và tải bộ M1–M4. Thống kê không ghi câu trả lời tư vấn, không kèm tài khoản, cookie, địa chỉ IP hay mã nhận dạng nào. Trình duyệt bật Do Not Track hoặc Global Privacy Control thì không được đếm. Ảnh trong phần Thực hành không bao giờ rời máy bạn.",
        },
        {
          q: "Có cần đăng nhập Google không?",
          a: "Không. Mọi trang, kể cả Color Bank, Product Wiki, Blog và đồ thị, mở tự do, không cần tài khoản. Túi đồ, bản mod màu, danh sách so sánh, hồ sơ và máy đang chọn lưu trên trình duyệt của máy này. Cài đặt nằm ở nút bánh răng góc trên phải.",
        },
      ],
    },
    {
      title: "Đồ thị",
      items: [
        {
          q: "Cách chọn và mở một nút trên đồ thị?",
          a: "Bấm (hoặc chạm) một nút để chọn, các nút nối với nó xếp thành vòng. Bấm lần nữa vào nút đó để mở trang. Gõ tên vào ô tìm kiếm trên thanh điều hướng để bay thẳng tới nút.",
        },
        {
          q: "Cách điều khiển đồ thị?",
          link: { href: "/do-thi/wiki", label: "Mở đồ thị Product Wiki" },
          a: "Kéo nền để xoay, kéo một nút để dời nó, chụm hai ngón hoặc lăn chuột để zoom (ở trang chủ dùng Ctrl/⌘ + lăn). Bấm nền hoặc Esc để về toàn cảnh. Phím mũi tên đi qua các nút kề, Enter để chọn rồi mở.",
        },
      ],
    },
    {
      title: "Memory Recall M1–M4",
      items: [
        {
          q: "Máy bán ở Việt Nam dùng file nào?",
          a: "Máy bán ở Việt Nam là hệ PAL: file DAT có tên CAMPR0xP.DAT (chữ P cuối cùng, ví dụ CAMPR01P.DAT). Nếu máy bạn là NTSC (bán ở Mỹ, Nhật…) thì tên file là CAMPR0xN.DAT.",
        },
        {
          q: "Cách gọi lại Memory Recall trên máy?",
          a: "MENU › Cài đặt máy ảnh1 › Chế độ chụp › MR, rồi chọn ô M1–M4. Đừng chọn mục Memory: đó là mục lưu, nhấn nút giữa sẽ ghi đè file bạn vừa chép.",
        },
        {
          q: "Cách chép file vào thẻ?",
          link: { href: SET_ARTICLE, label: "Mở bài có bộ M1–M4" },
          a: "Bấm Tải ZIP 4 file ở bộ M1–M4, giải nén, chép thư mục PRIVATE vào gốc thẻ và chọn gộp khi máy tính hỏi. Tháo thẻ an toàn rồi tắt và bật lại máy ảnh. Muốn giữ bộ cũ thì sao lưu thư mục PRIVATE/SONY/SETTING/E10 trước.",
        },
        {
          q: "Bộ M1–M4 chia sẻ là gì và lấy ở đâu?",
          link: { href: SET_ARTICLE, label: "Mở bài có bộ M1–M4" },
          a: "Bộ cài sẵn bốn ô nhớ cho ZV-E10, nằm trong bài viết của Blog. Mỗi bộ hiện đủ cài đặt của từng ô. Chọn hệ PAL hoặc NTSC rồi bấm Tải ZIP 4 file để lấy bộ đó.",
        },
        {
          q: "Sưu tầm bộ để làm gì?",
          link: { href: "/tai-khoan", label: "Mở hồ sơ" },
          a: "Bấm Sưu tầm ở trang một bộ để bộ đó hiện trong mục Bộ đã sưu tầm của hồ sơ. Danh sách này lưu trên máy này, như túi đồ.",
        },
      ],
    },
    {
      title: "Túi đồ và hồ sơ",
      items: [
        {
          q: "Tôi vừa có máy, bắt đầu từ đâu?",
          link: { href: "/", label: "Mở trang chủ" },
          a: "Ở trang chủ, bấm Bắt đầu, chọn Tôi vừa có máy rồi chọn tên máy. Trang thêm máy vào túi đồ và mở bài menu đúng kiểu menu của máy. Ở trang sản phẩm của một máy ảnh, nút Tôi có máy này làm việc tương tự.",
        },
        {
          q: "Cách thêm máy, ống kính hay phụ kiện vào túi đồ?",
          a: "Nhập tên hoặc mã Sony (ví dụ A6400, FE 50mm F1.8) vào ô Túi đồ và bấm Thêm. Gõ sai có gợi ý các sản phẩm gần giống. Bỏ một món có nút Hoàn tác 5 giây để phục hồi.",
        },
        {
          q: "Cách chia sẻ hồ sơ và túi đồ?",
          link: { href: "/tai-khoan", label: "Mở hồ sơ" },
          a: "Mở menu cài đặt (bánh răng) › Hồ sơ và túi đồ, bấm Chia sẻ hồ sơ. Link chứa tên, ảnh đại diện, giới thiệu, liên kết và túi đồ của bạn tại lúc bấm; người nhận chỉ xem được.",
        },
      ],
    },
  ],
};

// Trang chủ "/" (Landing): màn 1 giới thiệu với nút Bắt đầu; màn 2 ba lối theo nhu cầu; màn 3 đồ thị tổng hợp toàn màn hình, nút vào dự án ở góc dưới phải
export const landing = {
  graphLabel: "Đồ thị tổng hợp: máy, ống kính, công thức màu, bài viết và kiến thức, nối với nhau",
  // Tiêu đề lớp giới thiệu: "color" tô dải màu đổi sắc
  intro: {
    title: ["alpha", "color", "lab.com"] as const,
    // Mỗi đoạn 2 dòng, xuống hàng đúng chỗ ngắt ý (từ md); điện thoại thì chảy tự nhiên
    lines: [
      ["Cài máy ảnh Sony Alpha đúng theo menu trên máy, nhanh và chính xác,", "kèm bộ cài đặt tạo sẵn để nạp thẳng vào máy."],
      ["Kiến thức về sản phẩm, ánh sáng và màu sắc được nối với nhau bằng từ khóa,", "thành một hệ thống liền mạch thay vì những mảnh rời rạc."],
    ],
  },
  start: "Bắt đầu",
  needs: {
    title: "Bạn đang cần gì?",
    buy: { title: "Tôi sắp mua máy", href: "/wiki/tu-van", photo: "/advisor/start-phone.webp" },
    // Bấm thì hiện danh sách máy; chọn máy là thêm vào túi đồ và mở bài menu đúng máy
    own: { title: "Tôi vừa có máy", photo: "/advisor/worry-hard.webp", pick: "Bạn có máy nào?", other: { title: "Máy khác", href: "/wiki" } },
    color: { title: "Tôi muốn tìm màu", href: "/colors", photo: "/advisor/tone-warm.webp" },
    graph: "Xem đồ thị",
  },
};

// Cá nhân hóa theo túi đồ: nút bật/tắt trên đồ thị và đầu các danh sách
export const personal = {
  label: "Nội dung hiển thị",
  // Nhãn ngắn cho hàng trong menu cài đặt (menu hẹp)
  short: "Nội dung",
  mine: "Của tôi",
  all: "Tất cả",
  tip: {
    term: "Của tôi",
    lines: [
      { t: "Chỉ hiện nội dung nối với sản phẩm trong túi đồ của bạn: bài viết, kiến thức, công thức màu. Product Wiki luôn hiện đủ sản phẩm." },
      { t: "Chọn Tất cả để xem toàn bộ. Đổi túi đồ ở trang Hồ sơ và túi đồ." },
    ],
  },
};

// Landing: nút vào dự án và h1 cho trình đọc màn hình
export const access = {
  // Túi đồ có món: bật cá nhân hóa rồi vào dự án
  optimize: "Tối ưu nội dung và Truy cập",
  // Túi trống: mở app đang xem ở chú giải, chưa chọn thì Blog
  open: (app: string) => `Mở ${app}`,
  pageTitle: "Bản đồ kiến thức máy ảnh Sony",
};

// Module túi đồ: một ô nhập và nút Thêm, không giới hạn số món
export const gearManager = {
  title: "Túi đồ",
  inputLabel: "Tên hoặc mã sản phẩm",
  placeholder: "Ví dụ: A6400, ILCE-7CM2, FE 50mm F1.8",
  add: "Thêm",
  unsupportedTitle: "Sản phẩm này chưa được hỗ trợ",
  unsupported: (q: string) => `"${q}" chưa có trong dự án. Thử gõ đúng tên hoặc mã Sony, ví dụ A7 IV hoặc ILCE-7M4.`,
  close: "Đóng",
  added: (name: string) => `Đã thêm ${name}`,
  already: (name: string) => `${name} đã có trong túi`,
  groups: { body: "Máy ảnh", lens: "Ống kính", acc: "Phụ kiện" },
  suggest: "Gợi ý gần nhất:",
  productWiki: "Duyệt Product Wiki",
};

// Trang hồ sơ /tai-khoan (chủ hồ sơ) và /ho-so#… (link chia sẻ, chỉ xem)
export const profile = {
  title: "Hồ sơ",
  /** Mô tả trang /tai-khoan và /ho-so cho công cụ tìm kiếm */
  description: "Hồ sơ túi đồ Sony: máy ảnh, ống kính và phụ kiện bạn đang dùng, kèm giới thiệu và liên kết, chia sẻ bằng một đường link.",
  sharedDescription: "Xem túi đồ Sony mà người khác chia sẻ qua link: máy ảnh, ống kính và phụ kiện họ đang dùng.",
  sharedTitle: (name: string) => `Túi đồ của ${name}`,
  edit: "Sửa hồ sơ",
  save: "Lưu",
  cancel: "Hủy",
  share: "Chia sẻ hồ sơ",
  shareText: (name: string) => `Túi đồ Sony của ${name}`,
  username: "Tên người dùng",
  bio: "Giới thiệu",
  bioPlaceholder: "Bạn chụp gì, quay gì với bộ máy này?",
  noIntro: "Chưa có giới thiệu hoặc liên kết.",
  links: "Liên kết",
  linkPlaceholder: "instagram.com/ten-ban",
  addLink: "Thêm liên kết",
  removeLink: "Bỏ liên kết",
  badLink: "Liên kết phải bắt đầu bằng http:// hoặc https://, ví dụ instagram.com/ten-ban.",
  stats: (body: number, lens: number, acc: number) => [`${body} máy ảnh`, `${lens} ống kính`, `${acc} phụ kiện`],
  addTitle: "Thêm đồ",
  empty: "Túi đồ đang trống",
  remove: (name: string) => `Bỏ ${name} khỏi túi`,
  removed: (name: string) => `Đã bỏ ${name}`,
  undo: "Hoàn tác",
  view: (name: string) => `Xem ${name} trong Product Wiki`,
  badShare: "Liên kết hồ sơ không đọc được. Nhờ người gửi chia sẻ lại.",
  /** /ho-so mở không kèm link chia sẻ */
  noShare: "Trang này hiện túi đồ Sony mà người khác chia sẻ qua link. Bạn cũng có thể tạo hồ sơ túi đồ của mình rồi chia sẻ.",
  makeYours: "Tạo túi đồ của bạn",
  shareInfo: "Liên kết chia sẻ chứa sẵn tên, ảnh đại diện, giới thiệu, liên kết và túi đồ của bạn lúc bấm chia sẻ. Sửa hồ sơ sau đó thì chia sẻ lại để có liên kết mới.",
  shared: "Đã chép hồ sơ",
};

// PWA: tên và mô tả khi cài trang thành ứng dụng
export const appInfo = {
  name: "alphacolorlab.com",
  shortName: "alphacolorlab.com",
  description: "Cài máy ảnh Sony Alpha đúng theo menu trên máy, kèm bộ cài đặt tạo sẵn và hệ thống kiến thức sản phẩm, ánh sáng, màu sắc nối với nhau bằng từ khóa. Chạy cả khi không có mạng.",
};

// Giải thích thuật ngữ cho người mới, hiện trong nút "i" (InfoTip). Tên chế độ theo bộ nhớ dịch ILDC; tốc độ khung hình theo Help Guide ZV-E10.
export type GlossaryEntry = { term: string; lines: { k?: string; t: string }[] };

// Lượt giải mã trên /admin/decode (chỉ khi npm run dev): lượt tiếp theo, kết quả sau mỗi lượt, bảng tham số. Tiến độ chỉ khi showDecodeStatus. (app/components/decode/*, app/admin/decode/*, app/components/decode/RoundRunner.tsx)
export const decodeConsole = {
  round: {
    title: "Kết quả giải mã",
    empty: "Lượt này chưa đọc được giá trị nào từ file máy lưu.",
    confirmed: (n: number, fresh: number) =>
      fresh > 0 ? `Xác nhận ${n} giá trị, trong đó ${fresh} giá trị mới` : `Xác nhận ${n} giá trị`,
    newMark: "mới",
    codeOf: "mã",
    learned: (n: number) => `Học được ${n} mã mới`,
    located: (n: number) => `Định vị ${n} cài đặt`,
    locatedLine: (name: string, slot: number, wheres: string, total: number) =>
      `${name}, M${slot}: ${wheres}${total > 4 ? ` và ${total - 4} vị trí khác` : ""}`,
    problems: (n: number) => `${n} mục cần làm lại`,
    mismatch: (slot: number, name: string, expected: string, actual: string | null) =>
      `M${slot} · ${name}: cài ${expected}, máy lưu ${actual ?? "không đọc được"}`,
    ambiguous: (slot: number, names: string) => `M${slot}: chưa phân biệt được ${names}`,
    devSave: "Lưu lượt này vào dự án",
    devSaved: (dir: string) => `Đã lưu vào ${dir}`,
    devFailed: (err: string) => `Chưa lưu được: ${err}`,
    devNetwork: "không kết nối được máy chủ dev",
  },
  table: {
    title: "Bảng tham số",
    setting: "Mục",
    all: "Tất cả",
    missing: "Còn thiếu",
    noMissing: "Không còn mục nào thiếu.",
    groups: { exposure: "Phơi sáng", af: "AF", color: "Màu & da", display: "Hiển thị", other: "Khác" },
    subgroups: { pp: "Picture Profile" },
    cell: (name: string, camera: string, confirmed: number, total: number) =>
      `${name} trên ${camera}: ${confirmed}/${total} giá trị đã xác nhận`,
    absent: "Không có trên máy này",
    detailsOf: (name: string) => `Chi tiết ${name}`,
    legend: {
      confirmed: "Đã xác nhận",
      predicted: "Có mã, chưa thấy",
      pending: "Đã định vị, chưa có mã",
      unknown: "Chưa định vị",
    },
    where: "Vị trí",
    notLocated: "Chưa định vị",
    evidence: "File máy thật",
    noEvidence: "Chưa có file máy thật",
    codecOnly: "Chỉ có trong codec",
    priority: "Ưu tiên ở lượt tới",
    priorityOn: "Đang ưu tiên",
    numeric: "Cài đặt số: không đếm theo giá trị",
    scale: "Thang số",
    candidates: {
      title: "Mã và vị trí ứng viên từ các lượt đã lưu",
      none: "Chưa có ứng viên nào. Lưu một lượt có mục chưa có mã hoặc chưa định vị để thấy ở đây.",
      code: (value: string, raw: string, where: string) => `${value}: mã ${raw} tại ${where}`,
      locate: (value: string, changes: string) => `${value}: đổi ở ${changes}`,
      ambiguous: (changes: string) => `Chưa tách được, nhiều mục cùng đổi: ${changes}`,
      mismatch: (value: string, actual: string) => `Đề yêu cầu ${value}, file ghi ${actual}`,
      round: "Lượt",
    },
    cellLegend: { done: "Đủ giá trị", partial: "Còn thiếu giá trị", none: "Chưa định vị", scale: "Thang số: đã định vị" },
    observed: (n: number) => `Đã thấy ${n} giá trị khác nhau`,
  },
  strip: {
    located: (n: number, total: number) => `Định vị ${n}/${total} cài đặt`,
    confirmed: (n: number, total: number) => `Xác nhận ${n}/${total} giá trị`,
    roundsLeft: (n: number) => `Còn khoảng ${n} lượt`,
    roundsDone: "Đã đủ, không cần thêm lượt",
    roundsUnknown: "Chưa đủ dữ liệu để ước lượng số lượt",
  },
  next: {
    title: "Lượt giải mã tiếp theo",
    need: "Cần giải mã",
    keep: "Giữ để kiểm tra",
    emptySlot: "Ô này không có mục để giải mã.",
    yield: (confirm: number, learn: number, locate: number, steps: number) =>
      `Dự kiến xác nhận ${confirm} giá trị, học ${learn} mã mới ở ${locate} cài đặt, trong ${steps} bước.`,
    another: "Lập lượt khác",
    loading: "Đang lập lượt...",
    planError: "Chưa lập được lượt. Thử lập lượt khác.",
  },
  runner: {
    start: "Chạy một lượt giải mã",
    backupTitle: "Sao lưu M1–M4 hiện tại",
    missionTitle: "Cài 4 ô nhớ theo đề",
    verifyTitle: "Kiểm tra và phân tích",
    backupLead: "Lượt này ghi đè 4 ô M1–M4 trên thẻ. Chọn thư mục thẻ để sao lưu các ô hiện tại trước.",
    backupWarning: "Tải bản sao lưu về máy trước khi làm tiếp. Sau khi lưu đủ 4 ô, ô cũ không còn trên thẻ nữa.",
    unsupported: "Cần Chrome hoặc Edge trên máy tính để đọc và ghi thẻ. Trình duyệt này chưa hỗ trợ.",
    selectCard: "Chọn thư mục thẻ",
    selecting: "Đang chọn...",
    selectCardError: "Chưa chọn được thư mục thẻ. Kiểm tra quyền truy cập và thử lại.",
    found: (n: number) => `Đã tìm được ${n} file M1–M4`,
    downloadBackup: "Tải bản sao lưu (ZIP)",
    close: "Đóng",
    next: "Tiếp tục",
    missionLead: "Cài từng ô theo đề, lưu từng ô trên máy, rồi đánh dấu ô đã lưu.",
    slotZve10: (n: number) => `M${n} · Cài đặt máy ảnh1 › Camera Set. Memory › M${n}`,
    slotA6400: (n: number) => `M${n} · MENU › Camera Settings1 › Memory › M${n}`,
    saved: "Đã lưu ô này",
    missionNote: "Lưu theo thứ tự M1 → M2 → M3 → M4, rồi đọc thẻ.",
    back: "Quay lại",
    readCard: "Đọc thẻ",
    checking: "Đang kiểm tra...",
    readError: "Chưa đọc được thẻ. Kiểm tra thẻ rồi đọc lại.",
    passed: "Lượt đạt. Phát hiện đã được ghi nhận trên trình duyệt này.",
    checkLine: (slot: number, setting: string, expected: string, actual: string | null) =>
      `M${slot} · ${setting}: cần ${expected}, file đang là ${actual ?? "không đọc được"}`,
    retry: (slots: string) => `Làm lại các ô: ${slots}`,
    readAgain: "Đọc lại thẻ",
    restore: "Khôi phục M1–M4 cũ",
    restoreNote: "Ghi lại file M1–M4 đã sao lưu lên thẻ, rồi đọc lại để kiểm tra.",
    restoring: "Đang khôi phục...",
    restored: "Đã khôi phục M1–M4 cũ.",
    restoreError: "Chưa khôi phục được. Kiểm tra thẻ rồi thử lại.",
  },
  admin: {
    title: "Bảng tham số giải mã",
    camera: "Máy",
    toPresets: "Quản lý bộ preset",
    toDecode: "Bảng tham số giải mã",
  },
};

export const glossary: Record<"system" | "shootMode" | "aperture" | "shutter" | "iso" | "focus" | "focusArea" | "metering" | "facePriority" | "softSkin" | "autoReview" | "preAF" | "flashMode" | "expCompSet" | "awbPriority" | "steadyShot" | "eFrontCurtain" | "liveViewDisplay", GlossaryEntry> = {
  system: {
    term: "PAL và NTSC",
    lines: [
      { t: "Hai chuẩn video, quyết định tốc độ khung hình khi quay phim." },
      { k: "PAL:", t: "25p, 50p, 100p. Mặc định trên máy bán tại Việt Nam và châu Âu." },
      { k: "NTSC:", t: "24p, 30p, 60p, 120p. Mặc định trên máy bán tại Mỹ và Nhật." },
      { t: "Máy chỉ đọc file M1–M4 đúng hệ đang đặt, nên hãy chọn giống máy của bạn." },
      { k: "Kiểm tra:", t: "MENU, Setup, NTSC/PAL Selector." },
    ],
  },
  shootMode: {
    term: "Chế độ chụp",
    lines: [
      { k: "P · Tự động chương trình:", t: "máy tự chọn khẩu độ và tốc độ. Dễ nhất cho người mới." },
      { k: "A · Ưu tiên khẩu độ:", t: "bạn chọn khẩu độ để phông nền mờ nhiều hay ít, máy lo tốc độ." },
      { k: "S · Ưu tiên tốc độ màn trập:", t: "bạn chọn tốc độ để đóng băng hay làm nhòe chuyển động, máy lo khẩu độ." },
      { k: "M · Phơi sáng thủ công:", t: "bạn tự chọn cả khẩu độ và tốc độ." },
      { k: "Mặc định:", t: "máy nhận giá trị của file nền, không phải giá trị đang có trên máy. PAL và NTSC có thể khác nhau." },
    ],
  },
  aperture: {
    term: "Khẩu độ",
    lines: [
      { t: "Độ mở của ống kính, ghi bằng số F như F1.8, F4, F8." },
      { k: "Số F nhỏ:", t: "mở to, vào nhiều sáng, phông nền mờ mạnh." },
      { k: "Số F lớn:", t: "mở hẹp, ít sáng hơn, cảnh rõ từ trước ra sau." },
      { t: "Có tác dụng ở chế độ A và M. Chưa gắn ống kính thì máy hiện F--." },
    ],
  },
  shutter: {
    term: "Tốc độ màn trập",
    lines: [
      { t: "Thời gian màn trập mở cho cảm biến nhận sáng, ví dụ 1/125 giây." },
      { k: "Nhanh (1/500 trở lên):", t: "đóng băng chuyển động, ảnh tối hơn." },
      { k: "Chậm (1/30 trở xuống):", t: "ảnh sáng hơn, nhưng dễ nhòe nếu tay rung hay chủ thể di chuyển." },
      { t: "Có tác dụng ở chế độ S và M." },
    ],
  },
  iso: {
    term: "ISO",
    lines: [
      { t: "Độ nhạy sáng của cảm biến." },
      { k: "ISO thấp (100–400):", t: "ảnh sạch, cần đủ sáng." },
      { k: "ISO cao (3200 trở lên):", t: "chụp được chỗ tối, nhưng ảnh nhiễu hạt hơn." },
      { k: "AUTO:", t: "máy tự chọn theo ánh sáng. Hợp với người mới." },
    ],
  },
  focus: {
    term: "Chế độ lấy nét",
    lines: [
      { k: "AF-C · AF liên tục:", t: "máy bám nét liên tục khi bạn nhấn nửa nút chụp. Hợp chủ thể di chuyển. Chuyên gia Sony khuyên dùng mặc định." },
      { k: "AF-S · AF một lần:", t: "khóa nét một lần khi nhấn nửa nút. Hợp chủ thể đứng yên." },
      { k: "MF · Lấy nét tay:", t: "xoay vòng lấy nét trên ống kính." },
      { k: "Mặc định:", t: "máy nhận giá trị của file nền, không phải giá trị đang có trên máy. PAL và NTSC có thể khác nhau." },
    ],
  },
  focusArea: {
    term: "Vùng lấy nét",
    lines: [
      { k: "Rộng:", t: "máy tự chọn điểm nét trên toàn khung." },
      { k: "Vùng:", t: "bạn chọn một vùng, máy lấy nét trong vùng đó." },
      { k: "Điểm linh hoạt: L:", t: "máy lấy nét từ một điểm lớn mà bạn chọn." },
      { k: "Theo dõi: Vùng:", t: "bám chủ thể khi nhấn nửa nút chụp, bắt đầu từ vùng đã chọn. Chuyên gia Sony khuyên dùng." },
      { k: "Theo dõi: Điểm linh hoạt L:", t: "bám chủ thể từ một điểm lớn." },
      { t: "ZV-E10 mặc định chỉ hiện 5 kiểu này (Giới hạn vùng lấy nét / Focus Area Limit)." },
      { k: "Mặc định:", t: "máy nhận giá trị của file nền, không phải giá trị đang có trên máy. PAL và NTSC có thể khác nhau." },
    ],
  },
  metering: {
    term: "Chế độ đo sáng",
    lines: [
      { k: "Đa điểm:", t: "Đo cả khung, hợp đa số cảnh, khuyên dùng." },
      { k: "Trung tâm:", t: "Ưu tiên giữa khung." },
      { k: "Điểm: Tiêu chuẩn:", t: "Đo vùng nhỏ ở giữa." },
      { k: "Điểm: Lớn:", t: "Đo vùng lớn hơn ở giữa." },
      { k: "Trung bình toàn khung:", t: "Trung bình cộng cả khung." },
      { k: "Vùng sáng:", t: "Ưu tiên vùng sáng nhất để tránh cát cứng." },
      { k: "Mặc định:", t: "máy nhận giá trị của file nền, không phải giá trị đang có trên máy. PAL và NTSC có thể khác nhau." },
    ],
  },
  facePriority: {
    term: "Ưu tiên mặt (đa điểm)",
    lines: [
      { t: "Khi đo Đa điểm, máy đo sáng theo khuôn mặt nhận diện được, khuyên dùng Bật." },
      { t: "Chỉ có tác dụng khi đo Đa điểm." },
    ],
  },
  softSkin: {
    term: "Làm mịn da",
    lines: [
      { k: "Tắt:", t: "Không làm mịn." },
      { k: "Bật: Thấp:", t: "Làm mịn da nhẹ." },
      { k: "Bật: Trung bình:", t: "Làm mịn da vừa phải, khuyên dùng." },
      { k: "Bật: Cao:", t: "Làm mịn da mạnh." },
      { t: "Không áp dụng cho file RAW." },
    ],
  },
  autoReview: {
    term: "Tự động xem lại",
    lines: [
      { k: "Tắt:", t: "Chụp xong máy sẵn sàng chụp tiếp ngay, khuyên dùng." },
      { k: "2 giây:", t: "Hiện ảnh vừa chụp 2 giây rồi quay lại ngóm chụp." },
      { k: "5 giây:", t: "Hiện ảnh vừa chụp 5 giây rồi quay lại ngóm chụp." },
      { k: "10 giây:", t: "Hiện ảnh vừa chụp 10 giây rồi quay lại ngóm chụp." },
      { k: "Mặc định:", t: "máy nhận giá trị của file nền, không phải giá trị đang có trên máy. PAL và NTSC có thể khác nhau." },
    ],
  },
  preAF: {
    term: "Pre-AF",
    lines: [
      { t: "Máy tự lấy nét liên tục trước khi bạn nhấn nửa nút chụp." },
      { t: "Khi nhấn nửa nút, nét đã gần đúng nên bắt nét nhanh hơn." },
      { t: "Chỉ có khi gắn ống kính ngàm E." },
    ],
  },
  flashMode: {
    term: "Chế độ flash",
    lines: [
      { k: "Đèn flash cưỡng bức:", t: "Flash nháy mỗi lần chụp." },
      { k: "Đồng bộ chậm:", t: "Flash nháy mỗi lần chụp, tốc độ màn trập chậm lại để nền tối vẫn lên sáng." },
      { k: "Đồng bộ sau:", t: "Flash nháy ngay trước khi kết thúc phơi sáng, vệt chuyển động nằm phía sau chủ thể nên trông tự nhiên." },
      { t: "ZV-E10 không có flash tích hợp, cần flash ngoài. A6400 có flash tích hợp." },
    ],
  },
  expCompSet: {
    term: "Cài đặt bù sáng",
    lines: [
      { k: "Môi trường & flash:", t: "Bù sáng điều chỉnh cả ánh sáng xung quanh lẫn công suất flash." },
      { k: "Chỉ môi trường:", t: "Bù sáng chỉ điều chỉnh ánh sáng xung quanh. Flash chỉnh riêng bằng Bù flash." },
    ],
  },
  awbPriority: {
    term: "Ưu tiên trong AWB",
    lines: [
      { k: "Chuẩn:", t: "Cân bằng trắng tự động thông thường." },
      { k: "Môi trường:", t: "Giữ tông màu của nguồn sáng, ảnh ấm hơn." },
      { k: "Trắng:", t: "Giữ màu trắng trung tính khi nguồn sáng có nhiệt độ màu thấp, như đèn sợi đốt." },
      { t: "Chỉ có tác dụng khi cân bằng trắng là Tự động." },
    ],
  },
  steadyShot: {
    term: "SteadyShot",
    lines: [
      { t: "Chống rung bằng ống kính có chữ OSS. ZV-E10 và A6400 không có chống rung trên thân." },
      { t: "Không chọn được khi ống kính không có OSS." },
      { t: "Sony khuyên tắt khi dùng chân máy." },
    ],
  },
  eFrontCurtain: {
    term: "Màn trập trước điện tử",
    lines: [
      { t: "Màn trập trước được thay bằng mạch điện tử trên cảm biến, rút ngắn độ trễ khi nhấn nút chụp." },
      { t: "Đặt Tắt thì chụp liên tục chậm hơn." },
      { t: "Đặt Tắt khi dùng ống kính hãng khác, ống kính qua ngàm chuyển, hoặc khi vùng bokeh bị cắt ở tốc độ cao với ống kính khẩu lớn." },
    ],
  },
  liveViewDisplay: {
    term: "Hiển thị Live View",
    lines: [
      { k: "Bật hiệu ứng cài đặt:", t: "Màn hình hiện ảnh gần giống kết quả cuối, theo mọi cài đặt đang dùng." },
      { k: "Tắt hiệu ứng cài đặt:", t: "Màn hình bỏ qua bù sáng và cân bằng trắng để dễ xem bố cục, kể cả ở chế độ M." },
      { t: "Khi dùng flash studio, chọn Tắt để màn hình không bị tối." },
    ],
  },
};

// Nhãn tiếng Việt cho cài đặt chỉ có trong codec (bảng tham số ở /admin/decode). Id không có trong map: dùng nhãn gốc của hàng.
export const codecSettingLabels: Record<string, string> = {
  shootMode: glossary.shootMode.term,
  aperture: glossary.aperture.term,
  shutter: glossary.shutter.term,
  iso: glossary.iso.term,
  wbKelvin: "Nhiệt độ màu (K)",
  pictureProfile: "Picture Profile",
  ppGamma: "Gamma (Picture Profile)",
  ppColorMode: "Chế độ màu (Picture Profile)",
  ppBlackLevel: "Mức đen (Picture Profile)",
  ppBlackGammaRange: "Phạm vi Gamma đen (Picture Profile)",
  ppBlackGammaLevel: "Mức Gamma đen (Picture Profile)",
  ppKneeMode: "Chế độ Knee (Picture Profile)",
  ppKneeAutoMax: "Knee Auto Max (Picture Profile)",
  ppKneeAutoSens: "Độ nhạy Knee Auto (Picture Profile)",
  ppKneePoint: "Điểm Knee (Picture Profile)",
  ppKneeSlope: "Độ dốc Knee (Picture Profile)",
  ppSaturation: "Độ bão hoà (Picture Profile)",
  ppColorPhase: "Pha màu (Picture Profile)",
  ppDepthR: "Độ sâu Đỏ (Picture Profile)",
  ppDepthG: "Độ sâu Lục (Picture Profile)",
  ppDepthB: "Độ sâu Xanh (Picture Profile)",
  ppDepthC: "Độ sâu Cyan (Picture Profile)",
  ppDepthM: "Độ sâu Magenta (Picture Profile)",
  ppDepthY: "Độ sâu Vàng (Picture Profile)",
  ppDetailLevel: "Mức Detail (Picture Profile)",
  ppDetailMode: "Chế độ Detail (Picture Profile)",
  ppDetailVh: "Detail ngang/dọc (Picture Profile)",
  ppDetailBw: "Detail B&W (Picture Profile)",
  ppDetailLimit: "Giới hạn Detail (Picture Profile)",
  ppDetailCrisp: "Detail sắc nét (Picture Profile)",
  ppDetailHilight: "Detail sáng (Picture Profile)",
  isoAutoMinSS: "ISO tự động: tốc độ tối thiểu",
  isoAutoMinSSSpeed: "ISO tự động: mức tốc độ",
  meteringSpotSize: "Kích thước vùng đo điểm",
  softSkinLevel: `Mức ${glossary.softSkin.term.toLowerCase()}`,
  isoUpper: "ISO trần (ISO AUTO Max hoặc ISO đặt tay)",
  wbShiftAuto: "Chỉnh màu A-B/G-M (AWB)",
  wbShiftCTemp: "Chỉnh màu A-B/G-M (C.Temp)",
};

// Đọc file .DAT đã lưu trên máy (app/components/DatImport.tsx, lib/datImport.ts). Chỉ đọc; ảnh ZV-E10 mới nạp được vào ô M1–M4.
export const datImport = {
  title: "Đọc file đã lưu trên máy",
  info: {
    term: "Đọc file đã lưu trên máy",
    lines: [
      { t: "Trên máy, lưu bằng mục Memory trong MENU › Cài đặt máy ảnh1 › Chế độ chụp (MR là mục gọi lại). File trên thẻ có tên CAMPR0xP.DAT; chọn file đó ở đây." },
      { k: "ZV-E10 ảnh:", t: "nạp được vào ô M1–M4 đang sửa. Mục không nạp được hiện ở dòng Không nạp được." },
      { k: "ZV-E10 phim:", t: "chỉ đọc để xem." },
      { k: "α6400:", t: "đọc thử nghiệm, chưa tạo được file M1–M4." },
      { k: "A7C II:", t: "hiện các cài đặt đã xác nhận, chưa nạp vào công cụ tạo bộ." },
    ],
  },
  pick: "Chọn file .DAT",
  reading: "Đang đọc…",
  readError: "không đọc được file trên trình duyệt này.",
  useSlot: "Nạp vào ô đang sửa",
  none: "không đọc được",
  skipped: "Không nạp được",
  unsupported: "Phim này không đọc được vì phần kiểm tra cuối file bị sai. Hãy lưu lại trên máy rồi chọn file vừa lưu.",
  movieNote: "Phim (CAMPR05–08) chỉ đọc để xem, không nạp vào M1–M4.",
  a6400Note: "α6400 đang đọc thử nghiệm. Giá trị dưới đây chưa kiểm chứng đủ, và chưa tạo được file M1–M4 cho máy này.",
  a7c2Note: "A7C II: chỉ hiện các cài đặt đã xác nhận. Trang chưa tạo file M1–M4 cho máy này.",
  unconfirmed: "Chưa xác nhận",
  off: "Tắt",
  badge: {
    zve10: "ZV-E10",
    a6400: "α6400",
    a7c2: "A7C II",
    photo: "Ảnh",
    movie: "Phim",
    readOnly: "Chỉ đọc",
    experimental: "Thử nghiệm",
    slot: (n: number, family: string) => `Ô M${n} · ${family}`,
  },
  label: {
    mode: glossary.shootMode.term,
    aperture: glossary.aperture.term,
    shutter: glossary.shutter.term,
    iso: glossary.iso.term,
    wb: "Cân bằng trắng",
    "wb.priority": glossary.awbPriority.term,
    focus: glossary.focus.term,
    focusArea: glossary.focusArea.term,
    metering: glossary.metering.term,
    facePriority: glossary.facePriority.term,
    softSkin: glossary.softSkin.term,
    autoReview: glossary.autoReview.term,
    flashMode: glossary.flashMode.term,
    expCompSet: glossary.expCompSet.term,
    awbPriority: glossary.awbPriority.term,
    preAF: glossary.preAF.term,
    steadyShot: glossary.steadyShot.term,
    eFrontCurtain: glossary.eFrontCurtain.term,
    liveView: glossary.liveViewDisplay.term,
    ppOn: "Picture Profile",
    pp: "Thông số PP1",
    ppBanks: "Bank PP2–PP10",
    wbMode: "Cân bằng trắng",
    kelvin: "Nhiệt độ màu",
    ppGamma: "PP Gamma",
    ppColorMode: "PP chế độ màu",
    ppBlackLevel: "PP mức đen",
    focusMode: glossary.focus.term,
    shootMode: glossary.shootMode.term,
    liveViewDisplay: glossary.liveViewDisplay.term,
    pictureProfile: "Picture Profile",
    dro: "DRO",
    meteringSpotSize: "Cỡ vòng đo điểm",
    isoAutoMinSS: "ISO AUTO tốc độ tối thiểu",
    isoAutoMinSSSpeed: "ISO AUTO tốc độ cụ thể",
    softSkinLevel: "Mức làm mịn da",
  },
};

// Trang đồ thị /do-thi/[app] (mở từ menu người dùng): tên app, nút về danh sách, tên đồ thị cho trình đọc màn hình
export const appHome = {
  views: { graph: "Đồ thị", list: "Danh sách" },
  colors: { title: "Color Bank", graph: "Đồ thị Color Bank: công thức màu, Gamma và Chế độ màu" },
  wiki: { title: "Product Wiki", graph: "Đồ thị Product Wiki: máy ảnh, ống kính, phụ kiện" },
  blog: { title: "Blog", graph: "Đồ thị Blog: bài viết, kiến thức và sản phẩm" },
};

export const constellation = {
  zoomIn: "Phóng to",
  zoomOut: "Thu nhỏ",
  legend: "Làm nổi nút của một ứng dụng",
  viewModes: ["Toàn bộ đồ thị", "Phóng to", "Một ứng dụng"],
  viewMode: (name: string) => `Chế độ xem: ${name}. Bấm để đổi`,
  openSearch: "Tìm nút hoặc trang",
  focusHint: "Chạm lần nữa để mở",
  focusHintMouse: "Bấm lần nữa để mở",
  firstInteractionHint: "Chạm một nút để chọn, chạm lần nữa để mở",
  firstInteractionHintMouse: "Bấm một nút để chọn, bấm lần nữa để mở",
  instructions: "Kéo để xoay, kéo một nút để dời nó, lăn chuột hoặc chụm hai ngón để phóng to. Bàn phím: mũi tên đi qua các nút kề, Enter chọn rồi mở, Escape về toàn cảnh.",
  announce: (label: string, links: number, canOpen: boolean) => `${label}, ${links} liên kết.${canOpen ? " Nhấn Enter lần nữa để mở." : ""}`,
  cursor: (label: string) => `${label}. Nhấn Enter để chọn.`,
};

export const colorBank = {
  list: {
    title: "Color Bank",
    lead: (n: number) => `${n} công thức Picture Profile kèm cân bằng trắng, chỉnh trên ZV-E10. Máy Sony khác nhập tay theo giá trị của từng công thức.`,
  },
  // Bộ lọc tình huống ở đầu danh sách. Nhãn của từng công thức nằm ở lib/recipeScenes.ts
  filter: {
    label: "Lọc theo tình huống",
    groups: [
      {
        id: "subject", label: "Chụp gì", match: "any",
        chips: [
          ["portrait", "Chân dung"], ["street", "Đường phố"], ["landscape", "Phong cảnh, biển"], ["daily", "Đời thường, du lịch"],
          ["food", "Món ăn, chợ"], ["indoor", "Quán cà phê, trong nhà"], ["fashion", "Thời trang, sản phẩm"], ["festive", "Lễ, Tết"], ["live", "Livestream"],
        ],
      },
      {
        id: "light", label: "Ánh sáng", match: "any",
        chips: [
          ["day", "Ban ngày"], ["golden", "Giờ vàng, hoàng hôn"], ["harsh", "Nắng gắt"], ["backlit", "Ngược sáng"], ["overcast", "Âm u, mưa, bóng râm"],
          ["window", "Cửa sổ, studio"], ["lamp", "Đèn vàng, đèn hỗn hợp"], ["night", "Chạng vạng, ban đêm"],
        ],
      },
    ] as { id: string; label: string; match: "any" | "all"; chips: [string, string][] }[],
    hint: "Nhãn lấy từ phần mô tả của từng công thức. Công thức không nêu tình huống thì không có nhãn, chỉ hiện khi chưa lọc.",
    count: (n: number) => `${n} công thức`,
    clear: "Bỏ lọc",
    empty: "Không có công thức nào khớp. Bỏ bớt một lựa chọn.",
  },
  recipe: {
    backLink: "Quay lại",
    whiteBalance: "Cân bằng trắng",
    awb: "Tự động",
    colorTemp: "Nhiệt độ màu",
    kelvin: (k: number) => `${k}K`,
    shift: (type: "A" | "B" | "G" | "M", value: number) => `${type}${Math.abs(value)}`,
    pictureProfile: "Picture Profile (PP1)",
  },
  // Phần "Nhập vào máy" ở trang công thức: đường menu theo hệ menu của máy đang chọn
  enter: {
    title: "Nhập vào máy",
    tip: {
      term: "Nhập vào máy",
      lines: [
        { t: "Công thức được chỉnh trên ZV-E10. Máy khác nhập được các mục cùng tên, màu có thể khác một chút." },
        { t: "Đổi máy ở đây là đổi máy của bạn trên cả trang." },
      ],
    },
    camera: "Máy của bạn",
    paths: {
      legacy: { wb: "MENU › Cài đặt máy ảnh1 › Cân bằng trắng", pp: "MENU › Cài đặt máy ảnh1 › Picture Profile" },
      new: { wb: "MENU › Phơi sáng/màu › Cân bằng trắng › Cân bằng trắng", pp: "MENU › Phơi sáng/màu › Màu/tông màu › Picture Profile" },
    },
    wb: (path: string, item: string) => `Mở ${path}, chọn ${item}, rồi chỉnh theo bảng Cân bằng trắng.`,
    wbItem: { awb: "Auto", ctemp: "C.Temp./Filter" },
    pp: (path: string) => `Mở ${path}, chọn PP1 rồi bấm cạnh phải bánh xe điều khiển.`,
    values: "Chỉnh lần lượt từng mục theo bảng Picture Profile.",
    // Help Guide của ZV-E10 và A6400 không có S-Cinetone trong Gamma và Chế độ màu
    noCinetone: (name: string) => `${name} không có S-Cinetone trong Gamma và Chế độ màu, nên không nhập đủ được công thức này. Chọn một công thức dùng Cine1 hoặc Cine2.`,
    learn: [
      { href: "/blog/kien-thuc/picture-profile", title: "Từng mục trong Picture Profile làm gì" },
      { href: "/blog/kien-thuc/can-bang-trang-va-nhiet-do-mau", title: "Cân bằng trắng và nhiệt độ màu" },
    ],
  },
  graph: {
    title: "Đồ thị công thức",
    lead: "Mỗi công thức nối với Gamma, Chế độ màu và bài kiến thức về cân bằng trắng. Chọn một nút để xem các liên kết.",
    backLink: "Quay lại",
    kind: { recipe: "Công thức", gamma: "Gamma", mode: "Chế độ màu", note: "Kiến thức", article: "Bài viết", product: "Sản phẩm" },
    pick: "Chọn một nút trong đồ thị để xem nó nối với những gì.",
    open: "Xem công thức",
    usedBy: (n: number) => `${n} công thức dùng giá trị này.`,
    neighbors: "Liên kết",
  },
  // Bản mod PP: chỉnh một công thức, lưu riêng trên máy
  mod: {
    create: "Tạo bản mod",
    editNew: "Bản mod mới",
    editOld: "Sửa bản mod",
    nameLabel: "Tên bản mod",
    nameRequired: "Đặt tên cho bản mod trước khi lưu.",
    noChange: "Chưa đổi giá trị nào so với công thức gốc.",
    invalid: "Có giá trị không hợp lệ. Sửa lại rồi lưu.",
    mine: "Bản mod của tôi",
    edit: "Sửa",
    remove: "Xóa",
    removeAsk: "Xóa bản mod này?",
    removeConfirm: "Xóa",
    keep: "Giữ lại",
    baseValue: (v: string | number) => `gốc ${v}`,
    limit: {
      term: "Giới hạn bản mod",
      lines: [{ t: "Tối đa 20 bản mod. Xóa bớt một bản để tạo bản mới." }],
    },
  },
  ppForm: { save: "Lưu", cancel: "Hủy" },
};

// Danh sách / Lưới: kiểu hiển thị của Product Wiki, núm trong menu cài đặt; mặc định là lưới. Blog luôn 2 cột.
export const indexView = {
  label: "Kiểu hiển thị",
  list: "Danh sách",
  grid: "Lưới",
};

// Blog: chữ của trang /blog và /blog/[id]
export const blog = {
  // Page index /blog
  list: {
    title: "Blog",
    lead: "Giáo trình chụp ảnh cho máy Sony Alpha: đi từ ngày đầu cầm máy tới phơi sáng, lấy nét, bố cục, màu sắc và quay phim.",
  },
  // Topic labels (6 chủ đề)
  topics: {
    af: "Lấy nét",
    exposure: "Phơi sáng",
    composition: "Bố cục",
    gear: "Thiết bị",
    color: "Màu sắc",
    video: "Quay phim",
  },
  // Ba cấp độ của bài viết
  levels: {
    newbie: "Căn bản",
    mid: "Nâng cao",
    pro: "Chuyên nghiệp",
  },
  // Ba mục của blog
  categories: {
    "ky-thuat": "Kỹ thuật chụp",
    "ky-nang": "Kỹ năng",
  },
  // Detail page /blog/[id]
  detail: {
    back: "Blog",
    relatedKnowledge: "Kiến thức liên quan",
    relatedArticles: "Bài liên quan",
    toc: "Trong bài",
    sources: "Nguồn",
    updatedLabel: "Cập nhật",
    menuOld: "ZV-E10, A6400",
    menuNew: "Máy menu mới",
    tldrLabel: "Tóm tắt",
    checkLabel: "Kiểm:",
    variants: "Bản menu",
    checklistTip: {
      term: "Danh sách kiểm",
      lines: [{ t: "Tick từng việc khi làm xong. Dấu tick chỉ lưu trên trình duyệt này." }],
    },
  },
  // Giáo trình: /blog là 9 chặng (data/learning-paths.json), trang chặng /blog/lo-trinh/[slug], thẻ "Giáo trình" cuối mỗi bài
  course: {
    label: "Giáo trình",
    chapter: (n: number, title: string) => `Chặng ${n}: ${title}`,
    lesson: (n: number) => `Bài ${n}`,
    lessonOf: (n: number, total: number) => `Bài ${n}/${total} của chặng`,
    extra: "Đọc thêm trong chặng",
    note: "Kiến thức",
    progress: (done: number, total: number) => `Đã học ${done}/${total} bài`,
    chapterProgress: (done: number, total: number) => `${done}/${total}`,
    start: (title: string) => `Bắt đầu: ${title}`,
    resume: (title: string) => `Học tiếp: ${title}`,
    finished: "Bạn đã học hết các bài chính. Phần Đọc thêm của mỗi chặng vẫn chờ bạn.",
    goals: "Học xong bạn làm được",
    lessons: "Bài học",
    more: "Đọc thêm",
    terms: "Thuật ngữ",
    needs: "Cần biết trước",
    prev: "Chặng trước",
    next: "Chặng tiếp",
    nextLesson: "Bài tiếp",
    learned: "Đã học",
    markShort: "Đánh dấu đã học",
    mark: (title: string) => `Đánh dấu đã học: ${title}`,
    takeQuiz: "Đạt quiz để tính là đã học",
    confirm: "Làm quiz để xác nhận đã học",
    toggle: (title: string) => `Mở hoặc đóng chặng ${title}`,
    tip: {
      term: "Giáo trình",
      lines: [
        { t: "Blog là một giáo trình 9 chặng, đi từ dễ tới khó. Mỗi chặng có các bài học chính theo thứ tự, rồi phần Đọc thêm và Thuật ngữ." },
        { t: "Bài chính được tính là đã học khi bạn trả lời đúng hết quiz cuối bài. Đọc thêm và Thuật ngữ thì bạn tự đánh dấu. Tiến độ chỉ lưu trên trình duyệt này." },
      ],
    },
  },
  // Tra tên menu Anh–Việt: /blog/ten-menu (lib/menuNames.ts). Từng mục ở data/menu-names.json
  menuNames: {
    title: "Tra tên menu Anh–Việt",
    description: (n: number) => `${n} tên menu chụp ảnh và quay phim trên máy ảnh Sony ZV-E10, A6400, A6700, A7C II và A7 V: tên tiếng Anh, tên tiếng Việt, một câu giải thích và bài hướng dẫn liên quan.`,
    missing: (models: string) => `Không có trên ${models}`,
    groups: "Nhóm menu",
    tip: {
      term: "Tra tên menu Anh–Việt",
      lines: [
        { t: "Tên tiếng Anh theo Help Guide của Sony cho ZV-E10, A6400, A6700, A7C II và A7 V. Mục không ghi tên máy thì cả năm máy đều có." },
        { t: "Sony không có Help Guide tiếng Việt cho các máy này. Tên tiếng Việt theo bộ thuật ngữ của trang, nên vài mục trên máy bạn có thể viết hơi khác." },
        { t: "Gõ tên tiếng Anh vào ô tìm kiếm cũng dẫn tới đúng mục ở đây." },
      ],
    },
  },
  // Mang tiến độ sang máy khác: /blog/tien-do (ProgressTransfer, lib/progress.ts)
  transfer: {
    title: "Mang tiến độ sang máy khác",
    description: "Tạo link chứa tiến độ học Blog trên máy này, mở link đó trên điện thoại hoặc máy tính khác để học tiếp.",
    tip: {
      term: "Mang tiến độ sang máy khác",
      lines: [
        { t: "Chép link ở máy đang học rồi mở link đó ở máy kia. Máy kia gộp thêm bài đã học, câu cần ôn và dấu tick, không xóa gì đang có." },
        { t: "Tiến độ nằm ngay trong link, trang không lưu bản nào. Hai máy không tự đồng bộ: học thêm thì chép link mới." },
      ],
    },
    here: "Tiến độ trên máy này",
    incoming: "Tiến độ trong link",
    learned: "bài đã học",
    review: "câu đang ôn",
    checks: "dấu tick",
    copy: "Chép link tiến độ",
    copied: "Đã chép. Mở link này trên máy kia.",
    failed: "Trình duyệt không cho chép. Hãy thử lại trên Chrome, Edge hoặc Safari.",
    merge: "Gộp vào máy này",
    merged: "Đã gộp. Bài học tiếp theo ở đầu trang Blog.",
    bad: "Link này không có tiến độ đọc được. Hãy chép lại link ở máy kia, nhớ lấy đủ cả phần cuối.",
  },
  // Trên máy của bạn: cách làm theo máy, công thức màu (OnYourCamera). Nội dung từng bài ở data/apply.json
  onCamera: {
    title: "Trên máy của bạn",
    tip: {
      term: "Trên máy của bạn",
      lines: [
        { t: "Chọn máy bạn đang dùng để xem đúng nút và đúng đường dẫn menu. Lựa chọn này dùng chung cho cả trang web." },
        { k: "Công thức màu:", t: "chỉnh trên ZV-E10. Máy khác nhập tay được các mục có cùng tên trong Picture Profile, màu có thể khác." },
      ],
    },
    recipe: "Color Bank",
  },
  // Thử ngay: mô phỏng ảnh trong bài (PhotoSim, lib/sim.ts)
  sim: {
    title: "Thử ngay",
    task: "Nhiệm vụ:",
    done: "Đã làm được:",
    failed: "Không tải được tranh mô phỏng. Hãy tải lại trang.",
    seconds: (v: string) => `${v} giây`,
    metres: (v: number) => `${v.toLocaleString("vi-VN")}m`,
    labels: {
      f: "Khẩu độ",
      speed: "Tốc độ",
      iso: "ISO",
      focal: "Tiêu cự",
      near: "Máy cách người",
      back: "Nền cách người",
      subject: "Chủ thể",
      hold: "Giữ máy",
      light: "Nguồn sáng",
      kelvin: "Nhiệt độ màu trên máy",
    },
    exposure: {
      tip: { term: "Thử tam giác phơi sáng", lines: [{ t: "Ảnh là tranh mô phỏng: mỗi nấc là một stop. Khẩu độ đổi độ mờ của nền, tốc độ đổi vệt nhòe của người chạy, ISO đổi nhiễu." }] },
      task: "Chụp người chạy nét, nền mờ ở f/4 trở xuống, ảnh đúng sáng.",
      right: "Đúng sáng",
      under: (n: number) => `Thiếu ${n} stop`,
      over: (n: number) => `Thừa ${n} stop`,
      frozen: "người nét",
      moving: "người nhòe",
      noisy: "nhiều nhiễu",
      alt: (r: string) => `Tranh mô phỏng người chạy trước núi. ${r}`,
    },
    blur: {
      tip: { term: "Thử xóa phông", lines: [{ t: "Độ mờ tính theo công thức vòng nhòe trên cảm biến APS-C, máy lấy nét vào người. Nền trong tranh phóng to ít hơn thực tế để bạn dễ so độ mờ." }] },
      task: "Giữ khẩu từ f/5.6 trở lên như ống kit, làm nền mờ rõ bằng ba núm còn lại.",
      levels: ["Nền còn rõ", "Nền hơi mờ", "Nền mờ rõ"],
      alt: (r: string) => `Tranh mô phỏng một người đứng trước núi. ${r}`,
    },
    shutter: {
      tip: { term: "Thử tốc độ màn trập", lines: [{ t: "Ống 50mm trên máy APS-C, tương đương 75mm. Độ sáng giữ nguyên để chỉ so độ nhòe. Rung tay kéo vệt cả khung, còn chủ thể chạy thì chỉ người bị nhòe." }] },
      task: "Cầm tay chụp người đang chạy mà cả người và nền đều nét.",
      stand: "Đứng yên",
      run: "Đang chạy",
      hand: "Cầm tay",
      tripod: "Chân máy",
      sharp: "Cả khung nét",
      shake: "Rung tay: cả khung nhòe",
      motion: "Chủ thể nhanh hơn màn trập: chỉ người nhòe",
      both: "Rung tay và chủ thể cùng nhòe",
      alt: (r: string) => `Tranh mô phỏng một người trước núi. ${r}`,
    },
    white: {
      tip: { term: "Thử cân bằng trắng", lines: [{ t: "Nhìn chiếc áo trắng. Số K trên máy bằng nhiệt độ màu của nguồn sáng thì áo ra trắng. Đặt cao hơn thì ảnh ấm lên, đặt thấp hơn thì ảnh lạnh đi." }] },
      task: "Dưới đèn vàng, chỉnh số K cho áo ra trắng.",
      lights: { bulb: "Đèn vàng", sun: "Nắng", shade: "Bóng râm" },
      neutral: "Trung tính: áo ra trắng",
      warm: "Ảnh ngả vàng",
      cool: "Ảnh ngả xanh",
      alt: (r: string) => `Tranh mô phỏng một người mặc áo trắng. ${r}`,
    },
  },
  // Thực hành: chọn ảnh mình chụp để chấm ngay trên máy (PhotoCheck). Đề bài và tiêu chí ở data/practice.json
  practice: {
    title: "Thực hành",
    tip: {
      term: "Thực hành",
      lines: [
        { t: "Chọn file JPEG gốc hoặc ARW từ máy ảnh. Trang đọc thông số trong file và đo vùng sáng, vùng tối, rồi so với bài học." },
        { t: "Ảnh chỉ được đọc trên máy này, không gửi đi và không lưu lại. Phần này không bắt buộc." },
      ],
    },
    pick: "Chọn ảnh",
    again: "Chọn ảnh khác",
    reading: "Đang đọc",
    photoAlt: "Ảnh bạn vừa chọn",
    noExif: "File này không còn thông số chụp. Ảnh gửi qua ứng dụng nhắn tin hoặc tải từ mạng xã hội thường bị xóa thông số, hãy chọn file gốc từ thẻ nhớ.",
    passed: "Đạt mọi tiêu chí",
    failed: (n: number) => `Còn ${n} tiêu chí chưa đạt`,
    partly: (n: number) => `Các tiêu chí đo được đều đạt, ${n} tiêu chí không đo được`,
    states: { ok: "Đạt", no: "Chưa đạt", unknown: "File này không cho biết thông số đó." },
    program: { 1: "M", 2: "P", 3: "A", 4: "S", 5: "Tự động", 6: "Tự động", 7: "Chân dung", 8: "Phong cảnh" } as Record<number, string>,
    metering: { 1: "Trung bình", 2: "Trung tâm", 3: "Điểm", 5: "Đa điểm" } as Record<number, string>,
  },
  // Quiz cuối bài, bài kiểm cuối chặng và trang ôn tập /blog/on-tap. Câu hỏi ở data/quizzes.json
  quiz: {
    title: "Kiểm tra bài học",
    tip: {
      term: "Kiểm tra bài học",
      lines: [
        { t: "Trả lời đúng hết thì bài được tính là đã học. Câu sai thì đọc lại phần được dẫn tới rồi sửa." },
        { t: "Câu từng trả lời sai sẽ hiện lại ở phần ôn tập sau 1, 3 và 7 ngày." },
      ],
    },
    grade: "Chấm bài",
    right: "Đúng.",
    wrong: "Chưa đúng.",
    reread: "Đọc lại phần này",
    score: (n: number, total: number) => `Đúng ${n}/${total} câu. Sửa các câu chưa đúng rồi chấm lại.`,
    passed: "Bạn đã đạt bài này",
    redo: "Làm lại",
    retry: "Thử lại",
    at: (n: number, total: number) => `Câu ${n}/${total}`,
    answer: "Trả lời",
    next: "Câu tiếp",
    finish: "Xem kết quả",
    source: (title: string) => `Đọc lại: ${title}`,
    loading: "Đang tải câu hỏi",
    loadFailed: "Chưa tải được câu hỏi. Kiểm tra mạng rồi thử lại.",
    testTitle: "Bài kiểm cuối chặng",
    testTip: {
      term: "Bài kiểm cuối chặng",
      lines: [
        { t: "Tối đa 10 câu lấy từ các bài học của chặng, trả lời đúng từ 8 trên 10 câu là đạt." },
        { t: "Không đạt vẫn học tiếp được. Câu sai sẽ hiện lại ở phần ôn tập." },
      ],
    },
    testReady: "Làm sau khi học xong các bài ở trên.",
    testDone: "Bạn đã đạt bài kiểm của chặng này.",
    testStart: "Làm bài kiểm",
    testPassed: (n: number, total: number) => `Đạt, đúng ${n}/${total} câu.`,
    testFailed: (n: number, total: number) => `Chưa đạt, đúng ${n}/${total} câu. Đọc lại các bài có câu sai rồi làm lại.`,
    due: (n: number) => `Ôn tập ${n} câu`,
    reviewTitle: "Ôn tập",
    reviewLead: "Các câu bạn từng trả lời sai trong giáo trình, lặp lại sau 1, 3 và 7 ngày.",
    reviewNone: "Hôm nay không có câu nào cần ôn.",
    reviewNext: (days: number) => `Lần ôn tới sau ${days} ngày.`,
    reviewDone: (n: number, total: number) => `Đã ôn xong, đúng ${n}/${total} câu.`,
    toCourse: "Về giáo trình",
  },
};

// Wiki: chữ của trang /wiki (sản phẩm và kiến thức)
export type SummaryFacts = {
  name: string; code: string; mount?: string; processor?: string; sensor?: string; megapixels?: string; video4k?: string; stabilization?: string; weight?: string;
  format?: string; focal?: string; apertureMax?: string; series?: string; oss: boolean; role?: string;
};

export const wiki = {
  // Page index /wiki
  list: {
    title: "Product Wiki",
    lead: "Thông số máy ảnh Sony Alpha, ống kính và phụ kiện.",
  },
  // Knowledge group headings
  knowledge: {
    title: "Kiến thức",
    lead: "Thuật ngữ trong menu máy ảnh và giải thích thông số của máy ảnh, ống kính.",
    groups: [
      { id: "menu-terms", label: "Thuật ngữ menu" },
      { id: "concepts", label: "Khái niệm" },
      { id: "specs", label: "Thông số sản phẩm" },
    ],
  },
  // Spec rows on /wiki/san-pham/[slug]: label, and the Knowledge note the label links to
  specRows: {
    code: { label: "Mã sản phẩm" },
    processor: { label: "Bộ xử lý", note: "Bộ xử lý hình ảnh" },
    sensor: { label: "Cảm biến", note: "Cảm biến hình ảnh" },
    megapixels: { label: "Độ phân giải ảnh", note: "Độ phân giải ảnh tĩnh" },
    video4k: { label: "Video 4K", note: "Độ phân giải và tốc độ khung hình video" },
    video1080: { label: "Video Full HD", note: "Độ phân giải và tốc độ khung hình video" },
    battery: { label: "Pin", note: "Pin máy ảnh Sony" },
    batteryLife: { label: "Thời lượng pin", note: "Pin máy ảnh Sony" },
    stabilization: { label: "Chống rung" },
    weight: { label: "Trọng lượng" },
    dimensions: { label: "Kích thước" },
    format: { label: "Khổ cảm biến", note: "Cảm biến hình ảnh" },
    focal: { label: "Tiêu cự", note: "Tiêu cự" },
    type: { label: "Loại", note: "Ống kính zoom và ống kính fix" },
    apertureMax: { label: "Khẩu độ lớn nhất", note: "Khẩu độ" },
    apertureMin: { label: "Khẩu độ nhỏ nhất", note: "Khẩu độ" },
    oss: { label: "Chống rung OSS", note: "OSS" },
    powerZoom: { label: "Power Zoom", note: "Power Zoom" },
    series: { label: "Dòng", note: "Dòng ống kính G và G Master" },
    filter: { label: "Filter", note: "Kích thước filter" },
    rearFilter: { label: "Filter sau", note: "Kích thước filter" },
    mount: { label: "Ngàm" },
    micType: { label: "Loại micro" },
    micPattern: { label: "Hướng thu" },
    hpType: { label: "Kiểu tai nghe" },
    driverMm: { label: "Đường kính driver" },
    impedance: { label: "Trở kháng" },
    sensitivity: { label: "Độ nhạy" },
    guideNumber: { label: "Số chỉ đạo (GN)" },
    screenInch: { label: "Kích thước màn hình" },
    capacity: { label: "Dung lượng pin", note: "Pin máy ảnh Sony" },
    voltage: { label: "Điện áp pin", note: "Pin máy ảnh Sony" },
    chargeTime: { label: "Thời gian sạc" },
    inputVoltage: { label: "Điện áp đầu vào" },
    slots: { label: "Số khe thẻ" },
    interface: { label: "Giao diện" },
    compatibleBodies: { label: "Máy tương thích" },
    capacities: { label: "Dung lượng" },
    cardType: { label: "Loại thẻ" },
    uhsBus: { label: "Chuẩn UHS" },
    uhsSpeedClass: { label: "UHS Speed Class" },
    speedClass: { label: "Speed Class" },
    readSpeed: { label: "Tốc độ đọc" },
    writeSpeed: { label: "Tốc độ ghi" },
  } as Record<string, { label: string; note?: string }>,
  specWords: {
    yes: "Có",
    no: "Không",
    none: "Không có",
    zoom: "Zoom",
    prime: "Fix",
    formats: { "full-frame": "Full-frame", "aps-c": "APS-C", "super-35": "Super 35" } as Record<string, string>,
    mounts: { "e-mount": "Ngàm E" } as Record<string, string>,
    micTypes: { "2-way": "2 chiều (2-way)", "electret-condenser": "Condenser electret", condenser: "Condenser", dynamic: "Động (dynamic)" } as Record<string, string>,
    micPatterns: { switchable: "Chuyển được nhiều hướng", omni: "Đa hướng (omni)", uni: "Một hướng (uni)", super: "Siêu định hướng", bi: "Hai hướng (bi)" } as Record<string, string>,
    hpTypes: { "closed-dynamic": "Động, kín", "open-back-dynamic": "Động, hở sau", open: "Hở", closed: "Kín" } as Record<string, string>,
    lensFormats: { "full-frame": "Full-frame (FE)", "aps-c": "APS-C (E)" } as Record<string, string>,
    series: { GM: "G Master", G: "G", ZEISS: "ZEISS", standard: "Tiêu chuẩn" } as Record<string, string>,
    // value, and the Knowledge note the "Chống rung" label links to
    stabilization: {
      ibis: ["Trong thân máy (IBIS)", "Chống rung IBIS"],
      electronic: ["Điện tử", "Chống rung điện tử"],
      optical: ["Quang học trong ống kính", "OSS"],
      none: ["Không có, dùng OSS của ống kính", "OSS"],
    } as Record<string, [string, string]>,
    ossModes: (n: number) => `Có, ${n} chế độ`,
    batteryLife: (shots: string | null, minutes: string | null) =>
      shots || minutes ? [shots && `Khoảng ${shots} ảnh`, minutes && `${minutes} phút quay`].filter(Boolean).join(" · ") + " (CIPA)" : null,
    weight: (body: string | null, total: string | null) =>
      [body && `${body} g thân máy`, total && `${total} g kèm pin và thẻ`].filter(Boolean).join(" · ") || null,
    noFilterThread: "Không có ren filter",
    dropIn: (mm: string) => `${mm} mm (drop-in)`,
  },

  // Level labels
  levels: {
    "cơ bản": "Căn bản",
    "nâng cao": "Nâng cao",
  },
  // Product page sections
  product: {
    title: "Sản phẩm",
    lead: "Thông số máy ảnh, ống kính và phụ kiện Sony theo trang Sony Nhật Bản. Mở một sản phẩm rồi bấm So sánh để đặt tối đa 4 sản phẩm cùng loại cạnh nhau.",
    intro: (cameras: number, lenses: number, accessories: number) => `${cameras} máy ảnh · ${lenses} ống kính · ${accessories} phụ kiện`,
    specs: "Thông số",
    source: "Thông số theo trang Sony Nhật Bản",
    mentions: "Nhắc đến trong Kiến thức",
    review: "Bài đánh giá",
    // Bài giới thiệu ngắn ở trang sản phẩm (data/product-intros.json, app/components/ProductIntro.tsx)
    about: {
      title: "Giới thiệu",
      audience: "Hợp với ai",
      best: "Điểm mạnh nhất",
      points: "Điểm nổi bật",
      uses: "Quay chụp thế nào",
      // Phụ kiện: dây đeo, bộ sạc, thẻ nhớ không "quay chụp"
      usesAccessory: "Dùng thế nào",
    },
    cameras: {
      fullframe: "Máy ảnh full-frame",
      apsc: "Máy ảnh APS-C",
      compact: "Máy ảnh compact",
      cinema: "Cinema Line",
    },
    // Đoạn mở đầu trang sản phẩm, ghép từ các dòng thông số (lib/productSpecs.ts productSummary)
    summary: {
      camera: (s: SummaryFacts) =>
        `${s.name}${s.code ? ` (${s.code})` : ""} là máy ảnh Sony cảm biến ${s.sensor}, ${s.megapixels}${s.processor ? `, bộ xử lý ${s.processor}` : ""}.` +
        `${s.video4k && s.video4k !== "Không có" ? ` Máy quay video 4K ${s.video4k}.` : ""}` +
        `${s.stabilization ? ` Chống rung: ${s.stabilization[0].toLowerCase()}${s.stabilization.slice(1)}.` : ""}${s.weight ? ` Thân máy nặng ${s.weight}.` : ""}`,
      lens: (s: SummaryFacts) =>
        `${s.name}${s.code ? ` (${s.code})` : ""} là ống kính Sony ${s.series === "Tiêu chuẩn" ? "dòng tiêu chuẩn" : `dòng ${s.series}`} cho máy ${s.format}, tiêu cự ${s.focal}, khẩu độ lớn nhất ${s.apertureMax}.` +
        `${s.oss ? " Ống có chống rung quang học OSS." : ""}${s.weight ? ` Ống nặng ${s.weight}.` : ""}`,
      cinema: (s: SummaryFacts) =>
        `${s.name}${s.code ? ` (${s.code})` : ""} là máy quay Cinema Line của Sony${s.sensor ? `, cảm biến ${s.sensor}` : ""}${s.megapixels ? `, ${s.megapixels}` : ""}${s.mount ? `, ${s.mount}` : ""}.` +
        `${s.weight ? ` Thân máy nặng ${s.weight}.` : ""}`,
      accessory: (s: SummaryFacts) => `${s.name}${s.code ? ` (${s.code})` : ""} là ${s.role ?? "phụ kiện Sony"}${s.weight ? `, nặng ${s.weight}` : ""}.`,
    },
    // Bộ lọc ống kính (lib/lensTags.ts). match "any": khớp một chip bất kỳ trong nhóm; "all": khớp mọi chip đã chọn.
    lensFilter: {
      label: "Lọc ống kính",
      groups: [
        { id: "format", label: "Khổ cảm biến", match: "any", chips: [["ff", "Full-frame (FE)"], ["apsc", "APS-C (E)"]] },
        { id: "type", label: "Loại ống", match: "any", chips: [["zoom", "Zoom"], ["prime", "Một tiêu cự"]] },
        { id: "series", label: "Dòng", match: "any", chips: [["standard", "Tiêu chuẩn"], ["G", "G"], ["GM", "G Master"], ["ZEISS", "ZEISS"]] },
        {
          id: "focal", label: "Nhu cầu theo tiêu cự", match: "any",
          chips: [
            ["wide", "Phong cảnh, hành động"], ["street", "Đường phố, phóng sự"], ["daily", "Đời thường"],
            ["portrait-half", "Chân dung nửa người"], ["portrait-close", "Chân dung cận mặt"], ["tele", "Thể thao, động vật hoang dã"],
          ],
        },
        {
          id: "use", label: "Nhu cầu khác", match: "all",
          chips: [
            ["low-light", "Thiếu sáng, xóa phông"], ["astro", "Chụp sao"], ["macro", "Macro"], ["vlog", "Vlog cầm tay"],
            ["travel", "Du lịch một ống"], ["light", "Gọn nhẹ"], ["video", "Quay video (Power Zoom)"], ["oss", "Chống rung OSS"],
          ],
        },
      ] as { id: string; label: string; match: "any" | "all"; chips: [string, string][] }[],
      focalHint: "Tính theo tiêu cự quy đổi full-frame (ống APS-C nhân 1,5): dưới 24mm phong cảnh và hành động, 24–35mm đường phố, 35–50mm đời thường, 50–85mm chân dung nửa người, 85–135mm chân dung cận mặt, từ 135mm thể thao và động vật hoang dã.",
      useHint: "Thiếu sáng: khẩu F2 trở xuống. Chụp sao: góc dưới 24mm, khẩu F2.8 trở xuống. Vlog: góc từ 24mm trở xuống, nặng tối đa 400 g. Du lịch: zoom từ 4 lần. Gọn nhẹ: tối đa 300 g.",
      count: (n: number) => `${n} ống kính`,
      clear: "Bỏ lọc",
      empty: "Không có ống kính nào khớp. Bỏ bớt một lựa chọn.",
    },
    // Lens tab: one section per series (in this order), then per sensor format
    lenses: {
      series: [
        { id: "standard", label: "Ống kính tiêu chuẩn" },
        { id: "G", label: "Ống kính G" },
        { id: "GM", label: "Ống kính G Master" },
        { id: "ZEISS", label: "Ống kính ZEISS" },
      ],
      formats: [
        { id: "full-frame", label: "full-frame (FE)" },
        { id: "aps-c", label: "APS-C (E)" },
      ],
    },
    // Nhóm phụ kiện theo thứ tự hiển thị. role: cụm sau "là" trong đoạn mở đầu trang sản phẩm
    accessoryGroups: {
      mic: { title: "Micro", role: "micro Sony" },
      headphone: { title: "Tai nghe", role: "tai nghe Sony" },
      flash: { title: "Đèn flash", role: "đèn flash Sony" },
      monitor: { title: "Màn hình ngoài", role: "màn hình ngoài Sony" },
      battery: { title: "Pin", role: "pin Sony" },
      charger: { title: "Bộ sạc pin", role: "bộ sạc Sony" },
      "dc-coupler": { title: "Bộ nối nguồn DC", role: "bộ nối nguồn DC Sony" },
      "card-reader": { title: "Đầu đọc thẻ", role: "đầu đọc thẻ Sony" },
      "memory-card": { title: "Thẻ nhớ", role: "thẻ nhớ Sony" },
      storage: { title: "SSD di động", role: "SSD di động Sony" },
      remote: { title: "Điều khiển từ xa", role: "điều khiển từ xa Sony" },
      grip: { title: "Tay cầm", role: "tay cầm Sony" },
      viewfinder: { title: "Kính ngắm", role: "kính ngắm Sony" },
      adapter: { title: "Bộ chuyển ngàm", role: "bộ chuyển ngàm Sony" },
      "shoe-adapter": { title: "Bộ chuyển đế đèn", role: "bộ chuyển đế gắn phụ kiện (đèn, micro) Sony" },
      case: { title: "Túi và hộp đựng", role: "túi, hộp đựng Sony" },
      tripod: { title: "Chân máy", role: "chân máy Sony" },
      xlr: { title: "Bộ chuyển XLR", role: "bộ chuyển XLR Sony" },
      wireless: { title: "Thiết bị không dây", role: "phụ kiện không dây Sony" },
      "lens-converter": { title: "Bộ chuyển đổi ống kính", role: "phụ kiện ống kính Sony" },
      other: { title: "Phụ kiện khác", role: "phụ kiện Sony" },
    } as Record<string, { title: string; role: string }>,
    tabs: { camera: "Máy ảnh", lens: "Ống kính", accessory: "Phụ kiện" },
    photo: (name: string, code: string) => `${name} (${code}), ảnh của Sony Nhật Bản`,
    // Chọn và so sánh tối đa 4 sản phẩm cùng loại
    // Nút ở trang một thân máy: thêm vào túi đồ và chọn luôn làm "Máy của bạn"
    own: {
      add: "Tôi có máy này",
      added: "Đã có trong túi đồ",
      title: (name: string) => `Bắt đầu với ${name}`,
      tip: { term: "Máy của bạn", lines: [{ t: "Máy đã được thêm vào túi đồ trên trình duyệt này. Phần Trên máy của bạn trong các bài học mở sẵn theo máy này." }, { t: "Bấm lại nút Đã có trong túi đồ để bỏ." }] },
      menu: (name: string) => `Cài menu cho ${name}`,
      like: (name: string, other: string) => `Chưa có hướng dẫn riêng cho ${name}. Trang mở sẵn đường menu của ${other} vì hai máy cùng kiểu menu, nên vài mục có thể khác.`,
      set: "Bộ M1–M4 cài sẵn cho ZV-E10",
      bag: "Xem túi đồ",
    },
    // Cuối trang một máy ảnh: hai lối đi tiếp
    next: { title: "Đi tiếp", advisor: "Trả lời vài câu, xem máy nào hợp với bạn" },
    compare: {
      add: "So sánh",
      added: "Đã chọn",
      full: "Đủ 4 sản phẩm",
      otherKind: "Khác loại",
      count: (n: number) => `Đã chọn ${n}/4`,
      clear: "Bỏ chọn",
      open: "So sánh",
      title: "So sánh sản phẩm",
      description: "So sánh thông số tối đa 4 máy ảnh hoặc 4 ống kính Sony.",
      remove: "Bỏ khỏi so sánh",
      empty: "Chưa có sản phẩm để so sánh. Mở một máy ảnh hoặc ống kính rồi bấm So sánh, tối đa 4 sản phẩm cùng loại.",
      missing: "—",
    },
  },
  // Tư vấn combo (/wiki/tu-van). Câu hỏi và mã đáp án ở đây; lib/advisor đọc để kiểm câu trả lời và chọn combo.
  // if: chỉ hỏi khi câu kia có một trong các đáp án này; unless: thì bỏ qua. max: số đáp án được chọn (mặc định 1).
  // Phần tử thứ ba của đáp án là ảnh dùng chung với câu khác; không có thì ảnh là <mã câu>-<mã đáp án>.
  advisor: {
    title: "Tìm combo hợp với bạn",
    description: "Trả lời vài câu bằng hình về cách bạn chụp để nhận ba mức máy và ống kính Sony, công năng từng món và đường nâng cấp về sau.",
    open: "Tìm combo hợp với bạn",
    tip: {
      term: "Combo được chọn thế nào",
      lines: [
        { t: "Trang này chọn theo quy tắc có sẵn: câu trả lời của bạn được so với mọi máy ảnh và ống kính Sony trong Product Wiki, trừ máy quay dành cho đoàn phim. Cùng câu trả lời thì luôn ra cùng kết quả." },
        { t: "Lợi ích khi lên mức tính từ thông số từng món. Giá để so ba mức là giá bán lẻ đề xuất của Sony Việt Nam. Mở trang từng món để xem thông số trước khi mua." },
        { t: "Câu trả lời không được lưu trên máy chủ và không gửi cho bên thứ ba. Kết quả lưu trên trình duyệt này." },
        { t: "Ảnh ở các đáp án lấy từ Wikimedia Commons, giấy phép CC0. Ảnh nhòe, nhiễu, rung và ảnh so màu đã được chỉnh từ ảnh gốc. Máy trong ảnh chỉ để minh họa, không phải máy được gợi ý." },
      ],
    },
    // Chỉ dùng khi ADVISOR_AI bật (lib/advisor/open.ts)
    tipAi: {
      term: "AI chọn thế nào",
      lines: [
        { t: "Claude đọc câu trả lời và danh mục Sony trong Product Wiki rồi chọn ba mức mua. Máy chủ kiểm lại từng món có thật, ống hợp máy, pin đúng loại." },
        { t: "AI vẫn có thể nhầm. Mở trang từng món để xem thông số trước khi mua. Giá là giá bán lẻ đề xuất của Sony Việt Nam." },
        { t: "Chỉ câu trả lời và tên món bạn đang có được gửi tới Anthropic, nơi chạy Claude, và được giữ 30 ngày. Kết quả lưu trên trình duyệt này." },
        { t: "Ảnh ở các đáp án lấy từ Wikimedia Commons, giấy phép CC0. Ảnh nhòe, nhiễu, rung và ảnh so màu đã được chỉnh từ ảnh gốc. Máy trong ảnh chỉ để minh họa, không phải máy được gợi ý." },
      ],
    },
    questions: [
      { id: "start", q: "Hôm nay bạn đang chụp bằng gì?", options: [["phone", "Điện thoại"], ["other", "Máy hãng khác, hoặc máy đã cũ"], ["own", "Máy ảnh Sony"]] },
      {
        id: "use", unless: { start: ["own"] }, q: "Nghĩ tới tấm hình bạn muốn có nhất. Trong đó là ai?",
        options: [
          ["daily", "Cuộc sống mỗi ngày của mình"], ["people", "Người yêu, bạn bè, gia đình"], ["kids", "Con hoặc thú cưng, không chịu đứng yên"], ["travel", "Một chuyến đi: phố, cảnh, đồ ăn"], ["content", "Chính mình, trong video cho kênh riêng"],
          ["client", "Cô dâu, sự kiện, khách trả tiền"], ["stage", "Người trên sân khấu, concert"], ["wild", "Chim thú, trận đấu ngoài trời"], ["product", "Món ăn, sản phẩm để bán hàng"],
        ],
      },
      { id: "scene", if: { use: ["content"] }, q: "Video của bạn quay kiểu nào nhiều nhất?", options: [["talk", "Ngồi nói trước máy"], ["walk", "Vừa đi vừa quay mình"], ["show", "Quay cận món ăn, sản phẩm"], ["film", "Quay người khác, kể chuyện"], ["live", "Livestream, bán hàng trực tiếp"]] },
      {
        id: "pain", if: { start: ["own"] }, max: 2, q: "Với máy đang có, điều gì làm bạn bực nhất?",
        options: [
          ["blur", "Ảnh hay mờ, nhòe, trượt nét"], ["noise", "Chụp tối bị nhiễu hạt"], ["bokeh", "Hậu cảnh không mờ như ý"], ["reach", "Chủ thể ở xa, chụp ra bé xíu"],
          ["wide", "Lùi hết cỡ vẫn không lấy đủ cảnh"], ["shake", "Video cầm tay bị rung"], ["sound", "Tiếng trong video nhỏ hoặc ồn"], ["heavy", "Bộ máy nặng, ngại mang theo"], ["color", "Màu không giống ảnh mình thích"],
        ],
      },
      { id: "medium", unless: { use: ["content"] }, q: "Khoảnh khắc đến, tay bạn bấm gì trước?", options: [["photo", "Bấm chụp"], ["video", "Bấm quay"], ["both", "Chụp vài tấm rồi quay tiếp"]] },
      {
        id: "miss", unless: { start: ["own"], use: ["content"] }, q: "Tấm hình làm bạn tiếc nhất gần đây bị sao?",
        options: [
          ["blur", "Nhòe, vì mọi thứ chạy quá nhanh", "pain-blur"], ["noise", "Chụp tối, ảnh bệt và nhiễu hạt", "pain-noise"], ["bokeh", "Nền rối, người không nổi bật", "pain-bokeh"],
          ["reach", "Đứng xa quá, chủ thể bé xíu", "pain-reach"], ["wide", "Hết chỗ lùi, thiếu mất một góc", "pain-wide"], ["shake", "Video rung, xem chóng mặt", "pain-shake"],
        ],
      },
      {
        id: "vmiss", if: { use: ["content"] }, q: "Xem lại video cũ, bạn muốn sửa điều gì nhất?",
        options: [
          ["sound", "Tiếng nhỏ hoặc lẫn tiếng ồn", "pain-sound"], ["noise", "Thiếu sáng, hình nhiễu hạt", "pain-noise"], ["bokeh", "Nền rối, không nổi mặt", "pain-bokeh"],
          ["wide", "Khung chật, không thấy xung quanh", "pain-wide"], ["shake", "Hình rung khi cầm tay", "pain-shake"],
        ],
      },
      { id: "look", unless: { use: ["content", "client", "stage", "wild", "product"] }, q: "Chỉ được đăng một tấm, bạn chọn tấm nào?", options: [["bokeh", "Người nổi bật, phía sau mờ mịn"], ["scene", "Người nhỏ trong khung cảnh rộng"], ["story", "Khoảnh khắc đời thường, rõ cả xung quanh"], ["detail", "Cận cảnh chi tiết: mắt, món ăn, đồ vật"]] },
      { id: "spend", unless: { start: ["own"] }, q: "Bạn định đầu tư khoảng bao nhiêu cho cả máy và ống?", options: [["25", "Dưới 25 triệu"], ["40", "25 đến 40 triệu"], ["70", "40 đến 70 triệu"], ["120", "70 đến 120 triệu"], ["max", "Trên 120 triệu"], ["unsure", "Chưa chắc, gợi ý giúp tôi"]] },
      { id: "add", if: { start: ["own"] }, q: "Lần này bạn định chi thêm khoảng bao nhiêu?", options: [["10", "Dưới 10 triệu", "spend-25"], ["25", "10 đến 25 triệu", "spend-40"], ["50", "25 đến 50 triệu", "spend-70"], ["100", "50 đến 100 triệu", "spend-120"], ["max", "Trên 100 triệu", "spend-max"], ["unsure", "Chưa chắc, gợi ý giúp tôi", "spend-unsure"]] },
      {
        id: "worry", q: "Điều gì khiến bạn còn chần chừ?",
        options: [["hard", "Sợ khó dùng"], ["dust", "Sợ mua về rồi để đó"], ["wrong", "Sợ mua nhầm, phải mua lại"], ["bulky", "Ngại mang máy cồng kềnh"], ["old", "Sợ vài năm là lỗi thời"], ["none", "Không ngại gì, chỉ cần biết mua gì"]],
      },
      {
        id: "dream", q: "Sáu tháng nữa, khi đã quen máy, bạn muốn thử gì?",
        options: [["portrait", "Chân dung cận, nền mờ hẳn"], ["wide", "Cảnh rộng, kiến trúc, trời sao"], ["reach", "Kéo chủ thể ở rất xa lại gần"], ["detail", "Thế giới nhỏ: hoa, côn trùng, trang sức"], ["film", "Quay phim ngắn có tiếng rõ"], ["flash", "Tự tạo ánh sáng bằng đèn"]],
      },
      { id: "tone", q: "Cùng một tấm hình, bạn giữ màu nào?", options: [["natural", "Tự nhiên, giống mắt nhìn"], ["warm", "Ấm, vàng nhẹ như nắng chiều"], ["airy", "Sáng, trong, nhạt màu"], ["film", "Trầm, đậm như phim điện ảnh"], ["unsure", "Chưa biết, gợi ý giúp tôi"]] },
      { id: "pace", q: "Bạn coi lần mua này là gì?", options: [["try", "Thử xem mình có mê không"], ["grow", "Khởi đầu chắc tay, sắm thêm dần"], ["once", "Mua một lần, dùng nhiều năm"], ["work", "Công cụ để kiếm tiền"]] },
    ] as { id: string; if?: Record<string, string[]>; unless?: Record<string, string[]>; max?: number; q: string; options: [id: string, label: string, photo?: string][] }[],
    // Câu trả lời nói gì về máy cần tìm: hiện dần trong lúc hỏi. miss và vmiss dùng chung dòng của pain.
    notes: {
      use: {
        daily: "Gọn và dễ dùng để mang theo mỗi ngày", kids: "Giữ nét theo mắt khi chủ thể chạy", people: "Tách người khỏi hậu cảnh", travel: "Một bộ lo được cả ngày đi", content: "Tự giữ nét trên mặt bạn",
        client: "Chắc tay cả buổi, ít lỡ khoảnh khắc", stage: "Chịu được chỗ tối, đèn đổi liên tục", wild: "Với tới chủ thể ở xa", product: "Lấy nét được thật gần",
      },
      scene: { talk: "Góc vừa cho người ngồi trước máy", walk: "Góc rộng để quay mình khi đi", show: "Rõ chi tiết khi đưa sát máy", film: "Quay người khác, nền gọn", live: "Giữ nét trên mặt suốt buổi live" },
      medium: { photo: "Có kính ngắm thì càng tốt khi chụp giữa nắng", video: "Ưu tiên khả năng quay video", both: "Làm tốt cả ảnh lẫn video" },
      pain: {
        blur: "Bắt nét nhanh, chụp được tốc độ cao", noise: "Ống mở lớn để gom thêm sáng", bokeh: "Khẩu độ lớn cho nền mờ", reach: "Ống kéo được xa", wide: "Góc đủ rộng cho phòng hẹp",
        shake: "Hình êm hơn khi cầm tay", sound: "Có micro riêng", heavy: "Bộ máy nhẹ hơn", color: "Chỉnh màu trước, mua sau",
      },
      look: { bokeh: "Gu ảnh nổi người, nền mịn", scene: "Gu ảnh cảnh rộng", story: "Gu ảnh đời thường", detail: "Gu ảnh cận chi tiết" },
      spend: { "25": "Cả máy và ống dưới 25 triệu", "40": "Cả máy và ống khoảng 25 đến 40 triệu", "70": "Cả máy và ống khoảng 40 đến 70 triệu", "120": "Cả máy và ống khoảng 70 đến 120 triệu", max: "Cả máy và ống trên 120 triệu" },
      add: { "10": "Chi thêm dưới 10 triệu", "25": "Chi thêm khoảng 10 đến 25 triệu", "50": "Chi thêm khoảng 25 đến 50 triệu", "100": "Chi thêm khoảng 50 đến 100 triệu", max: "Chi thêm trên 100 triệu" },
      worry: { hard: "Dùng được ngay từ ngày đầu", dust: "Bắt đầu gọn, dùng đều", wrong: "Ống kính dùng tiếp khi đổi máy", bulky: "Máy và ống trong 800 g", old: "Ưu tiên món dùng được lâu" },
      dream: { portrait: "Lên tiếp được chân dung", wide: "Lên tiếp được cảnh rộng", reach: "Lên tiếp được ống tele", detail: "Lên tiếp được macro", film: "Lên tiếp được phim ngắn", flash: "Lên tiếp được đèn flash" },
      tone: { natural: "Màu tự nhiên", warm: "Màu ấm", airy: "Màu sáng, trong", film: "Màu trầm như phim" },
      pace: { try: "Bậc gọn nhất trước", grow: "Thân máy tốt trước, ống thêm sau", once: "Đủ dùng nhiều năm", work: "Chịu được lịch chụp dày" },
    } as Record<string, Record<string, string>>,
    // out: vì sao một máy không hợp, theo mã ở lib/advisor/fit.ts
    lineup: {
      title: (n: number) => `Còn ${n} máy hợp với bạn`,
      needs: "Máy của bạn cần",
      from: (n: string) => `từ ${n} triệu`,
      // Giá máy kèm ống rẻ nhất lắp được
      fromTip: (date: string) => [{ t: `Giá máy kèm ống rẻ nhất dùng được, theo giá bán lẻ đề xuất của Sony Việt Nam, đã gồm VAT, xem ngày ${date}.` }, { t: "Giá ở cửa hàng có thể thấp hơn khi có khuyến mãi." }],
      gone: (n: number) => `${n} máy chưa hợp, vì sao`,
      wiki: (camera: number, lens: number) => `Đang so ${camera} máy và ${lens} ống kính Sony`,
      out: {
        simple: "Máy chụp tự động cơ bản", basic: "Không quay được 4K trong máy", short: "Ống liền thân kéo chưa đủ xa", narrow: "Ống liền thân không đủ rộng", fixed: "Không đổi được ống kính",
        small: "Cảm biến nhỏ: chụp tối dễ nhiễu, nền khó mờ", af: "Bám nét chậm hơn các máy đời sau", evf: "Không có kính ngắm", flip: "Màn hình không xoay về phía bạn", mic: "Không cắm được micro ngoài",
        photo: "Làm cho chụp ảnh là chính", video: "Làm cho quay phim là chính", shake: "Không có chống rung trong máy", heavy: "Nặng hơn mức bạn muốn mang", newer: "Đã có đời mới hơn",
        pro: "Dành cho người chụp chuyên nghiệp", entry: "Máy nhập môn, dễ phải đổi sớm", much: "Nhiều hơn mức bạn cần lúc này", over: "Cả máy và ống vượt khoảng bạn chọn",
      },
    },
    upTo: (n: number) => `Chọn tối đa ${n}`,
    gear: {
      q: "Bạn đang dùng máy và ống nào?",
      body: "Máy ảnh",
      lens: "Ống kính hay dùng",
      noBody: "Chọn máy",
      noLens: "Chưa có hoặc không nhớ",
      fromBag: "Lấy từ túi đồ của bạn",
      edit: "Sửa túi đồ",
    },
    progress: (n: number, total: number) => `Câu ${n}/${total}`,
    back: "Quay lại",
    next: "Tiếp",
    submit: "Xem combo",
    waiting: {
      title: "Đang chọn combo",
      think: "Đang đối chiếu câu trả lời với danh mục Sony",
      write: "Đang viết ba mức mua",
      check: "Đang kiểm máy, ống và pin có khớp nhau",
      fix: "Có món chưa khớp, đang chọn lại",
      time: "Thường mất dưới hai phút. Giữ trang này mở.",
      cancel: "Dừng",
    },
    errors: {
      "no-key": "Máy chủ chưa có khóa API của Claude. Đặt ANTHROPIC_API_KEY trong file .env.local rồi chạy lại npm run dev.",
      busy: "Claude đang quá tải. Thử lại sau ít phút.",
      unusable: "Chưa chọn được combo khớp với danh mục. Thử lại, hoặc đổi một câu trả lời.",
      failed: "Không kết nối được. Kiểm tra mạng rồi thử lại.",
      retry: "Thử lại",
    } as Record<string, string>,
    result: {
      title: "Combo hợp với bạn",
      wait: "Bạn chưa cần mua ngay",
      tiersLabel: "Ba mức mua",
      // Số tiền đã đổi ra triệu đồng (lib/advisor/budget.ts), giá lấy từ data/prices.json
      price: {
        term: "Giá lấy từ đâu", about: (n: string) => `${n} triệu`, total: (n: string) => `Khoảng ${n} triệu`, from: (n: string) => `Từ ${n} triệu`,
        within: "Trong khoảng bạn chọn", over: (n: string) => `Hơn khoảng bạn chọn ${n} triệu`, kit: "Đã tính trong bộ kèm máy", none: "Chưa có giá công bố, chưa cộng vào tổng",
        starts: (n: string) => `Với việc bạn cần, bộ hợp nhất bắt đầu từ khoảng ${n} triệu, hơn khoảng bạn chọn. Bạn có thể để dành thêm, hoặc đổi thử câu trả lời ở cuối trang.`,
        startsOwn: (n: string) => `Với việc bạn cần, món hợp nhất bắt đầu từ khoảng ${n} triệu, hơn khoảng bạn chọn. Bạn có thể để dành thêm, hoặc đổi thử câu trả lời ở cuối trang.`,
        tip: (date: string) => [
          { t: `Giá bán lẻ đề xuất của Sony Việt Nam, đã gồm VAT, xem ngày ${date} trên sony.com.vn.` },
          { t: "Giá ở cửa hàng có thể thấp hơn khi có khuyến mãi. Hỏi lại giá đúng ngày bạn mua." },
          { t: "Món Sony Việt Nam không công bố giá thì không cộng vào tổng." },
        ],
        listTotal: (n: string, date: string) => `Tổng khoảng ${n} triệu (giá bán lẻ đề xuất của Sony Việt Nam, ${date})`,
      },
      tiers: { good: "Đủ dùng", better: "Tốt hơn", best: "Tốt nhất" },
      pick: "Nên mua",
      body: "Dùng với",
      owned: "máy đang có",
      gain: { good: "Bạn làm được", better: "Lên mức này, bạn làm thêm được", best: "Lên mức này, bạn làm thêm được" },
      stop: "Dừng ở đây nếu",
      why: "Vì sao chọn mức này",
      need: "Bạn cần gì",
      copy: "Chép danh sách món",
      copied: "Đã chép",
      // Khách đã mua đúng bộ đó: thêm cả bộ vào túi đồ rồi dẫn tới bài menu của máy
      own: "Tôi đã có bộ này",
      ownNext: (name: string) => `Cài menu cho ${name}`,
      ownBag: "Xem túi đồ",
      share: "Gửi link kết quả",
      listTitle: (tier: string) => `Combo Sony, mức ${tier}`,
      path: "Đường nâng cấp",
      steps: { now: "Bây giờ", next: "Khi đã quen máy", later: "Khi muốn lên mức trên" },
      versus: { title: "Tấm hình bị hụt, lần sau có thể khác", tip: "Hai ảnh minh họa cùng một cảnh, được chỉnh sửa để cho thấy khác biệt. Đây không phải ảnh chụp bằng máy trong combo.", before: "Lúc trước", after: "Khi đúng máy, đúng cách", slide: "Kéo để so sánh" },
      // Khách hay tới cửa hàng với một mẫu đã nhắm sẵn: cho xem mẫu đó hợp tới đâu
      other: {
        title: "Bạn đang nhắm mẫu khác?", choose: "Chọn một máy Sony", fit: "Máy này cũng hợp với câu trả lời của bạn.", same: "Máy này đang có trong combo của bạn.",
        out: (why: string) => `Chưa hợp lắm. ${why}.`, open: (name: string) => `Xem ${name}`, compare: (name: string) => `So với ${name}`, also: "Các máy khác cũng hợp",
      },
      shop: {
        title: "Mang theo ra cửa hàng",
        try: "Thử ngay tại chỗ",
        ask: "Hỏi trước khi trả tiền",
        hold: "Cầm máy đã gắn ống vài phút, xem tay có mỏi và nút có vừa ngón không.",
        tries: {
          daily: ["Chụp một góc bàn ở khẩu độ lớn nhất, xem nền mờ đã đúng ý chưa.", "Chuyển ảnh vừa chụp sang điện thoại của bạn."], portrait: ["Chụp một người đứng cách nền vài mét, phóng to xem mắt có nét không.", "Chụp lại ở khẩu độ nhỏ hơn để thấy nền thay đổi thế nào."],
          moment: ["Nhờ một người đi nhanh về phía bạn, chụp liên tiếp rồi đếm số ảnh nét.", "Chụp trong góc tối nhất của cửa hàng, xem ảnh có nhòe không."], allround: ["Chụp cùng một chỗ ở đầu rộng và đầu xa của ống.", "Bỏ thử cả bộ vào túi bạn hay mang."],
          zoom: ["Đứng cuối cửa hàng, kéo hết cỡ và chụp một bảng chữ nhỏ.", "Chụp lại ở đầu rộng, xem lấy được bao nhiêu cảnh."], wide: ["Đứng sát tường, xem khung hình lấy được bao nhiêu căn phòng.", "Chụp cạnh cửa hoặc kệ thẳng ở mép ảnh, xem có bị méo không."],
          fast: ["Chụp trong góc tối nhất của cửa hàng, phóng to xem nhiễu hạt.", "Chụp cùng góc đó bằng ống kit để so."], detail: ["Chụp một đồng xu hoặc hàng chữ nhỏ ở khoảng cách gần nhất còn lấy được nét.", "Tắt lấy nét tự động, thử xoay vòng lấy nét bằng tay."],
          reach: ["Ra cửa, kéo hết cỡ và chụp một biển hiệu ở xa.", "Thử theo một chiếc xe đang chạy và chụp liên tiếp."], stage: ["Chụp người đứng cuối cửa hàng ở góc thiếu sáng.", "Nâng ISO lên cao, phóng to xem nhiễu ở mức bạn chịu được không."],
          event: ["Chụp hai người đang nói chuyện, xem máy có giữ nét khi họ quay đầu không.", "Đổi khẩu độ, tốc độ và ISO mà không rời mắt khỏi khung hình."], vlog: ["Cầm máy tự quay một đoạn vừa đi vừa nói, xem lại độ rung và góc rộng.", "Quay gần cửa ra vào, nghe lại xem tiếng ồn có lấn giọng không."],
          talk: ["Đặt máy lên bàn, tự quay một phút, đưa một món đồ ra trước mặt xem nét có theo không.", "Nghe lại tiếng thu bằng micro trong máy, rồi thử với micro ngoài."], film: ["Quay một người đi ngang rồi tiến lại gần, xem nét chuyển có mượt không.", "Quay cầm tay mười giây, xem lại độ rung trên màn hình lớn."],
        } as Record<string, string[]>,
        asks: ["Khuyến mãi nào đang áp dụng cho đúng máy và ống này.", "Bảo hành bao lâu, mang tới đâu khi cần sửa.", "Trong hộp có gì, còn thiếu thẻ nhớ hay pin dự phòng không."],
      },
      retry: "Đổi thử một câu, xem combo đổi thế nào",
      change: "Đổi",
      personas: {
        daily: "Người giữ lại những ngày bình thường", portrait: "Người kể chuyện bằng gương mặt", moment: "Người giữ những giây không lặp lại", allround: "Người gom trọn chuyến đi", zoom: "Người đứng xa mà vẫn thấy rõ", wide: "Người mê khung cảnh rộng",
        fast: "Người đi tìm ánh đèn", detail: "Người nhìn thấy điều nhỏ", reach: "Người kiên nhẫn chờ khoảnh khắc", stage: "Người ở hàng ghế gần nhất", event: "Người được giao giữ kỷ niệm",
        vlog: "Người vừa đi vừa kể", talk: "Người trò chuyện với ống kính", film: "Người kể chuyện bằng chuyển động",
      } as Record<string, string>,
      worries: {
        hard: { title: "Bạn sợ khó dùng", text: "Bắt đầu ở chế độ A: bạn chỉ chọn nền mờ hay rõ, máy lo phần sáng còn lại. Blog có bài học xếp theo thứ tự, mỗi bài một việc.", href: "/blog/che-do-a-cho-ngay-dau", link: "Đọc bài đầu tiên" },
        dust: { title: "Bạn sợ mua về rồi để đó", text: "Chọn sẵn một dịp trong tuần tới để mang máy theo, và chỉ đặt một mục tiêu: một tấm ưng ý. Mỗi bài học trên Blog có một việc nhỏ để làm ngay với máy.", href: "/blog", link: "Xem giáo trình" },
        wrong: { title: "Bạn sợ mua nhầm", text: "Ống kính trong ba bộ này lắp được trên mọi máy Sony ngàm E, nên đổi thân máy vẫn dùng tiếp. Riêng ống APS-C lắp lên máy full-frame thì ảnh bị cắt khung." },
        bulky: { title: "Bạn ngại cồng kềnh", text: "Thân máy mới và ống đi kèm được giữ trong 800 g. Bộ bạn chịu mang theo mỗi ngày sẽ cho nhiều ảnh hơn bộ nằm ở nhà." },
        old: { title: "Bạn sợ lỗi thời", text: "Ảnh không xấu đi khi có máy mới ra. Các đời máy khác nhau chủ yếu ở lấy nét và quay video, còn ống kính dùng tiếp được qua nhiều đời máy." },
      } as Record<string, { title: string; text: string; href?: string; link?: string }>,
      more: "Màu và bài học đi kèm",
      recipe: "Color Bank",
      lesson: "Blog",
      again: "Trả lời lại",
    },
  },
  // Back button
  graphHubs: { accessory: "Phụ kiện" },
};

// Tìm kiếm /search
export const search = {
  title: "Tìm kiếm",
  // Thanh tìm kiếm duy nhất trên thanh điều hướng: trang đồ thị thêm nút trên đồ thị vào gợi ý
  graphGroup: "Trên đồ thị",
  graphPlaceholder: "Tìm nút hoặc trang",
  lead: "Tìm kiếm bài viết, sản phẩm, kiến thức và công thức màu.",
  placeholder: "Ví dụ: lấy nét, Picture Profile, A7C",
  empty: "Không tìm thấy kết quả.",
  didYouMean: "Có phải bạn muốn tìm",
  hint: "Nhập từ khóa ở trên để tìm kiếm.",
  resultCount: (count: number) => `${count} kết quả`,
  kindLabels: {
    note: "Kiến thức",
    article: "Bài viết",
    product: "Sản phẩm",
    recipe: "Công thức",
    menu: "Tên menu",
    tool: "Công cụ",
  },
  // Trang công cụ trong kết quả tìm kiếm. words: cách khách hay gõ, không hiện ra
  pages: [
    { href: "/wiki/tu-van", title: "Tư vấn mua máy ảnh và ống kính", summary: "Trả lời vài câu, xem ba mức mua hợp với bạn kèm giá đề xuất.", words: ["combo", "mua máy nào", "nên mua máy gì", "chọn mua máy ảnh", "chọn máy ảnh", "mua máy ảnh cho người mới", "mua ống kính nào", "nên mua ống gì", "máy quay vlog", "ngân sách", "giá máy ảnh", "bao nhiêu tiền"] },
    { href: "/colors", title: "Color Bank: công thức màu", summary: "Công thức Picture Profile kèm cân bằng trắng, lọc theo tình huống chụp.", words: ["preset màu", "tìm màu", "màu phim", "màu film", "tone màu", "tông màu đẹp", "màu da đẹp", "tải màu"] },
    { href: "/blog", title: "Giáo trình chụp ảnh cho người mới", summary: "9 chặng theo thứ tự, từ ngày đầu cầm máy tới kỹ thuật nâng cao.", words: ["học chụp ảnh", "tự học nhiếp ảnh", "khóa học", "lộ trình học", "bắt đầu từ đâu", "học từ đầu"] },
    { href: "/wiki/san-pham/so-sanh", title: "So sánh sản phẩm", summary: "Đặt thông số tối đa 4 máy ảnh hoặc 4 ống kính cạnh nhau.", words: ["so sánh máy ảnh", "so sánh ống kính", "khác nhau chỗ nào", "máy nào tốt hơn"] },
    { href: "/blog/ten-menu", title: "Tra tên menu Anh–Việt", summary: "Tên tiếng Anh trên máy, tên tiếng Việt và một câu giải thích.", words: ["dịch menu", "máy tiếng anh", "menu tiếng việt", "đổi tiếng việt"] },
    { href: "/blog/tien-do", title: "Mang tiến độ sang máy khác", summary: "Chép link tiến độ học rồi mở trên máy kia.", words: ["đồng bộ tiến độ", "chuyển sang điện thoại khác"] },
    { href: "/tai-khoan", title: "Hồ sơ và túi đồ", summary: "Máy, ống kính và phụ kiện của bạn, lưu trên trình duyệt này.", words: ["thêm máy của tôi", "đổi máy", "máy của tôi"] },
    { href: "/huong-dan", title: "Hướng dẫn dùng trang", summary: "Câu hỏi thường gặp về máy hỗ trợ, đồ thị, bộ M1–M4 và túi đồ.", words: ["câu hỏi thường gặp", "trợ giúp", "hỗ trợ máy nào"] },
  ],
  // Bộ M1–M4 công khai cũng là một mục tìm được
  set: { title: (name: string) => `Bộ M1–M4 ${name}`, summary: "Bốn ô nhớ cài sẵn, tải ZIP rồi chép vào thẻ.", words: ["preset", "tải preset", "chép file vào thẻ", "file DAT", "Memory Recall", "cài sẵn", "nạp file vào máy", "tải bộ cài đặt"] },
};

// Thanh chia sẻ dưới mỗi sản phẩm, công thức, bài blog, lộ trình và ghi chú kiến thức
export const community = {
  share: {
    title: "Chia sẻ",
    facebook: "Facebook",
    threads: "Threads",
    native: "Chia sẻ…",
    copy: "Chép liên kết",
    copied: "Đã chép",
    hint: "Gửi qua Zalo, Messenger, Instagram hay TikTok: bấm Chia sẻ… trên điện thoại, hoặc chép liên kết rồi dán vào tin nhắn.",
  },
};

export const seo = {
  siteName: "alphacolorlab.com",
  homeTitle: "Cài đặt và kiến thức máy ảnh Sony Alpha",
  blogTitle: "Blog · Giáo trình chụp ảnh cho máy Sony Alpha",
  searchTitle: "Tìm kiếm",
  blogSuffix: " · Blog",
  wikiSuffix: " · Product Wiki",
  ogImageSubtitle: "Tối ưu cài đặt máy ảnh Sony · Thư viện công thức màu",
  faqLabel: "Câu hỏi thường gặp",
};

// Alphaskill: Dịch menu + viết blog Sony
export const skill = {
  title: "Alphaskill",
  description:
    "Bộ kỹ năng tiếng Việt cho máy ảnh Sony Alpha: dịch menu và tài liệu, viết bài chuẩn SEO và AIO, dữ liệu sản phẩm lấy từ sony.jp. Dùng với Claude, ChatGPT, Gemini hay bất kỳ AI agent nào.",
  lead: "Gửi một link cho đồng nghiệp hay AI agent là đủ. Agent đọc mục lục rồi tự tải phần cần dùng.",
  use: {
    title: "Dùng ngay",
    rows: [
      { href: "/skill/llms.txt", title: "Mục lục cho AI agent", detail: "Dán link này vào ChatGPT, Gemini, Claude hay agent bất kỳ." },
      { href: "/skill/all.md", title: "Toàn bộ trong một file", detail: "Tải lên làm kiến thức cho GPT tùy chỉnh, Gem hay Project." },
      {
        href: "/skill/sony-alpha-viet.zip",
        title: "Gói skill cho Claude",
        detail: "Claude.ai: vào Settings, mục Skills, tải file zip lên. Claude Code: giải nén vào ~/.claude/skills/.",
      },
      { href: "/skill/portable/system-prompt.md", title: "System prompt", detail: "Dán vào phần hướng dẫn của GPT tùy chỉnh hay Gem." },
      { href: "https://github.com/thaikpham/alphaskill", title: "Máy chủ MCP", detail: "Đủ công cụ kiểm tra bản dịch và chấm bài viết. Cách cài nằm trong repo." },
    ],
  },
  files: "Tất cả file",
  llms: {
    intro: (all: string) => `Đọc system prompt trước, sau đó tải file tham chiếu khi cần. Bản gộp một file: ${all}`,
    start: "Bắt đầu",
    reference: "Tham chiếu",
  },
};
