// Sinh từ tokens.json: khối tokens trong app/globals.css (giữa /* tokens:start */ và /* tokens:end */),
// out/AlphaTokens.swift, out/tokens.ts, out/contrast-report.md.
// Không phụ thuộc npm. Node 18+. Chạy: npm run tokens (hoặc node design/tokens/build.mjs).
// --check: không ghi gì. Thoát mã 1 nếu khối trong globals.css lệch tokens.json hoặc có cặp tương phản không đạt.
// Có cặp không đạt WCAG thì chỉ ghi out/contrast-report.md và thoát mã 1.
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, 'tokens.json');
const OUT = path.join(HERE, 'out');
const GLOBALS = path.join(HERE, '..', '..', 'app', 'globals.css');
const START = '/* tokens:start */';
const END = '/* tokens:end */';
const CHECK = process.argv.includes('--check');

const TEXT_MIN = 4.5;
const NON_TEXT_MIN = 3;
const MODES = ['light', 'dark'];
const MODE_VI = { light: 'Sáng', dark: 'Tối' };
const SURFACES = ['bg', 'card', 'card-elevated'];
const TEXT_ON_SURFACE = ['label', 'secondary', 'accent-text', 'success', 'warning', 'danger'];
const NON_TEXT_ON_SURFACE = ['accent', 'app-colors', 'app-wiki', 'app-blog', 'app-gallery'];
// Dark: accent chỉ là nền nút chính (chữ trắng). Viền chọn, focus, icon nhấn trên nền tối dùng accent-text (đã kiểm ≥4.5:1 ở TEXT_ON_SURFACE).
const NON_TEXT_SKIP = { dark: ['accent'] };
const IOS_FONT = {
  footnote: 'footnote',
  subhead: 'subheadline',
  callout: 'callout',
  body: 'body',
  title3: 'title3',
  title2: 'title2',
  title: 'title',
  display: 'largeTitle',
};
const GENERIC_FAMILY = new Set(['system-ui', '-apple-system', 'sans-serif', 'serif', 'monospace']);
const ALIAS = /^\{color\.([a-z0-9-]+)\}$/;
// Chữ trên kính: nhãn và chữ phụ (regular, clear), on-accent (prominent). Kiểm trên nền #000 và #fff thuần.
const GLASS_TEXT = { regular: ['label', 'secondary'], clear: ['label', 'secondary'], prominent: ['on-accent'] };
const GLASS_BASES = ['#000000', '#ffffff'];
// Lò xo: khối lượng 1, độ cứng (2π/R)², cản 4πζ/R. Bước từ 0 đến 1, vận tốc đầu 0.
const SPRING_TOL = 0.001;
const SPRING_SAMPLES = 50;
const SPRING_DT = 0.0001;
const SPRING_MAX_STEPS = 50000;
// Haptic: tên token sang lệnh expo-haptics (chỉ TS).
const HAPTIC_EXPO = {
  selection: { call: 'selectionAsync' },
  impactLight: { call: 'impactAsync', style: 'Light' },
  impactRigid: { call: 'impactAsync', style: 'Rigid' },
  success: { call: 'notificationAsync', type: 'Success' },
  warning: { call: 'notificationAsync', type: 'Warning' },
  error: { call: 'notificationAsync', type: 'Error' },
};
// App dùng cùng bộ token. Chỉ ghi out/ của App khi thư mục design/tokens của App tồn tại.
const APP_TOKENS = path.join(HERE, '..', '..', '..', 'App.Alphacolorlab', 'design', 'tokens');

const camel = (s) => s.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase());
const pascal = (s) => {
  const c = camel(s);
  return c[0].toUpperCase() + c.slice(1);
};
const hex2 = (n) => n.toString(16).padStart(2, '0');
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const ms = (v) => {
  const m = /^(\d+)ms$/.exec(String(v));
  if (!m) throw new Error(`Thời lượng phải tính bằng ms: ${v}`);
  return Number(m[1]);
};

// Trả về [{name, light, dark, web}]. Tham chiếu {color.x} lấy giá trị của token gốc.
function colorTokens(tokens) {
  return Object.entries(tokens.color).map(([name, tok]) => {
    let v = tok.$value;
    const ref = typeof v === 'string' ? ALIAS.exec(v) : null;
    if (ref) v = tokens.color[ref[1]]?.$value;
    if (v === undefined) throw new Error(`color.${name}: tham chiếu không tồn tại`);
    if (typeof v === 'string') v = { light: v, dark: v };
    return {
      name,
      light: v.light,
      dark: v.dark ?? v.light,
      web: tok.$extensions?.alphacolorlab?.scope === 'web',
    };
  });
}

