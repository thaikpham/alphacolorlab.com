import release from '../../data/app-release.json' with { type: 'json' }

// Bản Android mới nhất cho app (Alpha Console kiểm khi mở app để báo cập nhật, src/update/ của App).
// Lấy từ data/app-release.json lúc build (npm run release:android ghi file đó), nên phải deploy sau mỗi lần phát hành.
// Prerendered at build: nothing here reads request data (Cache Components).
export async function GET() {
  const { version, versionCode, minSdk, updatedAt } = release.android
  return Response.json({ android: { version, versionCode, minSdk, updatedAt, download: '/tai-app/android.apk' } })
}
