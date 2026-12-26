const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// قائمة الموبايل
const menu = $(".menu"), nav = $(".top nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

// لوحة المحل التفاعلية: صورة لوحتنا الحقيقية، ويحل اسم الزائر محل اسمنا
const scene = $("#scene"), text = $("#sign-text"), locks = $$(".lock"), planes = $$(".plane"), track = $("#track"), slides = $$(".slide"), things = $$(".things button"),
      blank = $("#blank"),
      nameBox = $("#shop-name"), light = $("#light"), order = $("#order"), looks = $$(".looks button");
let dx = -.6, dy = 1, tick = 0;

// شكل الأحرف: بارزة بحافة ذهبية مثل لوحتنا، أو نيون، أو ذهبية. الظل يتبع اتجاه المؤشر
const fonts = $$(".fonts button"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const press = (list, b) => list.forEach(x => x.setAttribute("aria-pressed", x === b));
const pressed = list => list.find(b => b.getAttribute("aria-pressed") === "true");
const glows = { teal: "#19C8FF", red: "#FF2B4E", green: "#2BFF88", purple: "#C04BFF" };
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
// الخط يكبر ويصغر ليملأ مكانه على كل منتج
function fit() {
  for (const p of planes) p.style.transform = `scale(${scene.clientWidth / 1600})`;
  for (const l of locks) {
    l.style.fontSize = "100px";
    l.style.fontSize = Math.min(l.dataset.w / l.offsetWidth, l.dataset.h / l.offsetHeight) * 100 + "px";
  }
  text.style.fontSize = "";
  depth();
}
// أنواع النشاط: أيقونة ونقشة وعبارة لكل نوع، تُختار من كلمات الاسم أو يدوياً
const kinds = [
  ["مخبز", "خبز طازج كل يوم", /مخبز|فرن|خبز|حلويات|معجنات|كيك/, "M12 22V9M12 9c-3-1-4-3-4-5 3 0 4 2 4 5Zm0 0c3-1 4-3 4-5-3 0-4 2-4 5Zm0 5c-3 0-5-2-5-4 3 0 5 1 5 4Zm0 0c3 0 5-2 5-4-3 0-5 1-5 4Zm0 5c-3 0-5-2-5-4 3 0 5 1 5 4Zm0 0c3 0 5-2 5-4-3 0-5 1-5 4Z"],
  ["كافيه", "قهوة على مزاجك", /كاف|قهو|مقهى|بن |cafe|coffee/i, "M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Zm13 1h1.500a2.500 2.500 0 0 1 0 5H17M8 7c-1-1.500 1-2 0-4M12.500 7c-1-1.500 1-2 0-4M3 22h15"],
  ["مطعم", "طعم يجمعنا", /مطعم|مشاوي|شاورما|فلافل|برغر|بيتزا|restaurant/i, "M7 2v7M4 2v5a3 3 0 0 0 6 0V2M7 10v12M17 2c-2 1-3 4-3 7s1 4 3 4V2Zm0 11v9"],
  ["صيدلية", "صحتك أولاً", /صيدل|عياد|دكتور|مركز طبي|طبي|أسنان/, "M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"],
  ["مجوهرات", "بريق يدوم", /مجوهر|ذهب|صاغ|الماس|ساعات/, "M7 4h10l4 6-9 11L3 10Zm-4 6h18M9 10l3 11 3-11-3-6Z"],
  ["أزياء", "أناقة كل يوم", /أزياء|ازياء|ملابس|بوتيك|ألبسة|البسة|أحذية|boutique|fashion/i, "M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3c0 2-2 3-4 3S8 5 8 3Z"],
  ["صالون", "إطلالة تليق بك", /صالون|حلاق|تجميل|بيوتي|سبا|beauty|barber/i, "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.500 8 21 19M8.500 16 21 5"],
  ["متجر", "جودة تستحق الثقة", /./, "M4 10v11h16V10M2 9l2-6h16l2 6c0 2-3 3-5 1-1 2-4 2-5 0-1 2-4 2-5 0-2 2-5 1-5-1Zm7 12v-6h6v6"]
];
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const kindBox = $("#kinds");
kindBox.innerHTML = kinds.map(k => `<button type="button" aria-pressed="false">${svg(k[3])}${k[0]}</button>`).join("");
const kindBtns = $$("button", kindBox);
let picked = -1, kindNow = -1;
function setKind(i) {
  if (i === kindNow) return;
  kindNow = i;
  press(kindBtns, kindBtns[i]);
  const [, tag, , d] = kinds[i];
  for (const el of $$(".ico", track)) el.innerHTML = svg(d);
  for (const el of $$(".tg", track)) el.textContent = tag;
  const tile = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' fill='none' stroke='#fff' stroke-width='1.800' stroke-linecap='round' stroke-linejoin='round'><path transform='translate(4 4)' d='${d}'/><path transform='translate(36 36)' d='${d}'/><path fill='#fff' stroke='none' d='m48 11 5 5-5 5-5-5zM16 43l5 5-5 5-5-5z'/></svg>`;
  scene.style.setProperty("--pat", `url("data:image/svg+xml,${encodeURIComponent(tile)}")`);
}
kindBtns.forEach((b, i) => b.addEventListener("click", () => { picked = i; if (at === 0) press(fonts, pressed(fonts)); update(); }));
// أيقونات الخدمات
const work = {
  sign: "M3 4h18v9H3ZM8 13v8M16 13v8M7 8.500h10", print: "M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Z", brand: "m12 3 9 9-9 9-9-9Zm0 5 4 4-4 4-4-4Z",
  box: "m12 2 9 5v10l-9 5-9-5V7Zm0 10 9-5M12 12 3 7M12 12v10", paper: "M6 2h9l4 4v16H6ZM15 2v4h4M9 11h7M9 15h7M9 7h3", stand: "M4 21V6l8-3 8 3v15M2 21h20M9 21v-8h6v8M4 10h16"
};
for (const el of $$(".sico")) el.innerHTML = svg(work[el.dataset.s]);
// صور المنتجات تُحمّل فقط عند بدء التجربة
let mocks;
function loadMocks() {
  if (mocks) return;
  mocks = true;
  const big = scene.clientWidth * devicePixelRatio > 900 ? "" : "-s";
  for (const i of $$("[data-src]", track)) i.src = i.dataset.src + big + ".webp";
}
let at = 0;
const step = () => slides[1].getBoundingClientRect().left - slides[0].getBoundingClientRect().left;
function go(i, smooth = !calm) {
  loadMocks();
  track.scrollTo({ left: i * step(), behavior: smooth ? "smooth" : "instant" });
}
function mark(i) {
  if (i === at) return;
  at = i;
  press(things, things[i]);
  $("#try").classList.toggle("not-sign", i > 0);
}
track.addEventListener("scroll", () => mark(Math.round(track.scrollLeft / step())), { passive: true });
things.forEach((b, i) => b.addEventListener("click", () => go(i)));
// صورة اللوحة الفارغة تُحمّل فقط عند بدء التجربة
function loadBlank() {
  if (blank.src) return;
  blank.src = scene.clientWidth * devicePixelRatio > 900 ? "assets/sign-blank.webp" : "assets/sign-blank-s.webp";
}
function update() {
  const name = nameBox.value.trim(), look = pressed(looks), font = pressed(fonts);
  const lit = light.getAttribute("aria-checked") === "true", custom = !!name || picked >= 0 || look.dataset.look !== "teal" || font.dataset.font !== "raised";
  if (custom) loadBlank();
  const shown = name || "اسم محلك", auto = kinds.findIndex(k => k[2].test(shown));
  setKind(picked >= 0 ? picked : name ? auto : kinds.length - 1);
  for (const l of locks) $(".nm", l).textContent = shown;
  scene.style.setProperty("--glow", glows[look.dataset.look]);
  text.dataset.font = scene.dataset.kind = font.dataset.font;
  scene.dataset.look = look.dataset.look;
  scene.classList.toggle("custom", custom);
  scene.classList.toggle("lit", lit);
  blank.hidden = !custom;
  fit();
  order.href = "https://wa.me/963995500610?text=" + encodeURIComponent(name
    ? `مرحباً، أرغب بهوية كاملة لمحلي باسم "${name}" (${kinds[kindNow][0]})، تشمل: (لوحة، بطاقات، تغليف، أكواب، سيارة). اللون: ${look.getAttribute("aria-label")}، شكل الأحرف: ${font.textContent}، ${lit ? "اللوحة مع إضاءة" : "اللوحة بدون إضاءة"}. أكثر شيء أعجبني: ${slides[at].dataset.item}.`
    : "مرحباً، أرغب بعرض سعر لهوية محلي.");
}
const flip = () => light.setAttribute("aria-checked", light.getAttribute("aria-checked") !== "true");

// عرض تلقائي قصير: تُكتب أسماء على اللوحة ثم تعود لوحتنا. يتوقف عند أول تفاعل
const wait = ms => new Promise(r => setTimeout(r, ms));
let demo = !calm;
async function playDemo() {
  await wait(2000);
  if (!demo) return;
  loadBlank(); loadMocks();
  await blank.decode().catch(() => {});
  const name = "كافيه ياسمين";
  press(looks, looks[1]);
  for (let i = 1; i <= name.length; i++) {
    if (!demo) return;
    nameBox.value = name.slice(0, i);
    update();
    text.classList.add("typing");
    await wait(95);
  }
  text.classList.remove("typing");
  for (const [slide, look, font] of [[0, 3, 1], [1, 2, 2], [2, 2, 0], [3, 1, 0], [4, 3, 0]]) {
    await wait(1500);
    if (!demo) return;
    press(looks, looks[look]); press(fonts, fonts[font]);
    update(); go(slide);
  }
  await wait(2400);
  if (demo) stopDemo();
}
function stopDemo() {
  if (!demo) return;
  demo = false;
  text.classList.remove("typing");
  nameBox.value = "";
  press(looks, looks[0]); press(fonts, fonts[0]);
  update();
  go(at === slides.length - 1 && !nameBox.matches(":focus") ? 0 : at);
}
for (const type of ["pointerdown", "focusin", "keydown"]) $(".hero").addEventListener(type, stopDemo, true);

nameBox.addEventListener("focus", () => { loadBlank(); loadMocks(); });
order.addEventListener("click", update);
nameBox.addEventListener("input", update);
for (const list of [looks, fonts]) list.forEach(b => b.addEventListener("click", () => { press(list, b); update(); }));
light.addEventListener("click", () => { flip(); update(); go(0); });
$(".pull").addEventListener("click", () => { flip(); update(); });
$("#try").addEventListener("submit", e => { e.preventDefault(); nameBox.blur(); });
$(".hero").addEventListener("pointermove", e => {
  const r = scene.getBoundingClientRect();
  dx = Math.max(-1.6, Math.min(1.6, (r.left + r.width / 2 - e.clientX) / r.width * 2.6));
  dy = Math.max(.4, Math.min(1.6, 1.3 - (e.clientY - r.top) / r.height * .8));
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  if (!calm && e.pointerType === "mouse") {
    scene.style.setProperty("--ry", (Math.max(-1, Math.min(2, x)) - .5) * 9 + "deg");
    scene.style.setProperty("--rx", (.5 - Math.max(0, Math.min(1, y))) * 8 + "deg");
  }
  scene.style.setProperty("--mx", x * 100 + "%");
  scene.style.setProperty("--my", y * 100 + "%");
  scene.classList.toggle("hovering", x > 0 && x < 1 && y > 0 && y < 1);
  tick ||= requestAnimationFrame(depth);
});
$(".hero").addEventListener("pointerleave", () => {
  scene.classList.remove("hovering");
  scene.style.setProperty("--rx", "0deg");
  scene.style.setProperty("--ry", "0deg");
});
new ResizeObserver(fit).observe(scene);
document.fonts?.ready.then(fit);
update();
playDemo();

// زر واتساب العائم يظهر بعد تجاوز الواجهة، حتى لا يغطي زر الطلب
new IntersectionObserver(([e]) => $(".wa").classList.toggle("away", e.isIntersecting)).observe($("#try"));

const items = $$(".item");

// عارض الصور
const box = $("#viewer"), pic = $("img", box);
let now = 0;
function show(n) {
  const list = items;
  now = (n + list.length) % list.length;
  const img = $("img", list[now]);
  pic.src = $("button", list[now]).dataset.full;
  pic.alt = img.alt;
  $("b", box).textContent = $("b", list[now]).textContent;
  $("span", box).textContent = $("figcaption span", list[now]).textContent;
}
items.forEach(i => $("button", i).addEventListener("click", () => {
  show(items.indexOf(i));
  box.showModal();
}));
$(".next", box).addEventListener("click", () => show(now + 1));
$(".prev", box).addEventListener("click", () => show(now - 1));
$(".close", box).addEventListener("click", () => box.close());
$(".pic", box).addEventListener("click", e => { if (e.target !== pic) box.close(); });
box.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") show(now + 1);
  if (e.key === "ArrowRight") show(now - 1);
});

