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

const say = (a, e) => ar ? a : e;
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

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

// أيقونات الخدمات
const icons = {
  sign: "M3 4h18v9H3ZM8 13v8M16 13v8M7 8.5h10", print: "M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Z", brand: "m12 3 9 9-9 9-9-9Zm0 5 4 4-4 4-4-4Z",
  box: "m12 2 9 5v10l-9 5-9-5V7Zm0 10 9-5M12 12 3 7M12 12v10", paper: "M6 2h9l4 4v16H6ZM15 2v4h4M9 11h7M9 15h7M9 7h3", stand: "M4 21V6l8-3 8 3v15M2 21h20M9 21v-8h6v8M4 10h16"
};
for (const el of $$(".sico")) el.innerHTML = svg(icons[el.dataset.s]);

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
  const area = $("#sheet"), box = $("i", area), k = sized ? Math.min(200 / w, 84 / h) : 0;
  area.hidden = !sized;
  box.style.width = Math.max(2, w * k) + "px"; box.style.height = Math.max(2, h * k) + "px";
  $("span", area).textContent = sized ? (w * h / 1e4).toLocaleString("en", { maximumFractionDigits: 2 }) + " m²" : "";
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
