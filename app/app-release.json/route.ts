import release from '../../data/app-release.json' with { type: 'json' }

// App Android đã cài (dự án riêng, thaikpham/app.alphaconsole) hỏi bản mới qua đường dẫn này. Không có link nào trên giao diện.
// Lấy từ data/app-release.json lúc build, nên phát hành bản app mới thì sửa file đó rồi deploy web.
// Prerendered at build: nothing here reads request data (Cache Components).
export async function GET() {
  const { version, versionCode, minSdk, updatedAt } = release.android
  return Response.json({ android: { version, versionCode, minSdk, updatedAt, download: '/tai-app/android.apk' } })
}
