// A complete, user-requested release snapshot. Ordinary online play never
// installs a pack. The cache pointer is published only after every file checks.
const scope = new URL(self.registration.scope);
const prefix = "bvn33-offline:" + scope.pathname + ":";
const inventoryURL = new URL("offline-inventory.json", scope);
const shellURL = new URL("offline-shell.txt", scope);
const markerURL = new URL("offline-installed", scope);
const digestPattern = /^[0-9a-f]{64}$/;
let running = false;
let statePromise;
const clientPins = new Map();
const releaseFrom = html => /<meta name="bvn-release" content="([0-9a-f]{64})">/.exec(html)?.[1];

const digest = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
  byte => byte.toString(16).padStart(2, "0")).join("");
const keyFor = path => new URL(path === "index.html" ? "" : path, scope).href;
const types = {
  html: ["text/plain"], css: ["text/css"], mjs: ["text/javascript", "application/javascript"],
  json: ["application/json"], png: ["image/png"], webp: ["image/webp"], jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"], mp3: ["audio/mpeg"], wav: ["audio/wav", "audio/x-wav", "audio/wave", "audio/vnd.wave"],
};

async function loadState() {
  const meta = await caches.open(prefix + "meta");
  const response = await meta.match(markerURL.href);
  if (!response) return null;
  const record = await response.json();
  if (!digestPattern.test(record.version) || !Array.isArray(record.keys)) return null;
  const cache = await caches.open(prefix + record.version);
  const keys = new Set(record.keys);
  if (!keys.has(scope.href) || (await cache.keys()).length !== keys.size || !await cache.match(scope.href)) return null;
  return { cache, keys, version: record.version, release: record.release, bytes: record.bytes };
}

function installed() {
  return statePromise ??= loadState().catch(() => null);
}

async function readInventory(signal) {
  const response = await fetch(inventoryURL, { cache: "no-store", signal, mode: "same-origin",
    credentials: "omit", redirect: "error" });
  if (response.status !== 200 || response.url !== inventoryURL.href ||
      response.headers.get("content-type")?.split(";")[0] !== "application/json") throw Error("Inventory unavailable");
  const pack = await response.json();
  if (!digestPattern.test(pack.version) || !digestPattern.test(pack.release) || !Array.isArray(pack.entries) ||
      pack.entries.length < 1 || pack.entries.length > 6000) throw Error("Inventory format");
  const keys = new Set();
  let size = 0;
  for (const row of pack.entries) {
    const { path, sha256, bytes } = row;
    if (typeof path !== "string" || !digestPattern.test(sha256) ||
        !Number.isSafeInteger(bytes) || bytes < 1 || bytes > 25 * 1024 * 1024) throw Error("Inventory row");
    const [name, query, extra] = path.split("?");
    if (extra !== undefined || !/^(?:(?:core|original-assets)\/)?[a-zA-Z0-9_-][a-zA-Z0-9_./-]*\.(?:html|css|mjs|json|png|webp|jpe?g|mp3|wav)$/.test(name) ||
        !name.split("/").every(part => part && part !== "." && part !== "..") ||
        name === "offline-worker.mjs" || name === "offline-inventory.json") throw Error("Inventory path");
    if (query !== undefined && (!/^original-assets\/stock-title-menu\/(?:enter|opener|title-hold|menu-hold)-\d+\.(?:png|webp)$/.test(name) ||
        query !== "sha256=" + sha256)) throw Error("Inventory query");
    const key = keyFor(path);
    if (keys.has(key)) throw Error("Duplicate inventory path");
    keys.add(key);
    size += bytes;
  }
  if (!keys.has(scope.href) || pack.bytes !== size || size > 500 * 1024 * 1024 ||
      await digest(new TextEncoder().encode(JSON.stringify(pack.entries))) !== pack.version) throw Error("Inventory digest");
  return { ...pack, keys };
}

// Include the body, not only response headers. Reading a clone to completion
// leaves the network Response (and its URL/MIME) intact for CacheStorage.
async function boundedRead(read) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);
  try { return await read(controller.signal); }
  finally { clearTimeout(timeout); }
}

async function checkedResponse(url, row, cache, signal) {
  const isShell = row.path === "index.html";
  const actualURL = isShell ? shellURL.href : url;
  const response = await fetch(actualURL, { cache, signal, mode: "same-origin",
    credentials: "omit", redirect: "error" });
  const extension = row.path.split("?")[0].split(".").at(-1);
  const mime = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (response.status !== 200 || response.url !== actualURL || !types[extension]?.includes(mime) ||
      response.headers.has("cf-mitigated") || response.headers.get("vary")?.trim() === "*") throw Error("Unexpected response");
  const body = await response.clone().arrayBuffer();
  if (body.byteLength !== row.bytes || await digest(body) !== row.sha256) throw Error("Asset bytes changed");
  // The authored shell is served without live provider markup only for
  // an offline navigation. Online HTTP responses are never replaced.
  return isShell ? new Response(body, { headers: { "Content-Type": "text/html; charset=utf-8" } }) : response;
}

