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
const scene = $("#scene"), text = $("#sign-text"), plane = $("#plane"), blank = $("#blank"),
      nameBox = $("#shop-name"), light = $("#light"), order = $("#order"), looks = $$(".looks button");
let dx = -.6, dy = 1, tick = 0;

// شكل الأحرف: بارزة بحافة ذهبية مثل لوحتنا، أو نيون، أو ذهبية. الظل يتبع اتجاه المؤشر
const fonts = $$(".fonts button"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const pressed = list => list.find(b => b.getAttribute("aria-pressed") === "true");
const glows = { teal: "#19C8FF", red: "#FF2B4E", green: "#2BFF88", purple: "#C04BFF" };
function depth() {
  tick = 0;
  const s = parseFloat(text.style.fontSize || 100) / 150, kind = pressed(fonts).dataset.font;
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
// الخط يكبر ويصغر ليملأ اللوحة
function fit() {
  plane.style.transform = `scale(${scene.clientWidth / 1600})`;
  text.style.fontSize = "100px";
  text.style.fontSize = Math.min(910 / (text.offsetWidth || 1), 1.75) * 100 + "px";
  depth();
}
// صورة اللوحة الفارغة تُحمّل فقط عند بدء التجربة
function loadBlank() {
  if (blank.src) return;
  blank.src = scene.clientWidth * devicePixelRatio > 900 ? "assets/sign-blank.webp" : "assets/sign-blank-s.webp";
}
function update() {
  const name = nameBox.value.trim(), look = pressed(looks), font = pressed(fonts);
  const lit = light.getAttribute("aria-checked") === "true", custom = !!name || look.dataset.look !== "teal" || font.dataset.font !== "raised";
  if (custom) loadBlank();
  text.textContent = name || "اسم محلك";
  text.dataset.font = font.dataset.font;
  scene.dataset.look = look.dataset.look;
  scene.classList.toggle("custom", custom);
  scene.classList.toggle("lit", lit);
  blank.hidden = !custom;
  fit();
  order.href = "https://wa.me/963995500610?text=" + encodeURIComponent(name
    ? `مرحباً، أرغب بلوحة لمحلي باسم "${name}"، شكل الأحرف: ${font.textContent}، لون اللوحة: ${look.getAttribute("aria-label")}، ${lit ? "مع إضاءة" : "بدون إضاءة"}.`
    : "مرحباً، أرغب بعرض سعر للوحة محل.");
}
const press = (list, b) => list.forEach(x => x.setAttribute("aria-pressed", x === b));
const flip = () => light.setAttribute("aria-checked", light.getAttribute("aria-checked") !== "true");

// عرض تلقائي قصير: تُكتب أسماء على اللوحة ثم تعود لوحتنا. يتوقف عند أول تفاعل
const wait = ms => new Promise(r => setTimeout(r, ms));
let demo = !calm;
async function playDemo() {
  await wait(2200);
  if (!demo) return;
  loadBlank();
  await blank.decode().catch(() => {});
  for (const [name, look, font] of [["مخبز الشام", 1, 0], ["كافيه ياسمين", 3, 1], ["مجوهرات النور", 2, 2]]) {
    if (!demo) return;
    press(looks, looks[look]); press(fonts, fonts[font]);
    for (let i = 1; i <= name.length; i++) {
      if (!demo) return;
      nameBox.value = name.slice(0, i);
      update();
      text.classList.add("typing");
      await wait(95);
    }
    text.classList.remove("typing");
    await wait(1700);
  }
  if (demo) stopDemo();
}
function stopDemo() {
  if (!demo) return;
  demo = false;
  text.classList.remove("typing");
  nameBox.value = "";
  press(looks, looks[0]); press(fonts, fonts[0]);
  update();
}
for (const type of ["pointerdown", "focusin", "keydown"]) $(".hero").addEventListener(type, stopDemo, true);

nameBox.addEventListener("focus", loadBlank);
nameBox.addEventListener("input", update);
for (const list of [looks, fonts]) list.forEach(b => b.addEventListener("click", () => { press(list, b); update(); }));
light.addEventListener("click", () => { flip(); update(); });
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
