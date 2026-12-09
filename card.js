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
.lw{font:700 30px/1.15 "Stemma Manrope",Manrope,"Stemma Inter",system-ui,sans-serif;margin:0 0 12px;word-break:break-word}
.lw span{display:inline-block;position:relative;padding-bottom:8px}
.lw span::after{content:"";position:absolute;left:0;right:0;bottom:0;height:4px;border-radius:2px;background:var(--line);animation:pulse .8s ease-in-out infinite alternate}
.steps{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:5px}
.steps li{display:flex;align-items:center;gap:9px;color:var(--mute);font-size:13px}
.steps li::before{content:"";width:8px;height:8px;border-radius:4px;background:var(--line);flex:none;transition:background .3s}
.steps li.on{color:var(--ink);font-weight:600}.steps li.on::before{background:var(--root);animation:pulse .7s ease-in-out infinite alternate}
.steps li.done::before{background:var(--acc)}
.dyk{font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mute);margin:0 0 12px}
.cw{height:100px;perspective:1100px;margin:0 0 6px;border-radius:10px;overflow:hidden}
.cube{position:relative;height:100%;transform-style:preserve-3d;transform:translateZ(-50px)}
.face{position:absolute;inset:0 -24px;padding:10px 36px;background:var(--wash);backface-visibility:hidden;overflow:hidden}
.face.f0{transform:translateZ(50px)}.face.f1{transform:rotateX(-90deg) translateZ(50px)}
.face b{display:block;font:700 15px/1.3 "Stemma Manrope",Manrope,system-ui,sans-serif;margin:0 0 3px}
.face span{display:block;font-size:13px;line-height:1.45;color:var(--ink)}
@keyframes pulse{to{opacity:.45}}
@media (prefers-reduced-motion:reduce){.lw span::after,.steps li.on::before{animation:none}}`;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function errorText(code, why, word) {
    if (code === "notword") return "Stemma works with English words. Try a single word.";
    if (code === "notfound") return `We couldn't find “${word}” in English. Check the spelling, or try another form of the word.`;
    if (code === "offline") return "You seem to be offline. Words you've already opened still work.";
    if (code === "limit") return why === "everyone" ? "Stemma has reached today's limit for new words. They're back tomorrow." : "You've looked up a lot of new words this hour. Try again in a bit.";
    if (code === "blocked") return "Stemma couldn't connect from here yet. Please try again later.";
    return "Couldn't break this word down. Try again.";
  }

  // "Did you know?" facts shown while a new word is being made (same list as the app)
  const FACTS = [["companion", "com (with) + panis (bread): someone you share bread with."], ["company", "From the same roots as companion: com (with) + panis (bread), the people you eat with."], ["pantry", "From Old French paneterie, a bread room, from Latin panis (bread)."], ["disaster", "dis (bad) + astro (star): an event under an unlucky star."], ["muscle", "From Latin musculus, “little mouse”. Flex your arm and watch it move."], ["hippopotamus", "Greek hippos (horse) + potamos (river): a river horse."], ["dinosaur", "Greek deinos (terrible) + sauros (lizard): a terrible lizard."], ["breakfast", "break + fast: the meal that ends the night's fast."], ["window", "Old Norse vindauga: wind + eye, a hole that lets the wind in."], ["alphabet", "alpha + beta, the first two letters of the Greek alphabet."], ["nice", "Once meant “foolish”, from Latin nescius, “not knowing”."], ["clue", "From clew, a ball of thread, like the one that led Theseus out of the maze."], ["salary", "From Latin salarium, linked to sal, “salt”."], ["telephone", "tele (far) + phone (sound): sound from far away."], ["philosophy", "Greek philo (love) + sophia (wisdom): the love of wisdom."], ["democracy", "Greek demos (people) + kratos (power): rule by the people."], ["biology", "Greek bios (life) + logia (study): the study of life."], ["geography", "Greek geo (earth) + graphia (writing): describing the earth."], ["autograph", "Greek auto (self) + graph (write): something written by your own hand."], ["microscope", "Greek mikros (small) + skopein (to look): a tool for looking at small things."], ["telescope", "Greek tele (far) + skopein (to look): a tool for looking at far things."], ["sympathy", "Greek syn (together) + pathos (feeling): feeling along with someone."], ["empathy", "Greek em (in) + pathos (feeling): feeling your way into someone else."], ["antipathy", "Greek anti (against) + pathos (feeling): a feeling against something."], ["apathy", "Greek a (without) + pathos (feeling): having no feeling about it."], ["benevolent", "Latin bene (well) + volens (wishing): wishing others well."], ["malevolent", "Latin male (badly) + volens (wishing): wishing others harm."], ["circumference", "Latin circum (around) + ferre (to carry): the line carried around a circle."], ["transport", "Latin trans (across) + portare (to carry): to carry across."], ["manuscript", "Latin manu (by hand) + scriptus (written): written by hand."], ["manufacture", "Latin manu (by hand) + factura (making): it first meant making things by hand."], ["pedestrian", "From Latin pes, pedis (foot): someone who goes on foot."], ["centipede", "Latin centum (hundred) + pes (foot): a hundred feet, though few have exactly that."], ["century", "From Latin centuria, a group of a hundred."], ["decimate", "Latin decimare: to kill one in every ten, a punishment in the Roman army."], ["December", "From Latin decem (ten): it was the tenth month of the early Roman calendar."], ["October", "From Latin octo (eight): it was the eighth month of the early Roman calendar."], ["January", "Named after Janus, the Roman god of doorways and beginnings, who had two faces."], ["Wednesday", "Woden's day, named after Woden, a chief god in Anglo-Saxon myth."], ["Thursday", "Thor's day, named after the Norse god of thunder."], ["tantalize", "From Tantalus, punished in Greek myth with fruit and water forever just out of reach."], ["narcissism", "From Narcissus, who in Greek myth fell in love with his own reflection."], ["echo", "Greek ēkhō, “sound”. In myth, Echo was a nymph who could only repeat others' last words."], ["panic", "From Pan, the Greek god of the wild, whose sudden shouts were said to cause fear."], ["cereal", "From Ceres, the Roman goddess of grain and harvest."], ["volcano", "From Vulcan, the Roman god of fire and metalwork."], ["mentor", "From Mentor, the friend in the Odyssey who guided Odysseus's son."], ["odyssey", "From Odysseus, whose journey home in Homer's Odyssey took ten years."], ["museum", "Greek mouseion: a place dedicated to the Muses."], ["music", "Greek mousikē: the art of the Muses."], ["hygiene", "From Hygieia, the Greek goddess of health."], ["boycott", "From Charles Boycott, an Irish land agent whose neighbours refused to deal with him in 1880."], ["sandwich", "Named after the 4th Earl of Sandwich, an 18th-century English nobleman."], ["cardigan", "Named after the 7th Earl of Cardigan, a British army officer."], ["silhouette", "Named after Étienne de Silhouette, an 18th-century French finance minister."], ["guillotine", "Named after Joseph-Ignace Guillotin, a doctor who proposed it. He didn't invent it."], ["saxophone", "Adolphe Sax (its inventor) + Greek phone (sound)."], ["nicotine", "From Jean Nicot, a French diplomat who sent tobacco to France in the 1500s."], ["diesel", "Named after Rudolf Diesel, the German engineer who invented the engine."], ["algorithm", "From al-Khwarizmi, a 9th-century Persian mathematician."], ["algebra", "From Arabic al-jabr, “the reuniting of broken parts”, from a book by al-Khwarizmi."], ["zero", "From Arabic ṣifr, “empty”, which came to English through Italian."], ["cipher", "Also from Arabic ṣifr, “empty”: it first meant zero."], ["alcohol", "From Arabic al-kuḥl, a fine powder used as eye makeup."], ["coffee", "From Arabic qahwa, through Turkish kahve and Italian caffè."], ["sugar", "From Sanskrit śarkarā, “grit, gravel”, through Persian and Arabic."], ["orange", "From Sanskrit nāraṅga through Persian nārang. The first n fell off on its way into Europe."], ["apron", "Once “a napron”. People heard it as “an apron”, and the n moved."], ["umpire", "Once “a noumpere”, from Old French nonper, “not equal”: a third person to settle things."], ["nickname", "Once “an ekename”, an extra name. People heard it as “a nekename”."], ["goodbye", "A shortened form of “God be with ye”."], ["lord", "Old English hlāfweard, “loaf-keeper”: the one who guards the bread."], ["lady", "Old English hlǣfdīge, “loaf-kneader”: the one who makes the bread."], ["sheriff", "Old English shire + reeve (officer): the king's officer for a shire."], ["bonfire", "Once “bone fire”: a fire for burning bones."], ["bank", "From Italian banca, “bench”: money-changers worked at benches."], ["bankrupt", "From Italian banca rotta, “broken bench”."], ["calculate", "From Latin calculus, “small pebble”: pebbles were used for counting."], ["candidate", "Latin candidatus, “dressed in white”: Romans seeking office wore whitened togas."], ["ambition", "Latin ambitio, “going around”: Roman candidates went around asking for votes."], ["senate", "From Latin senex (old man): a council of elders."], ["sabotage", "French saboter, “to bungle”, from sabot, a clumsy wooden shoe."], ["robot", "From Czech robota, “forced labour”, first used in Karel Čapek's 1920 play R.U.R."], ["quarantine", "Italian quaranta giorni, “forty days”: how long ships waited in Venice."], ["malaria", "Italian mal'aria, “bad air”: the disease was blamed on swamp air."], ["influenza", "Italian for “influence”: illness was once blamed on the influence of the stars."], ["vaccine", "From Latin vacca (cow): the first vaccine used cowpox."], ["pupil", "Latin pupilla, “little doll”: the tiny reflection you see in someone's eye."], ["tulip", "From Turkish tülbend, “turban”, for the flower's shape."], ["daisy", "Old English “day's eye”: the flower opens at dawn."], ["dandelion", "French dent de lion, “lion's tooth”, for its jagged leaves."], ["avocado", "From Nahuatl āhuacatl, through Spanish."], ["chocolate", "From Nahuatl, the Aztec language, through Spanish."], ["tomato", "From Nahuatl tomatl, through Spanish."], ["ketchup", "Probably from Hokkien Chinese kê-tsiap, a fermented fish sauce."], ["tea", "From Hokkien Chinese tê. The Mandarin and Cantonese chá gave us “chai”."], ["shampoo", "From Hindi chāmpo, “press! knead!”: it first meant a head massage."], ["pajamas", "Persian pāy (leg) + jāma (garment): loose trousers."], ["jungle", "From Hindi jaṅgal, from Sanskrit jaṅgala, “dry, wild land”."], ["bungalow", "From Hindi banglā, “in the Bengal style”."], ["avatar", "Sanskrit avatāra, “descent”: a god coming down to earth."], ["karma", "Sanskrit karma, “action, deed”."], ["tycoon", "Japanese taikun, “great lord”."], ["tsunami", "Japanese tsu (harbour) + nami (wave)."], ["emoji", "Japanese e (picture) + moji (character). It has nothing to do with “emotion”."], ["kindergarten", "German Kinder (children) + Garten (garden): a garden of children."], ["hamburger", "From Hamburg, the city in Germany."], ["berserk", "Old Norse berserkr, probably “bear-shirt”: wild warriors in bearskins."], ["husband", "Old Norse húsbóndi: the master of the house."], ["sky", "Old Norse ský, “cloud”."], ["astronaut", "Greek astron (star) + nautēs (sailor): a star sailor."], ["astronomy", "Greek astron (star) + nomos (law, arrangement): the order of the stars."], ["influence", "Latin in + fluere (to flow): power was thought to flow from the stars into people."], ["fluent", "From Latin fluere (to flow): speech that flows."], ["affluent", "Latin ad (toward) + fluere (to flow): wealth flowing toward you."], ["inaugurate", "Latin inaugurare: to read omens from birds (augury) before starting something."], ["auspicious", "From Latin auspex, “bird-watcher”: someone who read omens from birds."], ["conspicuous", "Latin con (fully) + specere (to look): easy to see."], ["spectator", "From Latin spectare (to watch): someone who watches."], ["respect", "Latin re (back) + specere (to look): to look back at, to regard."], ["suspect", "Latin sub (from below) + specere (to look): to look at from underneath."], ["prejudice", "Latin prae (before) + judicium (judgment): judging before you know."], ["verdict", "Latin vere (truly) + dictum (said): a thing truly said."], ["dictionary", "From Latin dictio (word, saying): a book of words."], ["contradict", "Latin contra (against) + dicere (to say): to speak against."], ["benediction", "Latin bene (well) + dicere (to say): speaking well of someone, a blessing."], ["predict", "Latin prae (before) + dicere (to say): to say before it happens."], ["abdicate", "Latin ab (away) + dicare (to declare): to declare yourself away from a throne."], ["incredible", "Latin in (not) + credibilis (believable), from credere (to believe)."], ["credit", "From Latin creditum, “something entrusted”, from credere (to believe, trust)."], ["recipe", "Latin recipe, “take!”: the first word of old medical prescriptions."], ["sinister", "Latin sinister, “left”: the left side was thought unlucky."], ["dexterity", "From Latin dexter, “right (hand)”: skill like a good right hand."], ["ambidextrous", "Latin ambi (both) + dexter (right hand): as if both hands were right hands."], ["trivial", "From Latin trivium, a place where three roads meet: common street talk."], ["eliminate", "Latin e (out) + limen (threshold): to put out of the door."], ["subliminal", "Latin sub (under) + limen (threshold): below the threshold of awareness."], ["delirious", "Latin de (off) + lira (furrow): wandering off the ploughed line."], ["rival", "Latin rivalis: someone who shares the same stream (rivus)."], ["derive", "Latin de (from) + rivus (stream): to draw water from a stream."], ["excavate", "Latin ex (out) + cavus (hollow): to hollow out."], ["capital", "From Latin caput (head): the head city or the head sum of money."], ["captain", "From Latin caput (head): the head of a group."], ["precipice", "Latin prae (before) + caput (head): a place you'd fall headfirst from."], ["decapitate", "Latin de (off) + caput (head)."], ["cappuccino", "Named for the brown hoods of Capuchin friars."], ["corpse", "From Latin corpus (body)."], ["corporation", "From Latin corpus (body): a body of people acting as one."], ["mortgage", "Old French mort (dead) + gage (pledge): a pledge that “dies” when paid or broken."], ["mortal", "From Latin mors, mortis (death): something that will die."], ["vivid", "From Latin vivus (alive): full of life."], ["survive", "Latin super (beyond) + vivere (to live): to live beyond."], ["dehydrate", "Latin de (remove) + Greek hydor (water): to take the water out."], ["hydrogen", "Greek hydor (water) + genes (producing): it makes water when it burns."], ["oxygen", "Greek oxys (sharp, acid) + genes (producing): it was once thought to be in every acid."], ["photograph", "Greek phos (light) + graph (draw): drawing with light."], ["photosynthesis", "Greek phos (light) + synthesis (putting together): building with light."], ["thermometer", "Greek thermos (heat) + metron (measure)."], ["symmetry", "Greek syn (together) + metron (measure): measured alike on both sides."], ["geometry", "Greek geo (earth) + metron (measure): it began as land measuring."], ["diameter", "Greek dia (through) + metron (measure): the measure through the middle."], ["diagnosis", "Greek dia (apart) + gnosis (knowing): telling one illness apart from another."], ["agnostic", "Greek a (not) + gnostos (known). Coined by T. H. Huxley in 1869."], ["anonymous", "Greek an (without) + onyma (name): without a name."], ["synonym", "Greek syn (together, same) + onyma (name): a word with the same meaning."], ["antonym", "Greek anti (opposite) + onyma (name): a word with the opposite meaning."], ["pseudonym", "Greek pseudes (false) + onyma (name): a false name."], ["monopoly", "Greek mono (one) + polein (to sell): only one seller."], ["monotonous", "Greek mono (one) + tonos (tone): all on one tone."], ["polygon", "Greek poly (many) + gonia (angle): a shape with many angles."], ["pentagon", "Greek pente (five) + gonia (angle): five angles."], ["octopus", "Greek okto (eight) + pous (foot): eight feet."], ["platypus", "Greek platys (flat) + pous (foot): flat foot."], ["rhinoceros", "Greek rhis, rhinos (nose) + keras (horn): nose horn."], ["crocodile", "Greek krokodilos, “pebble worm”."], ["porcupine", "Old French porc espin: spiny pig."], ["aardvark", "Afrikaans aarde (earth) + vark (pig): earth pig."], ["chameleon", "Greek khamai (on the ground) + leon (lion): ground lion."], ["hippocampus", "Greek hippos (horse) + kampos (sea monster): a seahorse, for the brain part's shape."], ["pneumonia", "From Greek pneumon (lung)."], ["cardiac", "From Greek kardia (heart)."], ["dermatology", "Greek derma (skin) + logia (study)."], ["epidemic", "Greek epi (upon) + demos (people): falling upon the people."], ["pandemic", "Greek pan (all) + demos (people): affecting everyone."], ["panorama", "Greek pan (all) + horama (view): a view of everything."], ["pandemonium", "Greek pan (all) + daimon (demon). Coined by John Milton for the capital of Hell."], ["utopia", "Greek ou (not) + topos (place): “no place”. Coined by Thomas More in 1516."], ["serendipity", "Coined by Horace Walpole in 1754 from a Persian tale, The Three Princes of Serendip."], ["nerd", "First found in Dr. Seuss's If I Ran the Zoo (1950), as the name of a creature."], ["chortle", "Coined by Lewis Carroll: chuckle + snort."], ["scientist", "Coined by the English scholar William Whewell in the 1830s."], ["explode", "Latin ex (out) + plaudere (to clap): to clap a bad actor off the stage."], ["applaud", "Latin ad (to) + plaudere (to clap): to clap for someone."], ["plausible", "From Latin plaudere (to clap): worth applauding."], ["sarcasm", "From Greek sarkazein, “to tear flesh”."], ["hypocrite", "Greek hypokritēs, “stage actor”: someone playing a part."], ["climax", "Greek klimax, “ladder”: the top rung."], ["enthusiasm", "Greek entheos, “possessed by a god” (en + theos)."], ["character", "Greek kharaktēr, a tool for stamping marks."], ["idiot", "Greek idiōtēs, “private person”: someone outside public life."], ["school", "Greek scholē, “leisure”: what you did with free time."], ["travel", "From travail, “hard work”: journeys used to be exhausting."], ["villain", "Latin villanus, a farmhand on a country estate (villa)."], ["hyperactive", "Greek hyper (over) + Latin activus (active): too active."], ["hypothermia", "Greek hypo (under) + therme (heat): body heat below normal."], ["subterranean", "Latin sub (under) + terra (earth): under the ground."], ["territory", "From Latin terra (earth, land)."], ["extraterrestrial", "Latin extra (outside) + terra (earth): from beyond the earth."], ["aquarium", "From Latin aqua (water)."], ["submarine", "Latin sub (under) + mare (sea): under the sea."], ["marina", "From Latin mare (sea)."], ["insect", "Latin in (into) + sectus (cut): its body looks cut into parts."], ["intersect", "Latin inter (between) + sectus (cut): to cut across each other."], ["biography", "Greek bios (life) + graphia (writing): writing about a life."], ["autonomy", "Greek auto (self) + nomos (law): making your own laws."], ["automobile", "Greek auto (self) + Latin mobilis (moving): it moves by itself."], ["benefit", "Latin bene (well) + facere (to do): a good deed."], ["malfunction", "Latin mal (badly) + functio (performance): working badly."], ["postpone", "Latin post (after) + ponere (to put): to put after."], ["preposterous", "Latin prae (before) + posterus (after): the back in front, absurd."], ["semicircle", "Latin semi (half) + circulus (circle)."], ["unicorn", "Latin uni (one) + cornu (horn)."], ["triangle", "Latin tri (three) + angulus (corner)."], ["omnivore", "Latin omnis (all) + vorare (to swallow): eating everything."], ["carnivore", "Latin caro, carnis (flesh) + vorare (to swallow): meat eater."], ["herbivore", "Latin herba (grass) + vorare (to swallow): plant eater."], ["carnival", "Probably Italian carne levare, “to put away meat” before Lent."], ["benign", "From Latin benignus, “kind-born” (bene + gignere)."], ["malign", "From Latin malignus, “ill-born” (male + gignere)."], ["genocide", "Greek genos (race, people) + Latin -cide (killing). Coined by Raphael Lemkin in 1944."], ["homicide", "Latin homo (human) + -cidium (killing)."], ["pesticide", "Latin pestis (plague) + -cide (killing): a pest killer."], ["vocabulary", "From Latin vocare (to call): the words you call on."], ["advocate", "Latin ad (to) + vocare (to call): someone called to speak for you."], ["equivocal", "Latin aequus (equal) + vox (voice): speaking two ways equally."], ["unanimous", "Latin unus (one) + animus (mind): of one mind."], ["magnanimous", "Latin magnus (great) + animus (mind, soul): great-souled."], ["animal", "From Latin anima (breath, life): a living, breathing thing."], ["inspire", "Latin in (into) + spirare (to breathe): to breathe life into."], ["expire", "Latin ex (out) + spirare (to breathe): to breathe out for the last time."], ["conspire", "Latin con (together) + spirare (to breathe): to breathe together, plot in whispers."], ["procrastinate", "Latin pro (forward) + crastinus (of tomorrow): to push to tomorrow."], ["chronic", "From Greek khronos (time): lasting a long time."], ["anachronism", "Greek ana (against) + khronos (time): something out of its time."], ["synchronize", "Greek syn (together) + khronos (time): to make happen at the same time."], ["philanthropy", "Greek philo (love) + anthropos (human): love of people."], ["anthropology", "Greek anthropos (human) + logia (study): the study of humans."], ["misanthrope", "Greek misein (to hate) + anthropos (human): someone who hates people."], ["bibliophile", "Greek biblion (book) + philos (loving): a book lover."], ["Bible", "From Greek biblia, “books”, from Byblos, a port that traded papyrus."], ["paper", "From Greek papyros, the reed used to make writing sheets in Egypt."], ["telegram", "Greek tele (far) + gramma (letter): a letter from far away."], ["television", "Greek tele (far) + Latin visio (seeing): seeing from far away."], ["supervise", "Latin super (over) + videre (to see): to oversee."], ["evident", "Latin e (out) + videre (to see): plain to see."], ["provide", "Latin pro (ahead) + videre (to see): to see ahead and prepare."]];
  const timers = new WeakMap();
  const stop = root => { (timers.get(root) || []).forEach(t => { clearTimeout(t); clearInterval(t); }); timers.delete(root); };
  const later = (root, t) => { const a = timers.get(root) || []; a.push(t); timers.set(root, a); };
  const reduce = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const store = (() => { try { return chrome.storage.local; } catch (e) { return null; } })();
  let seen = null;
  async function nextFact(skip) {
    if (!seen) { try { seen = (store && (await store.get("seenFacts")).seenFacts) || []; } catch (e) { seen = []; } }
    let pool = FACTS.filter(f => f[0] !== skip && !seen.includes(f[0]));
    if (!pool.length) { seen = []; pool = FACTS.filter(f => f[0] !== skip); }
    const f = pool[Math.floor(Math.random() * pool.length)];
    seen.push(f[0]); try { store && store.set({ seenFacts: seen }); } catch (e) {}
    return f;
  }
  const fill = (face, [w, t]) => face.replaceChildren(el("b", null, w), el("span", null, t));

  function waiting(root, box, word) {
    const st = el("ol", "steps");
    ["Splitting it into roots", "Writing a memory trick", "Double-checking every fact"].forEach((t, i) => st.append(el("li", i ? "" : "on", t)));
    const mark = i => [...st.children].forEach((li, j) => { li.className = j < i ? "done" : j === i ? "on" : ""; });
    later(root, setTimeout(() => mark(1), 7000)); later(root, setTimeout(() => mark(2), 15000));
    const cw = el("div", "cw"), cube = el("div", "cube"), f0 = el("div", "face f0"), f1 = el("div", "face f1");
    cube.append(f0, f1); cw.append(cube);
    box.append(st, el("p", "dyk", "Did you know?"), cw);
    nextFact(word).then(f => fill(f0, f));
    // every few seconds the box rolls forward like a cube and the next fact comes up from below
    later(root, setInterval(async () => {
      const f = await nextFact(word);
      if (!cube.isConnected) return;
      if (reduce() || !cube.animate) { fill(f0, f); return; }
      fill(f1, f);
      const roll = cube.animate([{ transform: "translateZ(-50px) rotateX(0deg)" }, { transform: "translateZ(-50px) rotateX(90deg)" }],
        { duration: 650, easing: "cubic-bezier(.65,0,.35,1)" });
      roll.onfinish = () => { fill(f0, f); f1.replaceChildren(); };
    }, 6000));
  }

  // state: {loading, word} | {error, why, word} | {card}
  function render(root, state, opt = {}) {
    stop(root); root.replaceChildren();
    const box = el("div", "sc" + (opt.flat ? " flat" : ""));
    box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Stemma: " + txt(state.word || (state.card && state.card.word)));
    const bar = el("div", "bar");
    const close = () => { if (opt.onClose) { const x = el("button", "x", "✕"); x.title = "Close (Esc)"; x.setAttribute("aria-label", "Close"); x.onclick = opt.onClose; bar.append(x); } };
    if (state.loading) {
      const t = el("p", "lw"); t.append(el("span", null, txt(state.word))); box.append(t);
      waiting(root, box, state.word);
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