async function stage(post) {
  const pack = await boundedRead(readInventory);
  const cacheName = prefix + pack.version;
  const cache = await caches.open(cacheName);
  let cursor = 0, done = 0, bytesDone = 0, failure;
  const report = () => post({ type: "progress", done, total: pack.entries.length, bytesDone, bytes: pack.bytes });
  report();
  const lane = async () => {
    while (!failure && cursor < pack.entries.length) {
      const row = pack.entries[cursor++];
      const key = keyFor(row.path);
      try {
        // Stage entries are inserted only after validation; re-use them after
        // an interrupted download of this exact version.
        if (!await cache.match(key)) {
          const read = cacheMode => boundedRead(signal => checkedResponse(key, row, cacheMode, signal));
          const response = await read("force-cache").catch(() => read("reload"));
          await cache.put(key, response);
        }
        done++;
        bytesDone += row.bytes;
        if (done % 8 === 0 || done === pack.entries.length) report();
      } catch (error) { failure ??= error; }
    }
  };
  await Promise.all(Array.from({ length: 5 }, lane));
  if (failure) {
    if (failure.name === "QuotaExceededError") await caches.delete(cacheName);
    throw failure;
  }
  if (done !== pack.entries.length) throw Error("Incomplete snapshot");
  const shell = await cache.match(scope.href);
  if (releaseFrom(await shell.text()) !== pack.release) throw Error("Shell release mismatch");
  const meta = await caches.open(prefix + "meta");
  await meta.put(markerURL.href, new Response(JSON.stringify({
    version: pack.version, release: pack.release, keys: [...pack.keys], bytes: pack.bytes,
  })));
  statePromise = Promise.resolve({ cache, keys: pack.keys, version: pack.version, release: pack.release, bytes: pack.bytes });
}

async function clearPack() {
  const meta = await caches.open(prefix + "meta");
  await meta.delete(markerURL.href);
  statePromise = Promise.resolve(null);
  clientPins.clear();
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix) && name !== prefix + "meta") await caches.delete(name);
  }
}

self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("message", event => {
  const { type } = event.data ?? {};
  const port = event.ports[0];
  if (!port || !event.source?.url?.startsWith(scope.href) ||
      !["status", "download", "clear"].includes(type)) return;
  const post = value => { try { port.postMessage(value); } catch {} };
  const status = async () => {
    const state = await installed();
    post({ type: "status", ready: !!state, bytes: state?.bytes });
  };
  if (type === "status") return event.waitUntil(status());
  if (running) return post({ type: "error", reason: "busy" });
  running = true;
  event.waitUntil((async () => {
    if (type === "download") {
      if (!await installed()) await stage(post);
      await status();
    } else {
      await clearPack();
      post({ type: "cleared" });
    }
  })().catch(error => post({ type: "error", reason: error?.name === "QuotaExceededError" ? "quota" : "network" }))
    .finally(() => { running = false; }));
});

// CacheStorage survives ordinary service-worker termination. A pin refers to
// a single resulting Document (not its tab or URL). Unknown clients stay live.
// Only this worker's own per-document store is touched.
const clientKey = id => new URL("offline-client/" + encodeURIComponent(id), scope).href;
async function pinDocument(id, version) {
  if (!id) return;
  const store = await caches.open(prefix + "clients");
  if (version) await store.put(clientKey(id), new Response(version));
  else await store.delete(clientKey(id));
  clientPins.set(id, version);
}
async function pinnedVersion(id) {
  if (!id) return null;
  if (!clientPins.has(id)) {
    const store = await caches.open(prefix + "clients");
    const response = await store.match(clientKey(id));
    clientPins.set(id, response ? await response.text() : null);
  }
  return clientPins.get(id);
}

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== scope.origin ||
      !url.pathname.startsWith(scope.pathname) ||
      (request.mode === "navigate" && (url.pathname !== scope.pathname || url.search))) return;
  event.respondWith((async () => {
    if (request.mode === "navigate") {
      let live;
      try { live = await fetch(request); }
      catch (error) {
        const state = await installed();
        const shell = await state?.cache.match(scope.href);
        if (shell && event.resultingClientId) {
          await pinDocument(event.resultingClientId, state.version);
          return shell;
        }
        throw error;
      }
      // A challenge, redirect, HTTP error, unmarked page or newer release
      // must never inherit an older snapshot. Return the live Response intact.
      try {
        const state = await installed();
        if (state) {
          const eligible = state.release && live.status === 200 && live.url === scope.href &&
            !live.redirected && !live.headers.has("cf-mitigated") &&
            live.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "text/html" &&
            releaseFrom(await live.clone().text()) === state.release;
          await pinDocument(event.resultingClientId, eligible ? state.version : null);
        }
      } catch { /* Snapshot bookkeeping must not block an online navigation. */ }
      return live;
    }
    const state = await installed();
    if (!state?.keys.has(url.href) || await pinnedVersion(event.clientId) !== state.version) return fetch(request);
    // No silent mix with a newer deployment if part of an installed pack is lost.
    return await state.cache.match(url.href) ?? new Response("Offline pack incomplete", { status: 503 });
  })());
});
