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

// سماكة الأحرف بحافة ذهبية مثل لوحتنا، وتتبع اتجاه المؤشر
function depth() {
  tick = 0;
  const s = parseFloat(text.style.fontSize || 100) / 150;
  text.style.textShadow = Array.from({ length: 7 }, (_, i) =>
    `${(dx * (i + 1) * s).toFixed(2)}px ${(dy * (i + 1) * s).toFixed(2)}px 0 ${i < 3 ? "#D9B236" : "#7C6118"}`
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
  const name = nameBox.value.trim(), look = looks.find(b => b.getAttribute("aria-pressed") === "true");
  const lit = light.getAttribute("aria-checked") === "true", custom = !!name || look.dataset.look !== "teal";
  if (custom) loadBlank();
  text.textContent = name || "اسم محلك";
  scene.dataset.look = look.dataset.look;
  scene.classList.toggle("custom", custom);
  scene.classList.toggle("lit", lit);
  blank.hidden = !custom;
  fit();
  order.href = "https://wa.me/963995500610?text=" + encodeURIComponent(name
    ? `مرحباً، أرغب بلوحة لمحلي باسم "${name}"، لون اللوحة: ${look.getAttribute("aria-label")}، ${lit ? "مع إضاءة" : "بدون إضاءة"}.`
    : "مرحباً، أرغب بعرض سعر للوحة محل.");
}
nameBox.addEventListener("focus", loadBlank);
nameBox.addEventListener("input", update);
looks.forEach(b => b.addEventListener("click", () => {
  looks.forEach(x => x.setAttribute("aria-pressed", x === b));
  update();
}));
light.addEventListener("click", () => {
  light.setAttribute("aria-checked", light.getAttribute("aria-checked") !== "true");
  update();
});
$("#try").addEventListener("submit", e => { e.preventDefault(); nameBox.blur(); });
$(".hero").addEventListener("pointermove", e => {
  const r = scene.getBoundingClientRect();
  dx = Math.max(-1.6, Math.min(1.6, (r.left + r.width / 2 - e.clientX) / r.width * 2.6));
  dy = Math.max(.4, Math.min(1.6, 1.3 - (e.clientY - r.top) / r.height * .8));
  tick ||= requestAnimationFrame(depth);
});
new ResizeObserver(fit).observe(scene);
document.fonts?.ready.then(fit);
update();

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
