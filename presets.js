// Built-in cards: the welcome page and the popup example work instantly,
// offline, and without spending a server lookup.
self.STEMMA_PRESETS = {
  circumspect: {
    word: "circumspect", pos: "adjective", ipa: "/ˈsɜːr.kəm.spekt/",
    parts: [
      { text: "circum", type: "prefix", meaning: "around", origin: "Latin", ko: "둘레, 빙 둘러" },
      { text: "spect", type: "root", meaning: "look", origin: "Latin", ko: "보다" }
    ],
    literal: "looking around",
    gist: "Careful to think about everything before you act or speak.",
    ko: "신중한, 용의주도한",
    hook: "A circumspect person looks all the way around before taking a step.",
    hanja: { word: "신중", literal_ko: "삼가고 무겁게 함", note: "영어는 '둘러보다'로, 한자는 '삼가고 무겁게'로 같은 조심성을 그려요.",
      chars: [{ char: "愼", hun: "삼갈", eum: "신", matches: -1 }, { char: "重", hun: "무거울", eum: "중", matches: -1 }] }
  },
  benevolent: {
    word: "benevolent", pos: "adjective", ipa: "/bəˈnev.əl.ənt/",
    parts: [
      { text: "bene", type: "prefix", meaning: "well, good", origin: "Latin", ko: "좋게, 잘" },
      { text: "vol", type: "root", meaning: "wish, want", origin: "Latin", ko: "바라다" },
      { text: "ent", type: "suffix", meaning: "doing", origin: "Latin", ko: "~하는" }
    ],
    literal: "wishing well",
    gist: "Kind, and wanting good things for other people.",
    ko: "자애로운, 선의의",
    hook: "A benevolent person wishes you well, the same 'vol' as voluntary.",
    hanja: { word: "호의적", literal_ko: "좋은 뜻을 가진", note: "bene(좋게)=好, vol(바람·뜻)=意, -ent(~하는)=的 — 순서까지 똑같아요.",
      chars: [{ char: "好", hun: "좋을", eum: "호", matches: 0 }, { char: "意", hun: "뜻", eum: "의", matches: 1 }, { char: "的", hun: "과녁", eum: "적", matches: 2 }] }
  },
  transient: {
    word: "transient", pos: "adjective", ipa: "/ˈtræn.zi.ənt/",
    parts: [
      { text: "trans", type: "prefix", meaning: "across", origin: "Latin", ko: "가로질러" },
      { text: "i", type: "root", meaning: "go", origin: "Latin", ko: "가다" },
      { text: "ent", type: "suffix", meaning: "doing", origin: "Latin", ko: "~하는" }
    ],
    literal: "going across",
    gist: "Lasting only a short time; passing through.",
    ko: "일시적인, 덧없는",
    hook: "Transient things are only going across, never staying.",
    hanja: { word: "일시적", literal_ko: "한때뿐인", note: "-ent(~하는)=的. 영어는 '지나가는'으로, 한자는 '한때'로 짧음을 그려요.",
      chars: [{ char: "一", hun: "한", eum: "일", matches: -1 }, { char: "時", hun: "때", eum: "시", matches: -1 }, { char: "的", hun: "과녁", eum: "적", matches: 2 }] }
  }
};
