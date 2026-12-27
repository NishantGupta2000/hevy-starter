// Shows a short message when the phone is offline. Nothing else is stored.
const OFFLINE = "<!DOCTYPE html><meta name=viewport content='width=device-width'><body style='background:#eef1f2;color:#18222d;font:17px sans-serif;padding:48px 24px'><h1>You are offline</h1><p>Connect to the internet and open the app again.</p>";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE, { headers: { "Content-Type": "text/html" } })));
});
