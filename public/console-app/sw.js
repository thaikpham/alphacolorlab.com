/* global self, caches, clients */
// Alpha Console offline cache, served as /console-app/sw.js with scope /console-app/. This file is a template:
// scripts/publish-web.mts fills in the BUILD_ID and PRECACHE constants of the exported copy. Only caches named
// alpha-console-* are pruned, so the root /sw.js of the site keeps its own cache.
const BUILD_ID = "0.9.4-a2300a3-e8973a6f";
const CACHE_PREFIX = "alpha-console-";
const CACHE_NAME = CACHE_PREFIX + BUILD_ID;
const SCOPE_PATH = "/console-app";
const SHELL = "/console-app/index.html";
const PRECACHE = ["/console-app/VERSION.json","/console-app/_expo/static/js/web/__common-757a33f3f9033b199596cb04d0f0684c.js","/console-app/_expo/static/js/web/__expo-metro-runtime-8c088df87a31e4e6accd81c554ec290d.js","/console-app/_expo/static/js/web/_layout-9bcb5e1fccd8e65e1c433d3f51177222.js","/console-app/_expo/static/js/web/backups-d1052738995c2eb63a04fd9362cb9579.js","/console-app/_expo/static/js/web/device-03fb04e9be753b18fa55b432312df008.js","/console-app/_expo/static/js/web/edit-b4e8b0c583645a174d86bda6a261f0d5.js","/console-app/_expo/static/js/web/entry-af6fe7eec1cc11f8fe50222b1da47302.js","/console-app/_expo/static/js/web/guide-9549bb1c0eada436ebabcab0f57f3ba3.js","/console-app/_expo/static/js/web/index-6e61ebe6217a22e53897117f00bc6422.js","/console-app/_expo/static/js/web/index-f44630f1a1ce4a837f7e42bd3ea67a5f.js","/console-app/_expo/static/js/web/intro-3b623146c0099ac4ebeca6ce4ce95081.js","/console-app/_expo/static/js/web/logs-727c818f0a48265117426a957f655594.js","/console-app/_expo/static/js/web/preview-cfe7c2b7836577ef1a912659fb85c417.js","/console-app/_expo/static/js/web/write-3cf58c4516d976c3ef9b9938d1a7556d.js","/console-app/assets/assets/scenes/night.35a29d98227d6032122be335d18c1b79.jpg","/console-app/assets/assets/scenes/portrait.f5292790abea092c1eb857e78aa9df7e.jpg","/console-app/assets/assets/scenes/street.458822cda117c2f05dfd8f3df2f1bba8.jpg","/console-app/assets/assets/scenes/sunset.d937c783c0c59d6c23617e0792545165.jpg","/console-app/assets/assets/v21/zv-e10-error-dark.8c32cff6fb69e6026d0fc8ac60a11956.png","/console-app/assets/assets/v21/zv-e10-error-light.99b138f74491d704fbaf0754e200a31d.png","/console-app/assets/assets/v21/zv-e10-ok-dark.da96a33607c309e162d82bf3c3442b4f.png","/console-app/assets/assets/v21/zv-e10-ok-light.5db21339fa62224909b61fb2f4fa49b6.png","/console-app/assets/assets/v21/zv-e10-waiting-dark.8ce2a8a59b3f49879100c0f6d3e42218.png","/console-app/assets/assets/v21/zv-e10-waiting-light.8f7a80c25e4ffe8cc00e647acc1f8774.png","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/100Thin/NotoSans_100Thin.52d74c81e361a9c83871d47fe86a3c59.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/100Thin_Italic/NotoSans_100Thin_Italic.a16fd39654ea16dc249af4623b1e05cb.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/200ExtraLight/NotoSans_200ExtraLight.b4dcd4a644afea0c03cc0aacd66105eb.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/200ExtraLight_Italic/NotoSans_200ExtraLight_Italic.e7842c55efb8a16943eabe63ad94a93b.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/300Light/NotoSans_300Light.1e81ec98e0668cbee241a1f0a0ab90ad.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/300Light_Italic/NotoSans_300Light_Italic.df8dedaaf9c464305f57eaad5d2a30f3.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/400Regular/NotoSans_400Regular.f46b08cc90d994b34b647ae24c46d504.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/400Regular_Italic/NotoSans_400Regular_Italic.a6d070775dd5e6bfff61870528c6248a.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/500Medium/NotoSans_500Medium.a1311858ffd88b69aa5eadafd8f5c164.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/500Medium_Italic/NotoSans_500Medium_Italic.c3df9f63939ae47a3f978d3fdfd8ed8b.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/600SemiBold/NotoSans_600SemiBold.f5a1e1476234ba356911d9b4e287e30d.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/600SemiBold_Italic/NotoSans_600SemiBold_Italic.69f9af3b328aa8557b3c81df5ccaece6.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/700Bold/NotoSans_700Bold.28c191ce33ca36e0f75106491846de68.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/700Bold_Italic/NotoSans_700Bold_Italic.5081347d3b3098e341b011b704cd4d67.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/800ExtraBold/NotoSans_800ExtraBold.6d20a0d666df4e4ed72c2f666a974ea0.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/800ExtraBold_Italic/NotoSans_800ExtraBold_Italic.cb45ddbeb7ca5b0c1934ce48f8a3767b.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/900Black/NotoSans_900Black.a45b4647b217a27f7eb0db1f4a4a2421.ttf","/console-app/assets/node_modules/@expo-google-fonts/noto-sans/900Black_Italic/NotoSans_900Black_Italic.13ac991d429a2ca6be9451e38a5079cd.ttf","/console-app/assets/node_modules/expo-router/assets/arrow_down.017bc6ba3fc25503e5eb5e53826d48a8.png","/console-app/assets/node_modules/expo-router/assets/error.d1ea1496f9057eb392d5bbf3732a61b7.png","/console-app/assets/node_modules/expo-router/assets/file.19eeb73b9593a38f8e9f418337fc7d10.png","/console-app/assets/node_modules/expo-router/assets/forward.d8b800c443b8972542883e0b9de2bdc6.png","/console-app/assets/node_modules/expo-router/assets/pkg.ab19f4cbc543357183a20571f68380a3.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@2x.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@3x.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@4x.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@2x.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@3x.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@4x.png","/console-app/assets/node_modules/expo-router/assets/react-navigation/elements/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png","/console-app/assets/node_modules/expo-router/assets/sitemap.412dd9275b6b48ad28f5e3d81bb1f626.png","/console-app/assets/node_modules/expo-router/assets/unmatched.20e71bdf79e3a97bf55fd9e164041578.png","/console-app/icons/apple-touch-icon.png","/console-app/icons/icon-192.png","/console-app/icons/icon-512-maskable.png","/console-app/icons/icon-512.png","/console-app/index.html","/console-app/manifest.webmanifest","/console-app/metadata.json"];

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
