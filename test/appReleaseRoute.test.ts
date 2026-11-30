// /app-release.json: the app compares android.versionCode with its own build to show "Có bản mới".
import { test } from 'node:test'
import assert from 'node:assert/strict'
import release from '../data/app-release.json' with { type: 'json' }
import { GET } from '../app/app-release.json/route.ts'

test('app-release.json serves the current android release', async () => {
  const body = await (await GET()).json()
  assert.equal(body.android.version, release.android.version)
  assert.equal(body.android.versionCode, release.android.versionCode)
  assert.ok(Number.isInteger(body.android.versionCode) && body.android.versionCode > 0)
  assert.equal(body.android.download, '/tai-app/android.apk')
})
