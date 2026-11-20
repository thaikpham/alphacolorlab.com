// public/console-app (the exported app) must be built from the current app core: the sha256 of the core files listed in
// lib/app-core/sync-files.json must equal coreHash in public/console-app/VERSION.json. Stale build: npm run sync in App.Alphacolorlab.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SYNC_FILES = join(ROOT, "lib/app-core/sync-files.json");
const VERSION_FILE = join(ROOT, "public/console-app/VERSION.json");
const STALE = "Console web lỗi thời: chạy `npm run sync` trong App.Alphacolorlab";
const SKIP = new Set(["MANIFEST.json", "package.json"]);

// Same algorithm as scripts/publish-web.mts in App.Alphacolorlab: sha256 over relPath, NUL, bytes, NUL, sorted by relPath.
function coreHash(): string {
  const files = (JSON.parse(readFileSync(SYNC_FILES, "utf8")).files as string[]).filter((rel) => !SKIP.has(rel)).sort();
  const hash = createHash("sha256");
  for (const rel of files) {
    hash.update(rel);
    hash.update("\0");
    hash.update(readFileSync(join(ROOT, rel)));
    hash.update("\0");
  }
  return hash.digest("hex");
}

test("public/console-app is built from the current app core (VERSION.json coreHash)", () => {
  assert.ok(existsSync(VERSION_FILE), STALE);
  const version = JSON.parse(readFileSync(VERSION_FILE, "utf8")) as { coreHash?: string };
  assert.equal(coreHash(), version.coreHash, STALE);
});
