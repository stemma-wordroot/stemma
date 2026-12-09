// Stemma extension: asks the Stemma server for a word's card and keeps a copy,
// so a word is only ever fetched once on this computer.
importScripts("presets.js");
const API = "https://kemqgcslfjipqiswuvrf.supabase.co/functions/v1/stemma";
const KEEP = 300; // cards kept on this computer

const norm = w => String(w || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

async function explain(raw) {
  const w = norm(raw);
  if (!/^[a-z][a-z' -]{0,59}$/.test(w)) return { error: "notword" };
  const { cards = {}, order = [] } = await chrome.storage.local.get(["cards", "order"]);
  const remember = async () => { const o = order.filter(x => x !== w); o.push(w); await chrome.storage.local.set({ order: o }); };
  if (cards[w]) { await remember(); return { card: cards[w] }; }
  if (self.STEMMA_PRESETS[w]) { cards[w] = self.STEMMA_PRESETS[w]; await chrome.storage.local.set({ cards }); await remember(); return { card: cards[w] }; }
  let r;
  try {
    r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type: "explain", word: w }) });
  } catch (e) { return { error: "offline" }; }
  if (r.status === 429) { let why = ""; try { why = (await r.json()).reason; } catch (e) {} return { error: "limit", why }; }
  if (!r.ok) return { error: r.status === 403 ? "blocked" : "server" };
  let d; try { d = await r.json(); } catch (e) { return { error: "server" }; }
  if (!d || d.error || !Array.isArray(d.parts) || !d.parts.length) return { error: "notfound" };
  cards[w] = d;
  const o = order.filter(x => x !== w); o.push(w);
  while (o.length > KEEP) delete cards[o.shift()];
  await chrome.storage.local.set({ cards, order: o });
  return { card: d };
}

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg && msg.type === "explain") { explain(msg.word).then(reply); return true; }
});

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  const s = await chrome.storage.local.get(["dbl", "ko"]);
  if (s.dbl === undefined) await chrome.storage.local.set({ dbl: true });
  if (s.ko === undefined) {
    const kr = (navigator.languages || []).some(l => /^ko\b/i.test(l));
    await chrome.storage.local.set({ ko: kr });
  }
  if (reason === "install") chrome.tabs.create({ url: "welcome.html" });
});
