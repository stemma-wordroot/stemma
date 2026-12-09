// Toolbar popup: search, the last word you looked up, recent and saved words, settings.
const { CSS, render, norm } = window.StemmaCard;
const $ = id => document.getElementById(id);
const st = document.createElement("style"); st.textContent = CSS.replace(":host{all:initial}", ""); document.head.append(st);

let S = {};
let current = "";

function chips(boxId, listId, words) {
  const box = $(listId); box.replaceChildren();
  $(boxId).hidden = !words.length;
  words.forEach(w => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = w;
    b.onclick = () => { $("q").value = w; look(w, ""); };
    box.append(b);
  });
}
function drawLists() {
  const recent = (S.order || []).slice().reverse().filter(w => w !== current).slice(0, 8);
  chips("recentBox", "recent", recent);
  chips("savedBox", "saved", (S.saved || []).slice(0, 30));
}

async function look(raw, label) {
  const word = norm(raw).replace(/[^a-z' -]/g, "");
  if (!word) return;
  current = word;
  $("reslabel").textContent = label;
  const draw = state => {
    if (current !== word) return;
    render($("res"), state, {
      flat: true, ko: !!S.ko, hanja: S.hj ?? !!S.ko, saved: (S.saved || []).includes(word),
      onSave: async w => {
        const saved = S.saved || []; const i = saved.indexOf(w);
        if (i >= 0) saved.splice(i, 1); else saved.unshift(w);
        S.saved = saved.slice(0, 500); await chrome.storage.local.set({ saved: S.saved }); drawLists(); draw(state);
      }
    });
  };
  draw({ loading: true, word });
  const res = (await chrome.runtime.sendMessage({ type: "explain", word })) || { error: "server" };
  draw(res.card ? { card: res.card, word } : { error: res.error, why: res.why, word });
  S = { ...S, ...(await chrome.storage.local.get(["order"])) };
  drawLists();
}

async function load() {
  S = await chrome.storage.local.get(["dbl", "ko", "hj", "saved", "order"]);
  $("dbl").checked = S.dbl !== false; $("ko").checked = !!S.ko; $("hj").checked = S.hj ?? !!S.ko;
  const last = (S.order || []).slice(-1)[0];
  if (last) look(last, "Last looked up");
  else look("circumspect", "Example. Double-click any word on a page to get a card like this.");
}

$("f").onsubmit = e => { e.preventDefault(); look($("q").value, ""); };
$("dbl").onchange = e => chrome.storage.local.set({ dbl: e.target.checked });
$("ko").onchange = async e => { S.ko = e.target.checked; await chrome.storage.local.set({ ko: S.ko }); if (current) look(current, $("reslabel").textContent); };
$("hj").onchange = async e => { S.hj = e.target.checked; await chrome.storage.local.set({ hj: S.hj }); if (current) look(current, $("reslabel").textContent); };
load();
