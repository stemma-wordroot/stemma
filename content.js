// Double-click an English word on any page → a Stemma card appears under it.
(() => {
  if (window.__stemmaLoaded) return; window.__stemmaLoaded = true;
  const { CSS, render, norm } = window.StemmaCard;
  let host = null, shadow = null, slot = null, current = "", anchor = null;

  // brand fonts under their own names, so the page's own fonts are never touched
  try {
    [["Stemma Inter", "fonts/inter-latin.woff2", "200 800"], ["Stemma Manrope", "fonts/manrope-latin.woff2", "200 800"]].forEach(([n, f, w]) => {
      const ff = new FontFace(n, `url(${chrome.runtime.getURL(f)})`, { weight: w, display: "swap" });
      ff.load().then(x => document.fonts.add(x)).catch(() => {});
    });
  } catch (e) {}

  function ensure() {
    if (host && host.isConnected) return;
    host = document.createElement("stemma-card");
    host.style.cssText = "position:absolute;z-index:2147483647;top:0;left:0;display:block;margin:0;padding:0;";
    shadow = host.attachShadow({ mode: "closed" });
    const st = document.createElement("style"); st.textContent = CSS; shadow.append(st);
    slot = document.createElement("div"); shadow.append(slot);
    document.documentElement.append(host);
  }
  function close() { if (host) host.remove(); host = null; current = ""; anchor = null; }

  function place() {
    if (!host || !anchor) return;
    const w = Math.min(340, innerWidth - 16), h = host.getBoundingClientRect().height || 200;
    let left = Math.min(Math.max(8, anchor.left + anchor.width / 2 - w / 2), innerWidth - w - 8);
    let top = anchor.bottom + 10;
    if (top + h > innerHeight - 8 && anchor.top - h - 10 > 8) top = anchor.top - h - 10; // flip above if no room below
    // page coordinates, so the card stays next to its word while you scroll
    host.style.left = (left + scrollX) + "px"; host.style.top = (Math.max(8, top) + scrollY) + "px";
  }

  async function show(word, rect) {
    ensure(); current = word; anchor = rect;
    const s = await chrome.storage.local.get(["ko", "hj", "saved"]);
    const opts = st => ({
      ko: !!s.ko, hanja: s.hj ?? !!s.ko, saved: (s.saved || []).includes(norm(word)), onClose: close,
      onSave: async w => {
        const { saved = [] } = await chrome.storage.local.get("saved");
        const i = saved.indexOf(w); if (i >= 0) saved.splice(i, 1); else saved.unshift(w);
        await chrome.storage.local.set({ saved: saved.slice(0, 500) }); s.saved = saved; draw(st);
      }
    });
    const draw = st => { if (current !== word) return; render(slot, st, opts(st)); place(); };
    draw({ loading: true, word });
    let res;
    try { res = await chrome.runtime.sendMessage({ type: "explain", word }); }
    catch (e) { res = { error: "server" }; } // extension was updated: page needs a reload
    if (!res) res = { error: "server" };
    draw(res.card ? { card: res.card, word } : { error: res.error, why: res.why, word });
  }

  document.addEventListener("dblclick", async e => {
    if (host && e.composedPath().includes(host)) return;
    const t = e.target;
    if (t && t.closest && t.closest("input,textarea,select,[contenteditable=''],[contenteditable='true']")) return;
    let on = true;
    try { on = (await chrome.storage.local.get("dbl")).dbl !== false; } catch (err) { return; }
    if (!on) return;
    const sel = getSelection(); if (!sel || sel.rangeCount === 0) return;
    const raw = sel.toString().trim().replace(/[’]/g, "'").replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "");
    if (!/^[A-Za-z][A-Za-z'-]{1,40}$/.test(raw)) return;
    const r = sel.getRangeAt(0).getBoundingClientRect();
    show(raw.toLowerCase(), { left: r.left, top: r.top, bottom: r.bottom, width: r.width });
  }, true);

  document.addEventListener("mousedown", e => { if (host && !e.composedPath().includes(host)) close(); }, true);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && host) close(); }, true);
  addEventListener("resize", () => { if (host) close(); });
})();