function parseColor(input) {
  const s = String(input).trim();
  let m = /^#([0-9a-f]{6})$/i.exec(s);
  if (m) {
    const n = parseInt(m[1], 16);
    return { r: n >> 16, g: (n >> 8) & 255, b: n & 255, a: 1 };
  }
  m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:\s*[\/,]\s*([\d.]+))?\s*\)$/i.exec(s);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  throw new Error(`Không đọc được màu: ${s}`);
}

function luminance({ r, g, b }) {
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// Trộn lớp có alpha lên nền đặc. Kết quả là màu đặc.
function over(top, bottom) {
  const a = top.a;
  return {
    r: top.r * a + bottom.r * (1 - a),
    g: top.g * a + bottom.g * (1 - a),
    b: top.b * a + bottom.b * (1 - a),
    a: 1,
  };
}

// Mặt kính thật: nền đặc, rồi scrim (chỉ dark), rồi tint.
function glassSurface(layer, base) {
  return over(parseColor(layer.tint), over(parseColor(layer.scrim), base));
}

// glass: {regular: {blur, saturate, light, dark}, ...} từ material.glass.
function glassTokens(tokens) {
  return Object.fromEntries(Object.entries(tokens.material.glass).map(([n, t]) => [n, t.$value]));
}

function checkContrast(colors, glass) {
  const byName = new Map(colors.map((c) => [c.name, c]));
  const need = (name) => {
    const c = byName.get(name);
    if (!c) throw new Error(`Thiếu token color.${name}`);
    return c;
  };
  const rows = [];
  for (const mode of MODES) {
    for (const surface of SURFACES) {
      for (const name of TEXT_ON_SURFACE) {
        rows.push({ mode, fg: name, bg: surface, min: TEXT_MIN, kind: 'Chữ' });
      }
      for (const name of NON_TEXT_ON_SURFACE) {
        if (NON_TEXT_SKIP[mode]?.includes(name)) continue;
        rows.push({ mode, fg: name, bg: surface, min: NON_TEXT_MIN, kind: 'Không phải chữ' });
      }
    }
    rows.push({ mode, fg: 'on-accent', bg: 'accent', min: TEXT_MIN, kind: 'Chữ' });
    for (const [variant, names] of Object.entries(GLASS_TEXT)) {
      for (const name of names) {
        rows.push({ mode, fg: name, bg: `glass-${variant}`, glass: variant, min: TEXT_MIN, kind: 'Chữ trên kính' });
      }
    }
  }
  return rows.map((row) => {
    const fg = parseColor(need(row.fg)[row.mode]);
    if (row.glass) {
      // Trường hợp xấu nhất: kính trên #000 hoặc #fff thuần.
      const layer = glass[row.glass][row.mode];
      const ratio = Math.min(...GLASS_BASES.map((base) => contrast(fg, glassSurface(layer, parseColor(base)))));
      return { ...row, ratio, pass: ratio >= row.min };
    }
    const bg = parseColor(need(row.bg)[row.mode]);
    if (fg.a < 1 || bg.a < 1) throw new Error(`${row.fg} trên ${row.bg} (${row.mode}): phải là màu đặc`);
    const ratio = contrast(fg, bg);
    return { ...row, ratio, pass: ratio >= row.min };
  });
}

function contrastReport(rows) {
  const failed = rows.filter((r) => !r.pass);
  const lowest = rows.reduce((a, b) => (b.ratio < a.ratio ? b : a));
  return [
    '# Báo cáo tương phản',
    '',
    '<!-- Tạo bởi design/tokens/build.mjs. Không sửa tay. -->',
    '',
    `Chuẩn: WCAG 2.x AA. Chữ ≥ ${TEXT_MIN}:1, không phải chữ ≥ ${NON_TEXT_MIN}:1.`,
    'Chữ trên kính: tint (sau scrim) trộn lên #000 và #fff thuần, lấy trường hợp xấu nhất.',
    '',
    `Tổng: ${rows.length} cặp, không đạt: ${failed.length}. Thấp nhất: ${lowest.ratio.toFixed(2)}:1 (${MODE_VI[lowest.mode]}, ${lowest.fg} trên ${lowest.bg}).`,
    '',
    '| Chế độ | Loại | Màu | Nền | Tỉ lệ | Yêu cầu | Kết quả |',
    '|---|---|---|---|---|---|---|',
    ...rows.map(
      (r) =>
        `| ${MODE_VI[r.mode]} | ${r.kind} | ${r.fg} | ${r.bg} | ${r.ratio.toFixed(2)}:1 | ≥ ${r.min}:1 | ${r.pass ? 'Đạt' : 'Không đạt'} |`,
    ),
    '',
    '## Không kiểm tra',
    '',
    '- `tertiary`: chỉ trang trí, không dùng cho chữ.',
    '- `fill`, `fill-strong`, `success-fill`, `warning-fill`, `danger-fill`: bán trong suốt, tỉ lệ phụ thuộc nền.',
    '- `google-*`: chỉ web (logo Google), không đưa vào bộ kiểm tra.',
    '- `app-console`: alias của `accent`, đã kiểm tra qua `accent`.',
    '',
  ].join('\n');
}

// Đổi về px. fontSize dùng cho line-height và letter-spacing tính theo em hoặc số không đơn vị.
function toPx(v, fontSize = 1) {
  const s = String(v).trim();
  const clamp = /^clamp\(\s*([\d.]+)px/.exec(s);
  if (clamp) return Number(clamp[1]);
  if (s.endsWith('px')) return Number(s.slice(0, -2));
  return Math.round(parseFloat(s) * fontSize * 100) / 100;
}

function cssFamily(list) {
  return list.map((f) => (!GENERIC_FAMILY.has(f) && /\s/.test(f) ? `"${f}"` : f)).join(', ');
}

// Chú thích cuối dòng lấy từ $description. Khối CSS luôn là giá trị chế độ sáng.
const note = (tok) => (tok?.$description ? ` /* ${tok.$description} */` : '');

// Settle: thời gian cuối cùng |x - 1| còn ≥ SPRING_TOL. Quét từng bước SPRING_DT.
function springSettle(response, zeta) {
  let last = 0;
  for (let i = 0; i <= SPRING_MAX_STEPS; i += 1) {
    if (Math.abs(springError(response, zeta, i * SPRING_DT)) >= SPRING_TOL) last = i;
  }
  if (last >= SPRING_MAX_STEPS - 1) throw new Error(`Spring (${response}, ${zeta}) không lắng trong 5 s`);
  return (last + 1) * SPRING_DT;
}

// Sai lệch e(t) = x(t) - 1 với x(0) = 0, x'(0) = 0. Ba trường hợp: dưới, tới hạn, quá cản.
function springError(response, zeta, t) {
  const w = (2 * Math.PI) / response;
  if (zeta < 1) {
    const wd = w * Math.sqrt(1 - zeta * zeta);
    return -Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
  }
  if (zeta === 1) return -(1 + w * t) * Math.exp(-w * t);
  const root = Math.sqrt(zeta * zeta - 1);
  const r1 = w * (-zeta + root);
  const r2 = w * (-zeta - root);
  return (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r1 - r2);
}

// linear() của CSS: SPRING_SAMPLES mốc đều theo thời gian settle, làm tròn 4 chữ số, mốc cuối đúng 1.
function springLinear(response, zeta, settle) {
  const points = Array.from({ length: SPRING_SAMPLES }, (_, i) => {
    if (i === SPRING_SAMPLES - 1) return '1';
    const v = 1 + springError(response, zeta, (settle * i) / (SPRING_SAMPLES - 1));
    return String(Number(v.toFixed(4)));
  });
  return `linear(${points.join(', ')})`;
}

// [{name, response, zeta, stiffness, damping, settleMs, linear}] từ motion.spring.
function springTokens(tokens) {
  return Object.entries(tokens.motion.spring).map(([name, t]) => {
    const { response, dampingFraction: zeta } = t.$value;
    const w = (2 * Math.PI) / response;
    const settle = springSettle(response, zeta);
    return {
      name,
      response,
      zeta,
      stiffness: w * w,
      damping: 2 * zeta * w,
      settleMs: Math.round(settle * 1000),
      linear: springLinear(response, zeta, settle),
    };
  });
}

// Nội dung giữa hai marker trong @theme. google-* và --font-sans viết tay ngoài khối (xem handWrittenMismatch).
function themeBlock(tokens, colors) {
  const color = colors
    .filter((c) => !c.web)
    .map((c) => `--color-${c.name}: ${c.light};${note(tokens.color[c.name])}`);
  const text = Object.entries(tokens.text).flatMap(([n, t]) => {
    const v = t.$value;
    const lines = [`--text-${n}: ${v.fontSize};${note(t)}`];
    if (v.lineHeight) lines.push(`--text-${n}--line-height: ${v.lineHeight};`);
    if (v.letterSpacing) lines.push(`--text-${n}--letter-spacing: ${v.letterSpacing};`);
    return lines;
  });
  const springs = springTokens(tokens);
  // Kính: chỉ giá trị chế độ sáng, như màu. Chế độ tối của kính chỉ dùng cho App (TS, Swift).
  const glassLines = Object.entries(glassTokens(tokens)).flatMap(([n, g]) => [
    `--glass-${n}-blur: ${g.blur}px;${note(tokens.material.glass[n])}`,
    `--glass-${n}-saturate: ${g.saturate}%;`,
    `--glass-${n}-tint: ${g.light.tint};`,
    `--glass-${n}-rim: ${g.light.rim};`,
    `--glass-${n}-hairline: ${g.light.hairline};`,
    `--glass-${n}-scrim: ${g.light.scrim};`,
  ]);
  const groups = [
    ['/* Màu */', ...color],
    ['/* Chữ */', ...text],
    ['/* Bo góc */', ...Object.entries(tokens.radius).map(([n, t]) => `--radius-${n}: ${t.$value};${note(t)}`)],
    ['/* Bóng */', ...Object.entries(tokens.shadow).map(([n, t]) => `--shadow-${n}: ${t.$value};${note(t)}`)],
    [
      '/* Chuyển động */',
      ...Object.entries(tokens.ease).map(([n, t]) => `--ease-${n}: cubic-bezier(${t.$value.join(', ')});${note(t)}`),
      ...springs.map((s) => `--ease-spring-${s.name}: ${s.linear};${note(tokens.motion.spring[s.name])}`),
    ],
    [
      '/* Thời lượng */',
      ...Object.entries(tokens.motion.duration).map(
        ([n, t]) => `--motion-duration-${kebab(n)}: ${t.$value};${note(t)}`,
      ),
      ...springs.map((s) => `--motion-spring-${s.name}-duration: ${s.settleMs}ms;`),
      ...Object.entries(tokens.motion.stagger)
        .filter(([, t]) => t.$type === 'duration')
        .map(([n, t]) => `--motion-stagger-${kebab(n)}: ${t.$value};${note(t)}`),
      ...Object.entries(tokens.motion.press).map(([n, t]) => `--motion-press-${n}: ${t.$value};${note(t)}`),
    ],
    ['/* Kính (sáng) */', ...glassLines],
    [
      '/* Khoảng cách và cỡ */',
      `--spacing-toolbar-group: ${tokens.spacing.toolbarGroup.$value};${note(tokens.spacing.toolbarGroup)}`,
      `--spacing-control: ${tokens.size.control.$value.web};${note(tokens.size.control)}`,
    ],
  ];
  return [
    '/* Sinh từ design/tokens/tokens.json bởi npm run tokens. Không sửa tay. */',
    ...groups.map((g) => g.join('\n')),
  ]
    .join('\n\n')
    .split('\n')
    .map((line) => (line ? `  ${line}` : ''))
    .join('\n');
}

// Thay phần giữa hai marker. Marker giữ nguyên, chạy lại vẫn ra cùng nội dung.
function spliceTheme(css, block) {
  const a = css.indexOf(START);
  const b = css.indexOf(END);
  if (a < 0 || b < a) throw new Error(`app/globals.css thiếu ${START} hoặc ${END} (đúng thứ tự)`);
  return `${css.slice(0, a + START.length)}\n${block}\n  ${css.slice(b)}`;
}

// google-* và --font-sans là khai báo viết tay trong @theme. Chỉ kiểm tra chúng khớp tokens.json.
function handWrittenMismatch(css, tokens, colors) {
  const want = [
    ...colors.filter((c) => c.web).map((c) => `--color-${c.name}: ${c.light};`),
    `--font-sans: ${cssFamily(tokens.font.sans.$value)};`,
  ];
  return want
    .filter((decl) => !css.includes(decl))
    .map((decl) => `app/globals.css thiếu hoặc lệch tokens.json: ${decl}`);
}

function swiftColor(value) {
  const c = parseColor(value);
  const hex = `0x${[c.r, c.g, c.b].map((n) => hex2(n)).join('').toUpperCase()}`;
  return c.a === 1 ? `.hex(${hex})` : `.hex(${hex}, alpha: ${c.a})`;
}

function swiftFile(tokens, colors) {
  const native = colors.filter((c) => !c.web);
  return [
    '// Generated by design/tokens/build.mjs. Không sửa tay: sửa tokens.json rồi chạy build.',
    '// Yêu cầu iOS 17+. Màu tự đổi theo chế độ sáng/tối của hệ thống.',
    '',
    'import SwiftUI',
    'import UIKit',
    '',
    'private extension UIColor {',
    '    static func hex(_ value: UInt32, alpha: CGFloat = 1) -> UIColor {',
    '        UIColor(',
    '            red: CGFloat((value >> 16) & 0xFF) / 255,',
    '            green: CGFloat((value >> 8) & 0xFF) / 255,',
    '            blue: CGFloat(value & 0xFF) / 255,',
    '            alpha: alpha',
    '        )',
    '    }',
    '}',
    '',
    'private extension Color {',
    '    init(light: UIColor, dark: UIColor) {',
    '        self.init(UIColor { traits in',
    '            traits.userInterfaceStyle == .dark ? dark : light',
    '        })',
    '    }',
    '}',
    '',
    'extension Color {',
    ...native.map(
      (c) =>
        `    static let alpha${pascal(c.name)} = Color(light: ${swiftColor(c.light)}, dark: ${swiftColor(c.dark)})`,
    ),
    '}',
    '',
    'enum AlphaRadius {',
    ...Object.entries(tokens.radius).map(
      ([n, t]) => `    static let ${camel(n)}: CGFloat = ${toPx(t.$value)}`,
    ),
    '}',
    '',
    '// Cỡ chữ map sang Dynamic Type của iOS, tự co giãn theo cài đặt trợ năng.',
    'enum AlphaFont {',
    ...Object.entries(tokens.text).map(([n, t]) => {
      const style = IOS_FONT[n];
      if (!style) throw new Error(`Chưa map text.${n} sang Dynamic Type`);
      return `    static var ${camel(n)}: Font { .${style} }`;
    }),
    '}',
    '',
    'enum AlphaMotion {',
    ...Object.entries(tokens.motion.spring).map(
      ([n, t]) =>
        `    static let ${camel(n)} = Animation.spring(response: ${t.$value.response}, dampingFraction: ${t.$value.dampingFraction})`,
    ),
    '}',
    '',
    'enum AlphaDuration {',
    ...Object.entries(tokens.motion.duration).map(
      ([n, t]) => `    static let ${camel(n)}: TimeInterval = ${ms(t.$value) / 1000}`,
    ),
    '}',
    '',
    'enum AlphaPress {',
    ...Object.entries(tokens.motion.press).map(([n, t]) => `    static let ${camel(n)}: CGFloat = ${t.$value}`),
    '}',
    '',
    'enum AlphaStagger {',
    ...Object.entries(tokens.motion.stagger).map(([n, t]) =>
      t.$type === 'duration'
        ? `    static let ${camel(n)}: TimeInterval = ${ms(t.$value) / 1000}`
        : `    static let ${camel(n)}: Int = ${t.$value}`,
    ),
    '}',
    '',
    'enum AlphaSize {',
    `    static let control: CGFloat = ${toPx(tokens.size.control.$value.app)}`,
    '}',
    '',
    'enum AlphaSpacing {',
    `    static let toolbarGroup: CGFloat = ${toPx(tokens.spacing.toolbarGroup.$value)}`,
    '}',
    '',
    'extension Color {',
    ...Object.entries(glassTokens(tokens)).flatMap(([v, g]) =>
      ['tint', 'rim', 'hairline', 'scrim'].map(
        (f) =>
          `    static let alphaGlass${pascal(v)}${pascal(f)} = Color(light: ${swiftColor(g.light[f])}, dark: ${swiftColor(g.dark[f])})`,
      ),
    ),
    '}',
    '',
  ].join('\n');
}

function tsColor(value) {
  const c = parseColor(value);
  if (c.a === 1) return `#${[c.r, c.g, c.b].map((n) => hex2(n)).join('')}`;
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${c.a})`;
}

const round2 = (n) => Math.round(n * 100) / 100;

// Lớp bóng đầu tiên của token sang shadow* của React Native. elevation là bóng Android (xấp xỉ blur / 4).
function rnShadow(value) {
  const m = /^(-?[\d.]+)(?:px)?\s+(-?[\d.]+)px\s+([\d.]+)px\s+(rgba?\([^)]*\))/.exec(String(value));
  if (!m) throw new Error(`Bóng không đọc được: ${value}`);
  const c = parseColor(m[4]);
  const blur = Number(m[3]);
  return {
    shadowColor: `#${[c.r, c.g, c.b].map((n) => hex2(n)).join('')}`,
    shadowOffset: { width: Number(m[1]), height: Number(m[2]) },
    shadowOpacity: c.a,
    shadowRadius: blur / 2,
    elevation: Math.round(blur / 4),
  };
}