// نموذج التواصل (EmailJS، تُحمّل المكتبة عند الحاجة فقط)
let mailer;
const loadMailer = () => mailer ||= new Promise((ok, no) => {
  const js = document.createElement("script");
  js.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
  js.onload = ok;
  js.onerror = () => { mailer = null; no(new Error("EmailJS")); };
  document.head.append(js);
});
const form = $("#contact-form"), status = $("#form-status"), send = $("button", form);
form.addEventListener("focusin", () => loadMailer().catch(() => {}), { once: true });
form.addEventListener("submit", async e => {
  e.preventDefault();
  send.disabled = true;
  status.className = "";
  status.textContent = "جارٍ إرسال الرسالة…";
  try {
    await loadMailer();
    emailjs.init({ publicKey: "_U9ZlKq8h-5-IMELy" });
    await emailjs.sendForm("service_4z551gs", "template_j7ytvkd", form);
    form.reset();
    status.textContent = "وصلتنا رسالتك، وسنتواصل معك قريباً.";
  } catch (err) {
    console.error(err);
    status.className = "bad";
    status.textContent = "لم تُرسل الرسالة. أعد المحاولة أو راسلنا على واتساب.";
  } finally {
    send.disabled = false;
  }
});

// زر العودة إلى الأعلى يظهر بعد تجاوز الواجهة
const toTop = $(".to-top");
new IntersectionObserver(([e]) => toTop.classList.toggle("show", !e.isIntersecting)).observe($(".hero"));
toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }));
