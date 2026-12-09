// Welcome page: content scripts don't run on extension pages, so the
// practice sentence handles double-click itself, using the same card.
const { CSS, render, norm } = window.StemmaCard;
const st = document.createElement("style"); st.textContent = CSS.replace(":host{all:initial}", ""); document.head.append(st);
const $ = id => document.getElementById(id);
const seen = new Set();

async function show(word) {
  const s = await chrome.storage.local.get(["ko", "hj", "saved"]);
  const draw = state => render($("card"), state, {
    ko: !!s.ko, hanja: s.hj ?? !!s.ko, saved: (s.saved || []).includes(word),
    onSave: async w => {
      const { saved = [] } = await chrome.storage.local.get("saved");
      const i = saved.indexOf(w); if (i >= 0) saved.splice(i, 1); else saved.unshift(w);
      await chrome.storage.local.set({ saved: saved.slice(0, 500) }); s.saved = saved; draw(state);
    }
  });
  draw({ loading: true, word });
  const res = (await chrome.runtime.sendMessage({ type: "explain", word })) || { error: "server" };
  draw(res.card ? { card: res.card, word } : { error: res.error, why: res.why, word });

  seen.add(word);
  $("s1").classList.add("done");
  document.querySelectorAll(".pw").forEach(el => { if (seen.has(norm(el.textContent))) el.classList.add("seen"); });
  const left = 3 - seen.size;
  $("hint").textContent = left > 0 ? `Nice. ${left} more to try.` : "That's the whole idea. Now pin Stemma and try it on any page.";
}

let showing = "";
function pick(word) { if (!word || word === showing) return; showing = word; show(word); }
// double-click, like on any page; a single click works too, for trackpads
$("try").addEventListener("dblclick", e => { if (!e.target.closest(".pw")) pick(norm(String(getSelection())).replace(/[^a-z'-]/g, "")); });
document.querySelectorAll(".pw").forEach(el => el.addEventListener("click", () => pick(norm(el.textContent))));