function tsFile(tokens, colors) {
  const native = colors.filter((c) => !c.web);
  const side = (key) => native.map((c) => `    ${camel(c.name)}: "${tsColor(c[key])}",`);
  const type = Object.entries(tokens.text).map(([n, t]) => {
    const v = t.$value;
    const fontSize = toPx(v.fontSize);
    const lineHeight = toPx(v.lineHeight, fontSize);
    const letterSpacing = v.letterSpacing ? toPx(v.letterSpacing, fontSize) : 0;
    return `  ${camel(n)}: { fontSize: ${fontSize}, lineHeight: ${lineHeight}, letterSpacing: ${letterSpacing} },`;
  });
  const radius = Object.entries(tokens.radius).map(([n, t]) => `  ${camel(n)}: ${toPx(t.$value)},`);
  const ease = Object.entries(tokens.ease).map(([n, t]) => `  ${camel(n)}: [${t.$value.join(', ')}],`);
  const primaryFont = tokens.font.sans.$value[0];
  const spring = springTokens(tokens).map(
    (s) =>
      `    ${camel(s.name)}: { stiffness: ${round2(s.stiffness)}, damping: ${round2(s.damping)}, mass: 1, settleMs: ${s.settleMs} },`,
  );
  const duration = Object.entries(tokens.motion.duration).map(([n, t]) => `    ${camel(n)}: ${ms(t.$value)},`);
  const press = Object.entries(tokens.motion.press).map(([n, t]) => `    ${camel(n)}: ${t.$value},`);
  const stagger = Object.entries(tokens.motion.stagger).map(
    ([n, t]) => `    ${camel(n)}: ${t.$type === 'duration' ? ms(t.$value) : t.$value},`,
  );
  const glass = Object.entries(glassTokens(tokens)).flatMap(([n, g]) => [
    `  ${camel(n)}: {`,
    `    blur: ${g.blur},`,
    `    saturate: ${g.saturate},`,
    ...MODES.flatMap((mode) => [
      `    ${mode}: {`,
      ...Object.entries(g[mode]).map(([f, v]) => `      ${f}: "${tsColor(v)}",`),
      '    },',
    ]),
    '  },',
  ]);
  const sh = rnShadow(tokens.shadow.floating.$value);
  const haptic = Object.keys(tokens.haptic).map((n) => {
    const h = HAPTIC_EXPO[n];
    if (!h) throw new Error(`Chưa map haptic.${n} sang expo-haptics`);
    return `  ${camel(n)}: { ${Object.entries(h).map(([k, v]) => `${k}: "${v}"`).join(', ')} },`;
  });
  return [
    '// Generated by design/tokens/build.mjs. Không sửa tay: sửa tokens.json rồi chạy build.',
    '// Số là dp/pt. Màu là hex hoặc rgba(). Dùng cho React Native / Expo.',
    '',
    'export const colors = {',
    '  light: {',
    ...side('light'),
    '  },',
    '  dark: {',
    ...side('dark'),
    '  },',
    '} as const;',
    '',
    'export const type = {',
    ...type,
    '} as const;',
    '',
    'export const radius = {',
    ...radius,
    '} as const;',
    '',
    'export const ease = {',
    ...ease,
    '} as const;',
    '',
    'export const motion = {',
    '  spring: {',
    ...spring,
    '  },',
    '  duration: {',
    ...duration,
    '  },',
    '  press: {',
    ...press,
    '  },',
    '  stagger: {',
    ...stagger,
    '  },',
    '} as const;',
    '',
    'export const glass = {',
    ...glass,
    '} as const;',
    '',
    'export const shadow = {',
    '  floating: {',
    `    shadowColor: "${sh.shadowColor}",`,
    `    shadowOffset: { width: ${sh.shadowOffset.width}, height: ${sh.shadowOffset.height} },`,
    `    shadowOpacity: ${sh.shadowOpacity},`,
    `    shadowRadius: ${sh.shadowRadius},`,
    `    elevation: ${sh.elevation},`,
    '  },',
    '} as const;',
    '',
    'export const size = {',
    `  control: ${toPx(tokens.size.control.$value.app)},`,
    '} as const;',
    '',
    'export const spacing = {',
    `  toolbarGroup: ${toPx(tokens.spacing.toolbarGroup.$value)},`,
    '} as const;',
    '',
    'export const haptic = {',
    ...haptic,
    '} as const;',
    '',
    '// iOS dùng font hệ thống (SF Pro), không đặt fontFamily.',
    'export const fontFamily = {',
    `  android: "${primaryFont}",`,
    '} as const;',
    '',
  ].join('\n');
}

