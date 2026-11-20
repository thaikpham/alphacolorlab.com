/* global self, caches, clients */
// Alpha Console offline cache, served as /console-app/sw.js with scope /console-app/. This file is a template:
// scripts/publish-web.mts fills in the BUILD_ID and PRECACHE constants of the exported copy. Only caches named
// alpha-console-* are pruned, so the root /sw.js of the site keeps its own cache.
const BUILD_ID = "0.9.2-c51f313-e8973a6f";
const CACHE_PREFIX = "alpha-console-";
const CACHE_NAME = CACHE_PREFIX + BUILD_ID;
const SCOPE_PATH = "/console-app";
const SHELL = "/console-app/index.html";
const PRECACHE = ["/console-app/VERSION.json","/console-app/_expo/static/js/web/__common-9ed03c1b3bfba5828550110cc096b9be.js","/console-app/_expo/static/js/web/__expo-metro-runtime-8c088df87a31e4e6accd81c554ec290d.js","/console-app/_expo/static/js/web/_layout-712e7d811b0af981888e345a82045ea2.js","/console-app/_expo/static/js/web/access-cba61a967df7ed75e1b9c780ef8f7fcd.js","/console-app/_expo/static/js/web/backups-83adb2d8c402b1a2e6edb47a98de3982.js","/console-app/_expo/static/js/web/device-841cd590ff43691b89f42e56920d1c23.js","/console-app/_expo/static/js/web/edit-593bea09ab2d866fa254f96fdc0d9fe6.js","/console-app/_expo/static/js/web/entry-663b17c40f94c9b4391b4f66a7abf71c.js","/console-app/_expo/static/js/web/guide-416348fe14c832df12a314e9ad1f6788.js","/console-app/_expo/static/js/web/index-8f8d5543f8e976c36b8b25ff588ac2e8.js","/console-app/_expo/static/js/web/index-c8ba6781f671c9ab5a46316927ebc4a4.js","/console-app/_expo/static/js/web/intro-3809fa9e88252049155518846c37f087.js","/console-app/_expo/static/js/web/logs-d5097ed2cc1cc902c8de37a1f8c5fafa.js","/console-app/_expo/static/js/web/preview-4c7506a9155bc341874ecd7ee11faabf.js","/console-app/_expo/static/js/web/write-3681057cf209a4de9353909cc8a398fe.js","/console-app/assets/assets/scenes/night.35a29d98227d6032122be335d18c1b79.jpg","/console-app/assets/assets/scenes/portrait.f5292790abea092c1eb857e78aa9df7e.jpg","/console-app/assets/assets/scenes/street.458822cda117c2f05dfd8f3df2f1bba8.jpg","/console-app/assets/assets/scenes/sunset.d937c783c0c59d6c23617e0792545165.jpg","/console-app/assets/node_modules/expo-router/assets/arrow_down.017bc6ba3fc25503e5eb5e53826d48a8.png","/console-app/assets/node_modules/expo-router/assets/error.d1ea1496f9057eb392d5bbf3732a61b7.png","/console-app/assets/node_modules/expo-router/assets/file.19eeb73b9593a38f8e9f418337fc7d10.png","/console-app/assets/node_modules/expo-router/assets/forward.d8b800c443b8972542883e0b9de2bdc6.png","/console-app/assets/node_modules/expo-router/assets/pkg.ab19f4cbc543357183a20571f68380a3.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@2x.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@3x.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@4x.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@2x.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@3x.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@4x.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png","/console-app/assets/node_modules/expo-router/assets/sitemap.412dd9275b6b48ad28f5e3d81bb1f626.png","/console-app/assets/node_modules/expo-router/assets/unmatched.20e71bdf79e3a97bf55fd9e164041578.png","/console-app/icons/apple-touch-icon.png","/console-app/icons/icon-192.png","/console-app/icons/icon-512-maskable.png","/console-app/icons/icon-512.png","/console-app/index.html","/console-app/manifest.webmanifest","/console-app/metadata.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map((name) => caches.delete(name))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname !== SCOPE_PATH && !url.pathname.startsWith(SCOPE_PATH + "/")) return;

  // Pages: network first, so a new deploy shows at once. Offline, every /console-app route gets the cached shell.
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(event, request));
    return;
  }
  // Hashed bundles and other exported assets: cache first.
  event.respondWith(cacheFirst(event, request));
});

async function networkFirst(event, request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok) event.waitUntil(cache.put(SHELL, response.clone()));
    return response;
  } catch {
    const shell = await cache.match(SHELL);
    return shell || Response.error();
  }
}

async function cacheFirst(event, request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) event.waitUntil(cache.put(request, response.clone()));
  return response;
}
