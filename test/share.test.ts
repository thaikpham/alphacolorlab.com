import { test } from "node:test";
import assert from "node:assert/strict";
import { shareLinks } from "../lib/share.ts";

test("share: Facebook and Threads links carry the page URL", () => {
  const l = shareLinks("https://example.test/blog/bo-cuc", "Bố cục");
  assert.equal(l.facebook, "https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fexample.test%2Fblog%2Fbo-cuc");
  assert.ok(l.threads.startsWith("https://www.threads.com/intent/post?text=") && l.threads.includes(encodeURIComponent("https://example.test/blog/bo-cuc")));
});