const isDir = (p) => stat(p).then((s) => s.isDirectory(), () => false);

async function main() {
  const tokens = JSON.parse(await readFile(SRC, 'utf8'));
  const colors = colorTokens(tokens);
  const rows = checkContrast(colors, glassTokens(tokens));
  const failed = rows.filter((r) => !r.pass);
  const css = await readFile(GLOBALS, 'utf8');
  const next = spliceTheme(css, themeBlock(tokens, colors));

  if (!CHECK) {
    await mkdir(OUT, { recursive: true });
    await writeFile(path.join(OUT, 'contrast-report.md'), contrastReport(rows));
  }

  const problems = [
    ...(failed.length > 0
      ? [
          `Tương phản không đạt: ${failed.length}/${rows.length} cặp.`,
          ...failed.map(
            (r) => `  - ${MODE_VI[r.mode]}: ${r.fg} trên ${r.bg} = ${r.ratio.toFixed(2)}:1 (cần ${r.min}:1)`,
          ),
        ]
      : []),
    ...handWrittenMismatch(css, tokens, colors),
  ];
  if (CHECK && next !== css) {
    problems.push('Khối tokens trong app/globals.css lệch tokens.json. Chạy: npm run tokens');
  }
  if (problems.length > 0) {
    process.stderr.write(`${problems.join('\n')}\n`);
    if (!CHECK) {
      process.stderr.write(
        'Chi tiết: out/contrast-report.md. Không ghi app/globals.css và out/ (trừ contrast-report.md).\n',
      );
    }
    process.exitCode = 1;
    return;
  }

  if (CHECK) {
    process.stdout.write(`OK: khối tokens khớp tokens.json, ${rows.length} cặp tương phản đạt.\n`);
    return;
  }

  await writeFile(GLOBALS, next);
  const generated = [
    ['AlphaTokens.swift', swiftFile(tokens, colors)],
    ['tokens.ts', tsFile(tokens, colors)],
  ];
  await Promise.all(generated.map(([f, body]) => writeFile(path.join(OUT, f), body)));
  // App dùng cùng bộ token. Chỉ ghi out/ của App, và chỉ khi repo App có mặt.
  const toApp = await isDir(APP_TOKENS);
  if (toApp) {
    const appOut = path.join(APP_TOKENS, 'out');
    await mkdir(appOut, { recursive: true });
    await Promise.all(generated.map(([f, body]) => writeFile(path.join(appOut, f), body)));
  }
  process.stdout.write(
    `OK: ${rows.length} cặp tương phản đạt. Đã ghi app/globals.css (khối tokens), out/AlphaTokens.swift, out/tokens.ts, out/contrast-report.md${toApp ? ', và out/ của App' : ''}\n`,
  );
}

main().catch((err) => {
  process.stderr.write(`${err.message}\n`);
  process.exitCode = 1;
});
