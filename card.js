// Draws a Stemma word card. Shared by the on-page card (content.js) and the toolbar popup.
(() => {
  const SITE = "https://stemmaroots.com/";
  const TYPES = ["prefix", "root", "suffix", "link"];
  const txt = v => (typeof v === "string" ? v : "");
  const typ = t => (TYPES.includes(t) ? t : "root");
  const clean = v => txt(v).toLowerCase().replace(/[^a-z]/g, "");
  const norm = w => txt(w).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

  // same repair as the app: pieces must spell the word, or we show no split
  function fixParts(d) {
    const w = clean(d.word), ps = (Array.isArray(d.parts) ? d.parts : []).filter(p => p && clean(p.text));
    if (!w || !ps.length) return false;
    if (ps.map(p => clean(p.text)).join("") === w) { d.parts = ps; return true; }
    let pos = 0, out = [];
    for (const p of ps) {
      const t = clean(p.text);
      if (w.startsWith(t, pos)) { out.push(p); pos += t.length; }
      else if (typ(p.type) === "link") continue;
      else if (t.length > 1 && w.startsWith(t.slice(1), pos)) { out.push({ ...p, text: txt(p.text).slice(1) }); pos += t.length - 1; }
      else { out = null; break; }
    }
    if (out && pos === w.length) { d.parts = out; return true; }
    return false;
  }

  const CSS = `
:host{all:initial}
.sc{--bg:#fff;--ink:#141414;--mute:#5f6570;--line:#e9ebef;--wash:#f4f4f2;--prefix:#1E6B52;--root:#B4532A;--suffix:#3B3A8C;--link:#8a909a;--acc:#1E6B52;--err:#b3261e;
  box-sizing:border-box;width:340px;max-width:calc(100vw - 16px);background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:16px;
  box-shadow:0 10px 30px rgba(0,0,0,.12),0 2px 6px rgba(0,0,0,.06);padding:16px 18px 14px;font:14px/1.5 "Stemma Inter",Inter,system-ui,-apple-system,"Segoe UI","Apple SD Gothic Neo","Malgun Gothic",sans-serif;
  text-align:left;letter-spacing:normal;word-spacing:normal;text-transform:none;-webkit-font-smoothing:antialiased}
.sc.flat{width:100%;max-width:none;border:0;box-shadow:none;border-radius:0;padding:0;background:transparent}
@media (prefers-color-scheme:dark){.sc{--bg:#16191c;--ink:#eceef2;--mute:#9aa1ac;--line:#2a2f36;--wash:#1f2328;--prefix:#5FC39A;--root:#F08C5C;--suffix:#A3A2F2;--link:#7c838e;--acc:#5FC39A;--err:#ff8a80}}
.sc *{box-sizing:border-box}
.meta{color:var(--mute);font-size:12px;margin:0 0 4px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.pill{font-size:11px;padding:1px 7px;border-radius:9px;background:var(--wash);color:var(--mute)}
.w{font:700 30px/1.15 "Stemma Manrope",Manrope,"Stemma Inter",system-ui,sans-serif;margin:0 0 12px;word-break:break-word}
.w span{display:inline-block;padding-bottom:8px;background:linear-gradient(var(--c),var(--c)) center bottom/calc(100% - 4px) 4px no-repeat}
.w span:first-child{background-position:left bottom}.w span:last-child{background-position:right bottom}
.prefix{--c:var(--prefix)}.root{--c:var(--root)}.suffix{--c:var(--suffix)}.link{--c:var(--link)}
.rows{margin:0 0 10px;padding:0;list-style:none}
.rows li{display:flex;gap:10px;padding:3px 0}
.rows b{min-width:64px;color:var(--c);font:700 14px "Stemma Manrope",Manrope,system-ui,sans-serif}
.rows small{color:var(--mute);margin-left:6px}
.rows .k{display:block;color:var(--mute);font-size:12.5px}
.lit{font-weight:600;margin:0 0 6px}
.gist{margin:0 0 4px}
.ko{color:var(--mute);margin:0 0 6px}
.hj{margin:10px 0 0;padding:10px 12px 8px;border:1px solid var(--line);border-radius:10px}
.hj h4{margin:0;font:600 11px "Stemma Inter",system-ui,sans-serif;letter-spacing:.04em;color:var(--mute)}
.hjr{display:flex;flex-wrap:wrap;gap:4px 14px;margin:6px 0 6px}
.hc{display:flex;flex-direction:column;align-items:center;min-width:40px;text-align:center}
.hc b{font:500 26px/1.15 "Noto Serif KR","Noto Serif CJK KR","Apple SD Gothic Neo",AppleMyungjo,Batang,serif;border-bottom:3px solid var(--c);padding:0 4px 3px}
.hc span{font-size:11px;color:var(--mute);margin-top:4px;white-space:nowrap}
.hc i{font-style:normal;font-size:11px;font-weight:700;color:var(--c)}
.hc.none{--c:var(--line)}
.hjw{margin:0;font-size:13px}.hjw b{font-weight:700;margin-right:6px}
.hjn{margin:2px 0 0;font-size:12.5px;color:var(--mute)}
.hook{margin:10px 0 0;padding:10px 12px;border-radius:10px;background:var(--wash);font-size:13px}
.hook b{display:block;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--mute);margin-bottom:2px}
.note{color:var(--mute);margin:0}
.err{color:var(--err);margin:0}
.bar{display:flex;gap:8px;align-items:center;margin-top:12px}
.bar button,.bar a{all:unset;cursor:pointer;font:600 13px "Stemma Inter",system-ui,sans-serif;padding:7px 12px;border-radius:16px;background:var(--wash);color:var(--ink)}
.bar a.go{background:var(--ink);color:var(--bg)}
.bar .x{margin-left:auto;padding:4px 8px;background:none;color:var(--mute);font-size:16px;line-height:1}
.bar button:focus-visible,.bar a:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.skel{height:30px;width:60%;border-radius:8px;background:var(--wash);margin:2px 0 12px;animation:pulse 1s ease-in-out infinite alternate}
.skel.s2{height:12px;width:85%;margin:0 0 8px}.skel.s3{height:12px;width:55%}
@keyframes pulse{to{opacity:.5}}
@media (prefers-reduced-motion:reduce){.skel{animation:none}}`;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function errorText(code, why, word) {
    if (code === "notword") return "Stemma works with English words. Try a single word.";
    if (code === "notfound") return `We couldn't find “${word}” in English. Check the spelling, or try another form of the word.`;
    if (code === "offline") return "You seem to be offline. Words you've already opened still work.";
    if (code === "limit") return why === "everyone" ? "Stemma has reached today's limit for new words. They're back tomorrow." : "You've looked up a lot of new words this hour. Try again in a bit.";
    if (code === "blocked") return "Stemma couldn't connect from here yet. Please try again later.";
    return "Couldn't break this word down. Try again.";
  }

  // state: {loading, word} | {error, why, word} | {card}
  function render(root, state, opt = {}) {
    root.replaceChildren();
    const box = el("div", "sc" + (opt.flat ? " flat" : ""));
    box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Stemma: " + txt(state.word || (state.card && state.card.word)));
    const bar = el("div", "bar");
    const close = () => { if (opt.onClose) { const x = el("button", "x", "✕"); x.title = "Close (Esc)"; x.setAttribute("aria-label", "Close"); x.onclick = opt.onClose; bar.append(x); } };
    if (state.loading) {
      box.append(el("div", "skel"), el("div", "skel s2"), el("div", "skel s3"));
      const n = el("p", "note", `Breaking down “${state.word}”…`); n.style.marginTop = "10px"; box.append(n);
      close(); box.append(bar); root.append(box); return;
    }
    if (state.error) {
      box.append(el("p", "err", errorText(state.error, state.why, state.word)));
      close(); box.append(bar); root.append(box); return;
    }
    const d = JSON.parse(JSON.stringify(state.card)), word = txt(d.word) || state.word;
    const ok = fixParts(d);
    const meta = el("p", "meta"); meta.append(document.createTextNode([txt(d.pos), txt(d.ipa)].filter(Boolean).join("  ·  ")));
    if (d._checked) meta.append(el("span", "pill", "✓ human-checked"));
    if (d._unsure) meta.append(el("span", "pill", "not reviewed yet"));
    if (meta.textContent) box.append(meta);
    const W = el("p", "w");
    if (ok) d.parts.forEach(p => W.append(el("span", typ(p.type), txt(p.text)))); else W.textContent = word;
    box.append(W);
    if (ok) {
      const ul = el("ul", "rows");
      d.parts.filter(p => typ(p.type) !== "link" && txt(p.meaning)).forEach(p => {
        const li = el("li", typ(p.type)); li.append(el("b", null, txt(p.text)));
        const m = el("span", null, txt(p.meaning)); if (txt(p.origin)) m.append(el("small", null, txt(p.origin)));
        if (opt.ko && txt(p.ko)) m.append(el("span", "k", p.ko));
        li.append(m); ul.append(li);
      });
      if (ul.children.length) box.append(ul);
    } else box.append(el("p", "note", "No clear root split for this word, so we don't guess one."));
    if (txt(d.literal)) box.append(el("p", "lit", `Literally: “${d.literal}”`));
    box.append(el("p", "gist", txt(d.gist)));
    if (opt.ko && txt(d.ko)) box.append(el("p", "ko", "한국어: " + d.ko));
    const H = d.hanja;
    if (opt.hanja && H && Array.isArray(H.chars) && H.chars.length) {
      const hj = el("div", "hj"); hj.append(el("h4", null, "한자로 보면"));
      const row = el("div", "hjr"), parts = ok ? d.parts : [];
      H.chars.slice(0, 6).forEach(c => {
        const m = Number.isInteger(c.matches) && parts[c.matches] ? parts[c.matches] : null;
        const e = el("div", "hc " + (m ? typ(m.type) : "none"));
        e.append(el("b", null, txt(c.char).slice(0, 2)), el("span", null, [txt(c.hun), txt(c.eum)].filter(Boolean).join(" ")), el("i", null, m ? "= " + txt(m.text) : "\u00a0"));
        row.append(e);
      });
      const wl = el("p", "hjw"); wl.append(el("b", null, txt(H.word))); if (txt(H.literal_ko)) wl.append(document.createTextNode("“" + H.literal_ko + "”"));
      hj.append(row, wl); if (txt(H.note)) hj.append(el("p", "hjn", H.note));
      box.append(hj);
    }
    if (txt(d.hook)) { const h = el("div", "hook"); h.append(el("b", null, "Remember it"), document.createTextNode(txt(d.hook))); box.append(h); }
    if (opt.onSave) {
      const s = el("button", null, opt.saved ? "★ Saved" : "☆ Save");
      s.setAttribute("aria-pressed", opt.saved ? "true" : "false");
      s.onclick = () => opt.onSave(norm(word));
      bar.append(s);
    }
    const a = el("a", "go", "Open in Stemma"); a.href = SITE + "?w=" + encodeURIComponent(norm(word)); a.target = "_blank"; a.rel = "noopener";
    bar.append(a); close(); box.append(bar); root.append(box);
  }

  window.StemmaCard = { CSS, render, norm };
})();
