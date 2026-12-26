const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ar = document.documentElement.lang === "ar", calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const waLink = m => "https://wa.me/963995500610?text=" + encodeURIComponent(m);

// قائمة الموبايل
const menu = $(".menu"), nav = $(".top nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

// أنواع النشاط: الاسم، العبارة، كلمات التعرّف، الأيقونة، والمنتجات المناسبة لكل نوع
const kinds = [
  { n: ["شركة أو منظمة", "Company"], t: ["نعمل بثقة", "Built on trust"], re: /شركة|منظمة|مؤسسة|جمعية|مكتب|هندس|company|group|foundation|office/i, d: "M4 21V8l8-5 8 5v13M2 21h20M9 21v-6h6v6M8 11h.01M12 11h.01M16 11h.01", s: ["note", "rollup", "cards"] },
  { n: ["كافيه ومطعم", "Café, restaurant"], t: ["طعم يجمعنا", "Good taste, good company"], re: /كاف|قهو|مقهى|مطعم|مشاوي|شاورما|برغر|بيتزا|caf|coffee|restaurant|grill|kitchen/i, d: "M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Zm13 1h1.5a2.5 2.5 0 0 1 0 5H17M8 7c-1-1.5 1-2 0-4M12.5 7c-1-1.5 1-2 0-4", s: ["cups", "menu", "cards"] },
  { n: ["منتج غذائي", "Food product"], t: ["من الطبيعة إليك", "From nature to you"], re: /زيت|زيتون|عسل|بن |مؤونة|غذائ|تمور|ألبان|بهارات|oil|honey|food|dates|spice/i, d: "M12 21c-5 0-8-3.5-8-8C4 7 10 3 20 3c0 10-3 18-8 18ZM5 21c2-6 6-10 10-12", s: ["tin", "box", "cards"] },
  { n: ["مجوهرات", "Jewelry"], t: ["بريق يدوم", "Made to shine"], re: /مجوهر|ذهب|صاغ|الماس|ألماس|ساعات|jewel|gold|diamond|watch/i, d: "M7 4h10l4 6-9 11L3 10Zm-4 6h18M9 10l3 11 3-11-3-6Z", s: ["ringbox", "bag", "cards"] },
  { n: ["تجميل وعناية", "Beauty"], t: ["إطلالة تليق بك", "Feel at your best"], re: /صالون|تجميل|بيوتي|عناية|عطور|سبا|beauty|salon|spa|perfume|cosmetic/i, d: "M12 12c-3-2-3-7 0-9 3 2 3 7 0 9Zm0 0c3-2 8-.5 9 3-3 2-8 1-9-3Zm0 0c-3-2-8-.5-9 3 3 2 8 1 9-3Zm0 0c2 3 2 6 0 9-1-2-2-6 0-9Z", s: ["bottles", "bag", "cards"] }
];
const L = ar ? 0 : 1;
const names = { note: ["دفتر", "Notebook"], rollup: ["ستاند", "Stand"], cards: ["بطاقات", "Cards"], cups: ["كاسات", "Cups"], menu: ["منيو", "Menu"], tin: ["عبوة", "Pack"], box: ["علبة", "Box"], ringbox: ["علبة خاتم", "Ring box"], bag: ["كيس", "Bag"], bottles: ["عبوات", "Bottles"] };
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

// مشاهد المنتجات: مواد كل مشهد وسطوح الطباعة فيه محسوبة من الكاميرا نفسها
const shots = {"cards":{"i":[1,2,5],"g":0,"f":[[1,1240,750,"0.50733,-0.0717765,0,3.68295e-05,0.00754549,0.280019,0,-0.000143681,0,0,1,0,141.49,291.555,0,1"],[2,1240,750,"0.46776,0.0431398,0,-2.21354e-05,-0.190393,0.284474,0,-0.000145967,0,0,1,0,841.638,407.992,0,1"]]},"bag":{"i":[1,2,3,4],"g":0,"f":[[1,1120,1320,"0.352713,-0.00395123,0,-7.05522e-05,0.028451,0.450046,0,3.55638e-05,0,0,1,0,387.593,248.668,0,1"],[4,624,464,"0.487139,0.00163215,0,2.91695e-05,-0.0931169,-0.0112383,0,-0.000200674,0,0,1,0,902.08,694.877,0,1"]]},"ringbox":{"i":[1,2,3,5,6],"g":0,"f":[[5,1000,800,"0.481484,-0.000341466,0,2.12731e-06,0.0126153,0.485821,0,1.43985e-05,0,0,1,0,547.826,96.5226,0,1"],[1,1120,400,"0.587771,-0.000416776,0,2.59701e-06,0.0693246,0.600219,0,8.66558e-05,0,0,1,0,462.921,668.564,0,1"]]},"cups":{"i":[1,2,4,5],"g":0,"f":[[5,400,459,"0.632717,-0.000722919,0,2.19723e-05,0.048313,0.62903,0,6.67408e-05,0,0,1,0,436.303,502.49,0,1"],[2,492,739,"0.549358,0.000601536,0,-1.82963e-05,0.052969,0.574254,0,6.09431e-05,0,0,1,0,881.092,305.172,0,1"]]},"menu":{"i":[1,2],"g":0,"f":[[1,1040,1480,"0.457592,-0.0745507,0,4.69914e-05,0.0212297,0.229022,0,-0.000144359,0,0,1,0,229.478,323.539,0,1"],[2,1000,1420,"0.424349,-0.00012508,0,7.8797e-08,-0.116437,0.23136,0,-0.000145833,0,0,1,0,843.468,271.785,0,1"]]},"tin":{"i":[1,2,3],"g":0,"f":[[1,800,1200,"0.391477,0.00649108,0,-8.26931e-05,0.0369596,0.511441,0,4.61995e-05,0,0,1,0,359.547,194.49,0,1"],[2,660,720,"0.577611,-0.000543399,0,6.92255e-06,0.0421378,0.583096,0,5.26722e-05,0,0,1,0,868.53,526.352,0,1"]]},"box":{"i":[1,5],"g":0,"f":[[1,1590,1230,"0.345615,0.0842437,0,-7.29343e-05,-0.323087,0.160673,0,-0.000139104,0,0,1,0,588.766,152.974,0,1"],[5,1560,210,"0.410111,0.0999648,0,-8.65445e-05,0.101578,0.508246,0,0.000126972,0,0,1,0,251.172,475.658,0,1"]]},"bottles":{"i":[1,2,3,5],"g":0,"f":[[1,540,960,"0.494886,-0.00430392,0,-4.78052e-05,0.0257571,0.556527,0,3.21964e-05,0,0,1,0,429.435,305.945,0,1"],[2,600,420,"0.630025,0.0018396,0,2.04317e-05,0.0289878,0.626325,0,3.62347e-05,0,0,1,0,832.721,657.017,0,1"],[5,500,1200,"0.517531,-0.000658469,0,-7.31395e-06,0.0246472,0.532541,0,3.0809e-05,0,0,1,0,844.872,169.495,0,1"]]},"note":{"i":[1,2,3,4],"g":0,"f":[[1,1080,1500,"0.36422,0.0788145,0,-4.52225e-05,-0.243128,0.227586,0,-0.000130585,0,0,1,0,539.028,164.805,0,1"],[2,840,540,"0.460118,-0.0306744,0,1.76007e-05,-0.0624093,0.253528,0,-0.00014547,0,0,1,0,929.624,335.329,0,1"]]},"rollup":{"i":[1,2,3,5],"g":0,"f":[[1,920,2000,"0.301397,-0.0147881,0,-4.61501e-05,0.00873935,0.358642,0,1.09242e-05,0,0,1,0,461.434,110.9,0,1"],[2,840,1000,"0.407842,0.00172516,0,5.38392e-06,0.00995943,0.408705,0,1.24492e-05,0,0,1,0,864.015,522.792,0,1"]]}};
const lock = (w, h, c = "", tag = 1) => `<div class="lock ${c}" data-w="${w}" data-h="${h}"><i class="ico"></i><span class="tx"><b class="nm" dir="auto"></b>${tag ? '<small class="tg"></small>' : ""}</span></div>`;
const say = (a, e) => ar ? a : e;
const pat = s => `<i class="pt" style="--ps:${s}px"></i>`;
const dish = say(
  ["<b>مشروبات ساخنة</b>|قهوة تركية|لاتيه|كابتشينو", "<b>أطباق رئيسية</b>|مشاوي مشكلة|دجاج بالفرن|سلطة شرقية", "<b>حلويات</b>|تشيز كيك|كنافة"],
  ["<b>Hot drinks</b>|Turkish coffee|Latte|Cappuccino", "<b>Mains</b>|Mixed grill|Roast chicken|Garden salad", "<b>Desserts</b>|Cheesecake|Kunafa"]
).join("|").split("|").map(x => x[0] === "<" ? x : `<span>${x}</span>`).join("");
const contact = say("<b>الاسم الكامل</b>المسمى الوظيفي<br>الهاتف<br>العنوان", "<b>Full name</b>Job title<br>Phone<br>Address");
const art = {
  cards: [pat(190) + '<i class="bd" style="--b:46px;--bw:3px"></i>' + lock(820, 430, "col on-a badge"),
    `<i class="band" style="inset:0 auto 0 0;width:34px"></i><div style="place-self:start end;margin:70px 90px">${lock(760, 230, "row on-w")}</div><div class="txt" style="inset:auto 96px 56px;font-size:38px;line-height:1.6">${contact}</div>`],
  bag: [pat(230) + '<i class="bd bd2" style="--b:60px;--bw:4px"></i>' + lock(780, 560, "col on-a badge"), lock(440, 150, "row on-a", 0)],
  ringbox: [lock(700, 300, "col gold"), lock(620, 150, "row on-a", 0)],
  cups: [lock(320, 330, "col on-a badge"), lock(390, 420, "col on-w badge")],
  menu: [pat(230) + '<i class="bd bd2" style="--b:70px;--bw:5px"></i>' + lock(740, 620, "col on-a badge"),
    `<div class="foot" style="height:210px;inset:0 0 auto">${lock(720, 130, "row on-a", 0)}</div><div class="txt dots" style="inset:270px 100px 60px;font-size:40px">${dish}</div>`],
  tin: ['<i class="band" style="inset:70px 0;background:var(--cream)"></i>' + `<i class="band" style="inset:70px 0 auto;height:300px"></i><i class="band" style="inset:auto 0 70px;height:190px"></i>` + '<i class="bd" style="--b:95px 36px;--bw:4px"></i>' + lock(640, 420, "col on-w badge"),
    `<i class="band" style="inset:0 0 auto;height:120px"></i><i class="band" style="inset:auto 0 0;height:120px"></i>` + lock(520, 330, "col on-w")],
  box: [pat(230) + '<i class="bd bd2" style="--b:70px;--bw:5px"></i>' + lock(1150, 640, "col on-a badge"), lock(1000, 130, "row on-a", 0)],
  bottles: [lock(420, 420, "col on-a badge"), lock(470, 200, "row on-w"), pat(150) + lock(400, 330, "col on-a")],
  note: [pat(230) + '<i class="band" style="inset:0 auto 0 0;width:150px;background:var(--deep)"></i>' + lock(700, 560, "col on-a badge"), lock(620, 240, "row on-w")],
  rollup: [`${pat(240)}<i class="band" style="inset:880px 0 0;background:var(--cream);clip-path:polygon(0 12%,100% 0,100% 100%,0 100%)"></i><div style="align-self:start;margin-top:250px">${lock(700, 520, "col on-a badge")}</div><div class="txt" style="inset:1130px 110px auto;font-size:66px;line-height:2">${say("<b>أهلاً بكم</b>تعرّفوا على خدماتنا<br>وتواصلوا معنا", "<b>Welcome</b>See what we do<br>and get in touch")}</div><div class="foot" style="height:190px"></div>`,
    lock(640, 560, "col on-w badge")]
};
function shot(k) {
  const s = shots[k], n = s.i.length, item = names[k][L];
  const layers = s.i.map((id, i) => `<div class="ly m${id}" style="--m:url(assets/m-${k}-m.webp);--y:${n > 1 ? i / (n - 1) * 100 : 0}%;--h:${n * 100}%">${
    s.f.map((f, j) => f[0] === id ? `<div class="f3" style="width:${f[1]}px;height:${f[2]}px;transform:matrix3d(${f[3]})">${art[k][j]}</div>` : "").join("")}</div>`).join("");
  return `<section class="slide shot" data-shot="${k}" data-item="${item}" aria-label="${item}"><div class="plane">${layers}<img class="sh" src="assets/m-${k}.webp" alt="">${s.g ? `<img class="gl" src="assets/m-${k}-g.webp" alt="">` : ""}</div></section>`;
}

// التجربة التفاعلية
const scene = $("#scene"), text = $("#sign-text"), track = $("#track"), blank = $("#blank"), tabs = $("#things"),
      nameBox = $("#shop-name"), light = $("#light"), order = $("#order"), looks = $$(".looks button"), fonts = $$(".fonts button");
let dx = -.6, dy = 1, tick = 0, slides = $$(".slide"), things = [], at = 0, picked = -1, kindNow = -1;
const press = (list, b) => list.forEach(x => x.setAttribute("aria-pressed", x === b));
const pressed = list => list.find(b => b.getAttribute("aria-pressed") === "true");
const glows = { teal: "#19C8FF", wine: "#FF2B5E", green: "#2BFF88", black: "#FFB53D" };
function depth() {
  tick = 0;
  const s = parseFloat(getComputedStyle(text).fontSize) / 150, kind = pressed(fonts).dataset.font;
  if (kind === "neon") {
    const c = glows[scene.dataset.look];
    text.style.textShadow = [3, 9, 20, 42, 70].map(r => `0 0 ${r * s}px ${c}`).join();
    return;
  }
  const edge = kind === "gold" ? ["#B98514", "#5E3F06"] : ["#D9B236", "#7C6118"];
  text.style.textShadow = Array.from({ length: 7 }, (_, i) =>
    `${(dx * (i + 1) * s).toFixed(2)}px ${(dy * (i + 1) * s).toFixed(2)}px 0 ${edge[i < 3 ? 0 : 1]}`
  ).join() + `, ${dx * 11 * s}px ${dy * 13 * s}px ${10 * s}px rgb(0 15 30/.55)`;
}
// الاسم يكبر ويصغر ليملأ مكانه على كل منتج
function fit() {
  for (const p of $$(".plane", track)) p.style.transform = `scale(${scene.clientWidth / 1600})`;
  for (const l of $$(".lock", track)) {
    l.style.fontSize = "100px";
    l.style.fontSize = Math.min(l.dataset.w / l.offsetWidth, l.dataset.h / l.offsetHeight) * 100 + "px";
  }
  depth();
}
const kindBox = $("#kinds");
kindBox.innerHTML = kinds.map(k => `<button type="button" aria-pressed="false">${svg(k.d)}${k.n[L]}</button>`).join("");
const kindBtns = $$("button", kindBox);
function setKind(i) {
  if (i === kindNow) return;
  kindNow = i;
  press(kindBtns, kindBtns[i]);
  const k = kinds[i];
  slides.slice(1).forEach(s => s.remove());
  track.insertAdjacentHTML("beforeend", k.s.map(shot).join(""));
  slides = $$(".slide", track);
  tabs.innerHTML = [say("لوحة", "Sign"), ...k.s.map(x => names[x][L])].map((x, j) => `<button type="button" aria-pressed="${j === at}">${x}</button>`).join("");
  things = $$("button", tabs);
  things.forEach((b, j) => b.addEventListener("click", () => go(j)));
  for (const el of $$(".ico", track)) el.innerHTML = svg(k.d);
  for (const el of $$(".tg", track)) el.textContent = k.t[L];
  const tile = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80' fill='none' stroke='#fff' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path transform='translate(8 8)' d='${k.d}'/><path transform='translate(48 48)' d='${k.d}'/><path fill='#fff' stroke='none' d='m60 17 3 3-3 3-3-3zM20 57l3 3-3 3-3-3z'/></svg>`;
  scene.style.setProperty("--pat", `url("data:image/svg+xml,${encodeURIComponent(tile)}")`);
}
kindBtns.forEach((b, i) => b.addEventListener("click", () => { picked = i; update(); go(at || 1); }));
const step = () => slides[1].getBoundingClientRect().left - slides[0].getBoundingClientRect().left;
const go = (i, smooth = !calm) => track.scrollTo({ left: i * step(), behavior: smooth ? "smooth" : "instant" });
track.addEventListener("scroll", () => {
  const i = Math.round(track.scrollLeft / step());
  if (i === at || !slides[i]) return;
  at = i;
  press(things, things[i]);
  $("#try").classList.toggle("not-sign", i > 0);
}, { passive: true });
function update() {
  const name = nameBox.value.trim(), look = pressed(looks), font = pressed(fonts), lit = light.getAttribute("aria-checked") === "true";
  const custom = !!name || picked >= 0 || look.dataset.look !== "teal" || font.dataset.font !== "raised";
  if (custom && !blank.src) blank.src = scene.clientWidth * devicePixelRatio > 900 ? "assets/sign-blank.webp" : "assets/sign-blank-s.webp";
  const auto = kinds.findIndex(k => k.re.test(name + " "));
  setKind(picked >= 0 ? picked : auto >= 0 ? auto : kindNow >= 0 ? kindNow : 0);
  for (const el of $$(".nm", track)) el.textContent = name || say("اسم مشروعك", "Your name");
  scene.style.setProperty("--glow", glows[look.dataset.look]);
  scene.dataset.kind = font.dataset.font;
  scene.dataset.look = look.dataset.look;
  scene.classList.toggle("custom", custom);
  scene.classList.toggle("lit", lit);
  blank.hidden = !custom;
  fit();
  const k = kinds[kindNow], list = [say("لوحة", "sign"), ...k.s.map(x => names[x][L].toLowerCase())].join(say("، ", ", ")), color = look.getAttribute("aria-label"), type = font.textContent;
  order.href = waLink(!name ? say("مرحباً، أرغب بعرض سعر لهوية مشروعي.", "Hello, I would like a quote for my brand identity.")
    : say(`مرحباً، أرغب بهوية كاملة باسم "${name}" (${k.n[0]})، تشمل: (${list}). اللون: ${color}، أحرف اللوحة: ${type}، ${lit ? "مع إضاءة" : "بدون إضاءة"}.`,
      `Hello, I would like a full identity for "${name}" (${k.n[1]}), including: ${list}. Color: ${color}. Sign letters: ${type}, ${lit ? "with lighting" : "no lighting"}.`));
}
const flip = () => light.setAttribute("aria-checked", light.getAttribute("aria-checked") !== "true");

// عرض تلقائي قصير يتوقف عند أول تفاعل
const wait = ms => new Promise(r => setTimeout(r, ms));
let demo = !calm;
async function playDemo() {
  await wait(1800);
  const name = say("مجوهرات النور", "Noor Jewelry");
  if (!demo) return;
  press(looks, looks[1]);
  for (let i = 1; i <= name.length; i++) {
    if (!demo) return;
    nameBox.value = name.slice(0, i);
    update();
    text.classList.add("typing");
    await wait(80);
  }
  text.classList.remove("typing");
  for (const [slide, look, font] of [[0, 1, 2], [1, 1, 2], [2, 3, 2], [3, 2, 0]]) {
    await wait(1700);
    if (!demo) return;
    press(looks, looks[look]); press(fonts, fonts[font]);
    update(); go(slide);
  }
  await wait(2600);
  stopDemo();
}
function stopDemo() {
  if (!demo) return;
  demo = false;
  text.classList.remove("typing");
  nameBox.value = "";
  press(looks, looks[0]); press(fonts, fonts[0]);
  update();
  if (at === slides.length - 1) go(0);
}
for (const type of ["pointerdown", "focusin", "keydown"]) $(".hero").addEventListener(type, stopDemo, true);

order.addEventListener("click", update);
nameBox.addEventListener("input", () => { picked = picked >= 0 && kinds.some(k => k.re.test(nameBox.value + " ")) ? -1 : picked; update(); });
looks.forEach(b => b.addEventListener("click", () => { press(looks, b); update(); }));
fonts.forEach(b => b.addEventListener("click", () => { press(fonts, b); update(); go(0); }));
light.addEventListener("click", () => { flip(); update(); go(0); });
$(".pull").addEventListener("click", () => { flip(); update(); });
$("#try").addEventListener("submit", e => { e.preventDefault(); nameBox.blur(); });
$(".hero").addEventListener("pointermove", e => {
  const r = scene.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  dx = Math.max(-1.6, Math.min(1.6, (.5 - x) * 2.6));
  dy = Math.max(.4, Math.min(1.6, 1.3 - y * .8));
  if (!calm && e.pointerType === "mouse") {
    scene.style.setProperty("--ry", (Math.max(-1, Math.min(2, x)) - .5) * 7 + "deg");
    scene.style.setProperty("--rx", (.5 - Math.max(0, Math.min(1, y))) * 6 + "deg");
  }
  scene.style.setProperty("--mx", x * 100 + "%");
  scene.style.setProperty("--my", y * 100 + "%");
  scene.classList.toggle("hovering", at === 0 && x > 0 && x < 1 && y > 0 && y < 1);
  tick ||= requestAnimationFrame(depth);
});
$(".hero").addEventListener("pointerleave", () => {
  scene.classList.remove("hovering");
  scene.style.setProperty("--rx", "0deg");
  scene.style.setProperty("--ry", "0deg");
});
update();
new ResizeObserver(fit).observe(scene);
document.fonts?.ready.then(fit);
playDemo();
new IntersectionObserver(([e]) => $(".wa").classList.toggle("away", e.isIntersecting)).observe($("#try"));

// أيقونات الخدمات
const icons = {
  sign: "M3 4h18v9H3ZM8 13v8M16 13v8M7 8.5h10", print: "M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Z", brand: "m12 3 9 9-9 9-9-9Zm0 5 4 4-4 4-4-4Z",
  box: "m12 2 9 5v10l-9 5-9-5V7Zm0 10 9-5M12 12 3 7M12 12v10", paper: "M6 2h9l4 4v16H6ZM15 2v4h4M9 11h7M9 15h7M9 7h3", stand: "M4 21V6l8-3 8 3v15M2 21h20M9 21v-8h6v8M4 10h16"
};
for (const el of $$(".sico")) el.innerHTML = svg(icons[el.dataset.s]);

// الخدمات: كل اسم يفتح شرحه ويبدّل الصورة
const svcs = $$(".svc"), svcImg = $("#svc-img");
svcs.forEach(s => $("h3 button", s).addEventListener("click", e => {
  const b = e.currentTarget;
  for (const o of svcs) { o.classList.toggle("on", o === s); $("h3 button", o).setAttribute("aria-expanded", o === s); }
  svcImg.src = b.dataset.img;
  $("#svc-cap").textContent = b.dataset.cap;
}));

// طلب السعر: ملخص حي ورسالة جاهزة
const form = $("#quote-form"), status = $("#form-status"), send = $("[type=submit]", form), radios = $$("[name=service]", form);
const qw = $("#q-w"), qh = $("#q-h"), qn = $("#q-n"), inst = $("#q-inst"), note = $("#q-note");
const needsSize = i => i !== 2 && i !== 3 && i !== 4, needsInst = i => i === 0 || i === 1 || i === 5;
function quote() {
  const r = radios.find(x => x.checked), i = +r.dataset.i, w = +qw.value, h = +qh.value, sized = needsSize(i) && w > 0 && h > 0;
  $("#size").hidden = !needsSize(i);
  $("#inst-row").hidden = !needsInst(i);
  const rows = [[say("الخدمة", "Service"), r.value]];
  if (sized) rows.push([say("المقاس", "Size"), `${w} × ${h} ${say("سم", "cm")}`]);
  rows.push([say("الكمية", "Quantity"), Math.max(1, +qn.value || 1)], [say("التصميم", "Design"), $("[name=design]:checked", form).value], [say("المدينة", "City"), $("[name=city]:checked", form).value]);
  if (needsInst(i)) rows.push([say("التركيب", "Installation"), inst.checked ? say("مطلوب", "Yes") : say("غير مطلوب", "No")]);
  $("#sum").replaceChildren(...rows.map(([a, b]) => {
    const d = document.createElement("div"), t = document.createElement("dt"), v = document.createElement("dd");
    t.textContent = a; v.textContent = b; d.append(t, v);
    return d;
  }));
  const sheet = $("#sheet"), box = $("i", sheet), k = sized ? Math.min(200 / w, 84 / h) : 0;
  sheet.hidden = !sized;
  box.style.width = Math.max(2, w * k) + "px"; box.style.height = Math.max(2, h * k) + "px";
  $("span", sheet).textContent = sized ? (w * h / 1e4).toLocaleString("en", { maximumFractionDigits: 2 }) + " m²" : "";
  const msg = [say("مرحباً، أرغب بعرض سعر:", "Hello, I would like a quote:"), ...rows.map(x => `- ${x[0]}: ${x[1]}`), ...(note.value.trim() ? [say("- ملاحظات: ", "- Notes: ") + note.value.trim()] : [])].join("\n");
  $("#q-wa").href = waLink(msg);
  $("#q-msg").value = msg;
}
form.addEventListener("input", quote);
$$(".qty button").forEach(b => b.addEventListener("click", () => { qn.value = Math.max(1, (+qn.value || 1) + +b.dataset.d); quote(); }));
$$(".ask").forEach(a => a.addEventListener("click", () => { radios[a.dataset.service].checked = true; quote(); }));
quote();

// الإرسال بالبريد (EmailJS، تُحمّل المكتبة عند الحاجة فقط)
let mailer;
const loadMailer = () => mailer ||= new Promise((ok, no) => {
  const js = document.createElement("script");
  js.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
  js.onload = ok;
  js.onerror = () => { mailer = null; no(new Error("EmailJS")); };
  document.head.append(js);
});
$("#q-mail").addEventListener("click", e => {
  const box = $("#mailbox");
  box.hidden = !box.hidden;
  e.currentTarget.setAttribute("aria-expanded", !box.hidden);
  if (!box.hidden) { $("input", box).focus(); loadMailer().catch(() => {}); }
});
form.addEventListener("submit", async e => {
  e.preventDefault();
  if ($("#mailbox").hidden) return;
  send.disabled = true;
  status.className = "";
  status.textContent = say("جارٍ إرسال الطلب…", "Sending your request…");
  try {
    await loadMailer();
    emailjs.init({ publicKey: "_U9ZlKq8h-5-IMELy" });
    await emailjs.sendForm("service_4z551gs", "template_j7ytvkd", form);
    status.textContent = say("وصلنا طلبك، وسنتواصل معك قريباً.", "We received your request and will contact you soon.");
  } catch (err) {
    console.error(err);
    status.className = "bad";
    status.textContent = say("لم يُرسل الطلب. أعد المحاولة أو أرسله على واتساب.", "Your request was not sent. Try again or send it on WhatsApp.");
  } finally {
    send.disabled = false;
  }
});

// عارض الصور
const items = $$(".item"), box = $("#viewer"), pic = $("img", box);
let now = 0;
function show(n) {
  now = (n + items.length) % items.length;
  const it = items[now];
  pic.src = $("button", it).dataset.full;
  pic.alt = $("img", it).alt;
  $("b", box).textContent = $("b", it).textContent;
  $("span", box).textContent = $(".cap>span", it).textContent;
}
items.forEach((it, i) => $("button", it).addEventListener("click", () => { show(i); box.showModal(); }));
$(".next", box).addEventListener("click", () => show(now + 1));
$(".prev", box).addEventListener("click", () => show(now - 1));
$(".close", box).addEventListener("click", () => box.close());
$(".pic", box).addEventListener("click", e => { if (e.target !== pic) box.close(); });
box.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") show(now + (ar ? 1 : -1));
  if (e.key === "ArrowRight") show(now + (ar ? -1 : 1));
});

// زر العودة إلى الأعلى
const toTop = $(".to-top");
new IntersectionObserver(([e]) => toTop.classList.toggle("show", !e.isIntersecting)).observe($(".hero"));
toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }));
