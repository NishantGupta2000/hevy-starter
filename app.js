function show(id, text, state) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = state || "";
}

show("page", "Yes", "ok");

const installed = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
show("installed", installed ? "Yes" : "Not yet", installed ? "ok" : "");

fetch("/api/health", { cache: "no-store" })
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((d) => {
    show("server", "Yes", "ok");
    show("keys", d.hevyKeysAdded ? "Yes" : "Not yet", d.hevyKeysAdded ? "ok" : "");
  })
  .catch(() => {
    show("server", "No", "bad");
    show("keys", "Unknown");
  });

const uri = location.origin + "/oauth/callback";
document.getElementById("uri").textContent = uri;
document.getElementById("copy").addEventListener("click", async (e) => {
  try {
    await navigator.clipboard.writeText(uri);
    e.target.textContent = "Copied";
  } catch {
    e.target.textContent = "Press and hold the address to copy it";
  }
});

if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
