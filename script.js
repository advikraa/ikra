const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ar = document.documentElement.lang === "ar", calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

// قائمة الموبايل
const menu = $(".menu"), nav = $(".top nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

// معرض الخدمات: لوح واحد مفتوح، ويتنقل وحده إلى أن يتدخل الزائر
const hall = $(".hall"), panes = $$(".pane"), wide = matchMedia("(min-width:761px)");
let open = 0, turn;
function reveal(i) {
  open = (i + panes.length) % panes.length;
  panes.forEach((p, n) => { p.classList.toggle("on", n === open); $("button", p).setAttribute("aria-expanded", n === open); });
}
const stop = () => { clearInterval(turn); hall.classList.remove("auto"); };
panes.forEach((p, i) => {
  p.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && wide.matches) { stop(); reveal(i); } });
  p.addEventListener("click", e => { if (!e.target.closest("a")) { stop(); reveal(i); } });
  p.addEventListener("focusin", () => { stop(); if (open !== i) reveal(i); });
  p.addEventListener("pointermove", e => {
    const r = p.getBoundingClientRect();
    p.style.setProperty("--mx", (e.clientX - r.left) / r.width * 100 + "%"); p.style.setProperty("--my", (e.clientY - r.top) / r.height * 100 + "%");
  });
});
if (!calm) { hall.classList.add("auto"); turn = setInterval(() => { if (!document.hidden && scrollY < innerHeight * .6) reveal(open + 1); }, 4200); }
new IntersectionObserver(([e]) => $(".wa").classList.toggle("away", e.isIntersecting)).observe($(".intro"));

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
