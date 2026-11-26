#!/usr/bin/env node
// Sinh QR tĩnh (SVG) cho mục tải app. Chạy: npm run qr. Chỉ chạy lúc build, không vào bundle client.
// Màu lấy từ design/tokens/tokens.json (light): label cho ô tối, card cho nền.
import { mkdirSync, writeFileSync } from "node:fs";
import * as QRCode from "qrcode";
import { SITE_URL } from "../lib/site.ts";

const DARK = "#0b0d12";
const LIGHT = "#ffffff";

const base = SITE_URL.replace(/\/+$/, "");
const OUT_DIR = new URL("../public/qr/", import.meta.url);

const targets = [
  // Android: tải thẳng APK (chuyển hướng tới bản mới nhất trong next.config.ts), không qua trang web.
  { file: "android.svg", url: `${base}/tai-app/android.apk` },
  // iOS chưa có App Store: mở thẳng app web (Alpha Console), không qua trang tải.
  { file: "ios.svg", url: `${base}/console-app` },
];

mkdirSync(OUT_DIR, { recursive: true });
for (const { file, url } of targets) {
  const svg = await QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: { dark: DARK, light: LIGHT },
  });
  writeFileSync(new URL(file, OUT_DIR), svg);
  console.log(`${file}  ${url}`);
}
