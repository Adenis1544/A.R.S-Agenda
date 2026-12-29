const SUPER_ADMIN_PIN = "41544";
const OWNER_PHONE = "5363139145";
const OWNER_CARD = "9212-1299-7180-2139";

const ADMIN_PIN = "1544";
const CARD_NUMBER = "9212-1299-7180-2139";
const DEFAULT_HERO = "1798409224890.jpg";
const APP_ICON = "1000066179.jpg";

const DEFAULT_SETTINGS = {
  shopName: "ADENIS R.S BARBER",
  phone: "5363139145",
  municipality: "Guáimaro",
  homeFee: 1000,
  deliveryFee: 200,
  weekText: "Lunes a Sábado: 8:00 AM – 12:00 PM | 1:00 PM – 6:00 PM",
  sunText: "Domingos: 9:00 AM – 2:00 PM",
  lunchNote: "Nota: Descanso de 12:00 PM a 1:00 PM para el almuerzo (por un extra se trabaja sin descanso).",
  heroImg: ""
};

const DEFAULT_SERVICES = [
  { id: "rizos", name: "Definición de Rizos", category: "Cortes", price: 1000, mins: 45, img: "" },
  { id: "machimbrado_normal", name: "Machimbrado normal", category: "Cortes", price: 1000, mins: 45, img: "" },
  { id: "machimbrado_tupido", name: "Machimbrado tupido", category: "Cortes", price: 1200, mins: 45, img: "" },
  { id: "dominicano", name: "Dominicano", category: "Cortes", price: 1200, mins: 45, img: "" },
  { id: "mohicano", name: "Mohicano", category: "Cortes", price: 1200, mins: 45, img: "" },
  { id: "normal", name: "Corte Normal", category: "Cortes", price: 500, mins: 30, img: "" },
  { id: "numero_parejo", name: "Número parejo", category: "Cortes", price: 200, mins: 20, img: "" },
  { id: "barba", name: "Barba", category: "Barba/Cejas", price: 300, mins: 15, img: "" },
  { id: "ceja", name: "Ceja", category: "Barba/Cejas", price: 200, mins: 10, img: "" },
  { id: "diseno", name: "Diseño", category: "Barba/Cejas", price: 300, mins: 15, img: "" },
  { id: "combo_corte_barba", name: "Combo: Corte + Barba + Cejas", category: "Combos", price: 1300, mins: 60, img: "" }
];

const DEFAULT_PRODUCTS = [
  { id: "peines_guia", name: "Peines guía", category: "Herramientas", desc: "Juego de guías para degradados.", price: 2000, img: "" },
  { id: "barberito", name: "Barberito", category: "Herramientas", desc: "Navaja/perfilador para detalles.", price: 3000, img: "" },
  { id: "tijeras_doradas", name: "Tijeras doradas", category: "Herramientas", desc: "Corte y entresacado de precisión.", price: 10000, img: "" },
  { id: "sacudidor", name: "Sacudidor", category: "Herramientas", desc: "Limpia restos de cabello al instante.", price: 5000, img: "" },
  { id: "atomizador", name: "Atomizador", category: "Herramientas", desc: "Bruma fina para humedecer.", price: 2500, img: "" },
  { id: "cepillo", name: "Cepillo", category: "Herramientas", desc: "Cepillo de barbería para acabado.", price: 1800, img: "" },
  { id: "cera_polvo", name: "Cera en polvo", category: "Cuidado", desc: "Volumen y textura sin brillo.", price: 1800, img: "" },
  { id: "gel", name: "Gel", category: "Cuidado", desc: "Fijación firme para peinados.", price: 2300, img: "" }
];

function sanitizeImgUrl(url) {
  if (!url || typeof url !== "string") return "";
  const u = url.trim();
  if (
    u.startsWith("data:image/") ||
    u.startsWith("https://") ||
    u === DEFAULT_HERO ||
    u === APP_ICON ||
    /^\.\/[\w./-]+\.(jpg|jpeg|png|webp)$/i.test(u)
  ) return u;
  return "";
}

const getStore = (k, def) => {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : def;
  } catch {
    return def;
  }
};
const setStore = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    showToast("Almacenamiento lleno. Elimina fotos antiguas.");
    return false;
  }
};

function formatDateLocalISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function getLocalTodayISO() {
  return formatDateLocalISO(new Date());
}
function addDaysISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatDateLocalISO(d);
}
function daysRemaining(isoDate) {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const exp = new Date(isoDate + "T00:00:00");
  return Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
}
function slotToMinutes(slot = "00:00") {
  const [h, m] = String(slot).split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

let barbers = getStore("ab_barbers", [
  { id: "owner", name: "ADENIS R.S BARBER (Dueño)", phone: OWNER_PHONE, pin: ADMIN_PIN, planName: "Dueño / Ilimitado", expiresAt: "2099-12-31", isOwner: true }
]);
let currentBarberSession = null;
let pendingRescheduleId = null;

function toggleSideMenu(open) {
  document.getElementById("sideMenu").classList.toggle("open", open);
  document.getElementById("menuOverlay").classList.toggle("show", open);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    toggleSideMenu(false);
    closeLightbox();
    closeRegisterBarber();
    closeAdmin();
    closeSuperAdmin();
  }
});

["lightboxModal", "registerBarberModal", "adminModal", "superAdminModal"].forEach((id) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener("click", (e) => {
    if (e.target === el) el.style.display = "none";
  });
});

async function sharePage() {
  const url = window.location.href;
  toggleSideMenu(false);
  if (navigator.share) {
    try { await navigator.share({ title: settings.shopName, text: `Agenda tu cita en ${settings.shopName}:`, url }); return; } catch (_) {}
  }
  if (navigator.clipboard) { navigator.clipboard.writeText(url); showToast("Enlace copiado para compartir."); }
  else prompt("Copia este enlace para compartir:", url);
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  });
}

let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; });
function downloadApp() {
  toggleSideMenu(false);
  if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.then(() => { deferredPrompt = null; }); }
  else {
    alert("Para instalar la app en tu móvil:\n• Android (Chrome): 3 puntos > 'Instalar aplicación'.\n• iPhone (Safari): Compartir > 'Agregar a inicio'.");
  }
}

function buildTimeSlotsForDate(dateStr) {
  if (!dateStr) return [];
  const d = new Date(dateStr + "T12:00:00");
  const isSunday = d.getDay() === 0;
  const slots = [];
  const fmt = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  if (isSunday) {
    for (let m = 9 * 60; m < 14 * 60; m += 30) slots.push(fmt(m));
  } else {
    for (let m = 8 * 60; m < 12 * 60; m += 30) slots.push(fmt(m));
    for (let m = 13 * 60; m < 18 * 60; m += 30) slots.push(fmt(m));
  }
  return slots;
}

const escapeHtml = (str = "") => String(str)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const normalizePhone = (raw = "") => {
  const digits = String(raw).replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("53") ? digits : "53" + digits;
};

function formatSlot12h(slot = "") {
  const [hStr, mStr = "00"] = String(slot).split(":");
  const h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return slot;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.style.display = "none"; }, 2800);
}

let settings = { ...DEFAULT_SETTINGS, ...getStore("ab_settings", DEFAULT_SETTINGS) };
let services = getStore("ab_services", DEFAULT_SERVICES).map(s => ({ category: "Cortes", img: "", ...s, img: sanitizeImgUrl(s.img) }));
let bookings = getStore("ab_bookings", []);
let orders = getStore("ab_orders", []);
let expenses = getStore("ab_expenses", []);
let pausedDates = getStore("ab_paused", []);
let gallery = getStore("ab_gallery", []).map(sanitizeImgUrl).filter(Boolean);
let products = getStore("ab_products", DEFAULT_PRODUCTS).map(p => ({ category: "Herramientas", img: "", ...p, img: sanitizeImgUrl(p.img) }));
let reviews = getStore("ab_reviews", [{ name: "Carlos M.", stars: 5, text: "Excelente atención y el machimbrado queda brutal." }]);

let selectedServices = [];
let selectedLocation = "local";
let selectedTime = "";
let selectedPayment = "Efectivo";
let activeServiceFilter = "Todos";
let activeShopFilter = "Todos";
let cart = [];
let lastLoyaltyChecked = null;

const todayStr = getLocalTodayISO();
const dateInput = document.getElementById("bookingDate");
dateInput.min = todayStr;
dateInput.value = todayStr;
document.getElementById("pauseDateInput").value = todayStr;

function applySettingsToUI() {
  const shopName = settings.shopName || DEFAULT_SETTINGS.shopName;
  document.title = `${shopName} | Agenda tu Cita`;
  document.getElementById("topbarBrand").textContent = shopName;
  document.getElementById("footerBrand").textContent = shopName;
  const hero = document.getElementById("heroImg");
  hero.src = sanitizeImgUrl(settings.heroImg) || DEFAULT_HERO;
  hero.onerror = () => { if (!hero.src.endsWith(DEFAULT_HERO)) hero.src = DEFAULT_HERO; };
  document.getElementById("homeFeeLabel").textContent = settings.homeFee;
  document.getElementById("homeMuniLabel").textContent = settings.municipality;
  document.getElementById("municipalityLabel").textContent = settings.municipality;
  document.getElementById("shopMuniConfirm").textContent = settings.municipality;
  document.getElementById("deliveryFeeLabel").textContent = settings.deliveryFee + " CUP";
  document.getElementById("footerPhone").textContent = "+" + settings.phone;
  document.getElementById("lateWaLink").href = `https://wa.me/${settings.phone}?text=${encodeURIComponent("Hola, te aviso sobre mi cita de hoy (estoy llegando tarde / necesito reagendar).")}`;
  document.getElementById("mapsLink").href = `https://maps.google.com/?q=${encodeURIComponent(settings.municipality + " Cuba")}`;
  document.getElementById("scheduleDisplay").innerHTML = `<strong>${escapeHtml(settings.weekText)}</strong><br/><strong>${escapeHtml(settings.sunText)}</strong>`;
  document.getElementById("lunchNoteDisplay").textContent = settings.lunchNote;
}

function openRegisterBarberModal() { document.getElementById("registerBarberModal").style.display = "flex"; }
function closeRegisterBarber() { document.getElementById("registerBarberModal").style.display = "none"; }
function registerNewBarber() {
  const name = document.getElementById("regShopName").value.trim();
  const phone = normalizePhone(document.getElementById("regPhone").value);
  const pin = document.getElementById("regPin").value.trim();
  if (!name || phone.length < 10 || pin.length < 4) return showToast("Completa nombre, WhatsApp y PIN de al menos 4 dígitos.");
  if (barbers.some(b => b.pin === pin)) return showToast("Ese PIN ya está en uso. Elige otro.");
  barbers.push({ id: "b_" + Date.now(), name, phone, pin, planName: "Mes de Prueba Gratis", expiresAt: addDaysISO(30), isOwner: false });
  setStore("ab_barbers", barbers);
  closeRegisterBarber();
  document.getElementById("regShopName").value = "";
  document.getElementById("regPhone").value = "";
  document.getElementById("regPin").value = "";
  showToast(`¡Cuenta creada! Tienes 30 días gratis. Entra con tu PIN: ${pin}`);
}

function changeHeroPhoto(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 1.5 * 1024 * 1024) { e.target.value = ""; return showToast("Usa una imagen menor a 1.5 MB."); }
  const r = new FileReader();
  r.onload = ev => {
    settings.heroImg = sanitizeImgUrl(ev.target.result);
    if (setStore("ab_settings", settings)) { applySettingsToUI(); showToast("Foto de portada actualizada."); }
    e.target.value = "";
  };
  r.readAsDataURL(file);
}
function resetHeroPhoto() { settings.heroImg = ""; setStore("ab_settings", settings); applySettingsToUI(); showToast("Portada original restaurada."); }

function copyOwnerCard() { if (navigator.clipboard) navigator.clipboard.writeText(OWNER_CARD); showToast("Tarjeta copiada: " + OWNER_CARD); }
function selectPlanToPay(planName, price, days) {
  const barber = currentBarberSession;
  const msg = `Hola Adenis, quiero renovar mi plan en la app:\n• Barbería: ${barber ? barber.name : "N/A"}\n• Plan elegido: ${planName} (${days} días)\n• Monto a transferir: ${price} CUP\n• Tarjeta: ${OWNER_CARD}\n(Adjunto captura del comprobante)`;
  window.open(`https://wa.me/${OWNER_PHONE}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}

function openSuperAdminModal() {
  const pin = prompt("Ingresa el PIN de Super Administrador:");
  if (pin === SUPER_ADMIN_PIN) { document.getElementById("superAdminModal").style.display = "flex"; renderSuperAdmin(); }
  else if (pin !== null) showToast("Acceso denegado.");
}
function closeSuperAdmin() { document.getElementById("superAdminModal").style.display = "none"; }
function renderSuperAdmin() {
  const list = document.getElementById("superAdminBarbersList");
  list.innerHTML = barbers.map(b => {
    const days = b.isOwner ? "∞" : daysRemaining(b.expiresAt);
    const expired = !b.isOwner && days < 0;
    const statusBadge = b.isOwner ? `<span class="badge badge-loyal">DUEÑO</span>` : expired ? `<span class="badge badge-canc">VENCIDO</span>` : `<span class="badge badge-conf">${days} días</span>`;
    return `
      <div class="admin-item">
        <div style="display:flex; justify-content:space-between; align-items:center;"><strong>${escapeHtml(b.name)}</strong>${statusBadge}</div>
        <div style="font-size:0.78rem; color:var(--muted);">WA: ${escapeHtml(b.phone)} | PIN: <strong>${escapeHtml(b.pin)}</strong><br/>Plan: ${escapeHtml(b.planName)} | Vence: ${escapeHtml(b.expiresAt)}</div>
        ${b.isOwner ? "" : `<div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:8px;">
          <button class="btn btn-secondary" type="button" style="width:auto;padding:4px 8px;font-size:0.72rem;" onclick="extendBarberPlan('${b.id}', 7, '1 Semana (500 CUP)')">+7d</button>
          <button class="btn btn-secondary" type="button" style="width:auto;padding:4px 8px;font-size:0.72rem;" onclick="extendBarberPlan('${b.id}', 30, '1 Mes (1000 CUP)')">+30d</button>
          <button class="btn btn-secondary" type="button" style="width:auto;padding:4px 8px;font-size:0.72rem;" onclick="extendBarberPlan('${b.id}', 180, '6 Meses (5000 CUP)')">+6m</button>
          <button class="btn btn-gold" type="button" style="width:auto;padding:4px 8px;font-size:0.72rem;" onclick="extendBarberPlan('${b.id}', 365, '1 Año (10000 CUP)')">+1 año</button>
          <button class="btn btn-secondary" type="button" style="width:auto;padding:4px 8px;font-size:0.72rem;color:#f87171;" onclick="deleteBarber('${b.id}')">Borrar</button>
        </div>`}
      </div>`;
  }).join("");
}
function extendBarberPlan(id, days, planLabel) {
  const b = barbers.find(x => x.id === id); if (!b) return;
  const baseDate = daysRemaining(b.expiresAt) > 0 ? new Date(b.expiresAt + "T00:00:00") : new Date();
  baseDate.setDate(baseDate.getDate() + days);
  b.expiresAt = formatDateLocalISO(baseDate);
  b.planName = planLabel;
  setStore("ab_barbers", barbers); renderSuperAdmin(); showToast(`Plan activado para ${b.name} hasta ${b.expiresAt}`);
}
function deleteBarber(id) {
  if (!confirm("¿Eliminar este barbero?")) return;
  barbers = barbers.filter(x => x.id !== id); setStore("ab_barbers", barbers); renderSuperAdmin();
}

function getClientCutCount(phoneRaw) {
  const p = normalizePhone(phoneRaw);
  if (!p) return 0;
  return bookings.filter(b => normalizePhone(b.phone) === p && b.status === "Completada").length;
}
function getLoyaltyInfo(phoneRaw) {
  const count = getClientCutCount(phoneRaw);
  const stampsInCycle = count === 0 ? 0 : (count % 10 === 0 ? 10 : count % 10);
  const nextCutNumber = count + 1;
  const nextMod = nextCutNumber % 10;
  let discountRate = 0, upcomingNotice = "";
  if (nextMod === 0) { discountRate = 1; upcomingNotice = "👑 ¡Aviso! Tu próximo corte (10.º del ciclo) es GRATIS (aplica a servicios)."; }
  else if (nextMod === 5) { discountRate = 0.5; upcomingNotice = "🎉 ¡Aviso! Tu próximo corte (5.º del ciclo) tiene 50% de descuento (aplica a servicios)."; }
  return { count, stampsInCycle, nextCutNumber, nextMod, discountRate, upcomingNotice };
}
function renderLoyaltyStamps(stampsInCycle = 0) {
  const box = document.getElementById("loyaltyStamps");
  let html = "";
  for (let i = 1; i <= 10; i++) {
    const filled = i <= stampsInCycle;
    const label = i === 5 ? "50%" : i === 10 ? "FREE" : i;
    html += `<div class="stamp ${filled ? "filled" : ""} ${i === 5 ? "prize5" : ""} ${i === 10 ? "prize10" : ""}"><i class="fas ${i === 10 ? "fa-gift" : i === 5 ? "fa-percent" : "fa-cut"}"></i><span>${label}</span></div>`;
  }
  box.innerHTML = html;
}
function checkLoyaltyPublic() {
  const norm = normalizePhone(document.getElementById("loyaltyPhoneInput").value);
  if (!norm) return showToast("Escribe tu número de WhatsApp.");
  const info = getLoyaltyInfo(norm);
  lastLoyaltyChecked = { phone: norm, ...info };
  renderLoyaltyStamps(info.stampsInCycle);
  document.getElementById("shareLoyaltyBtn").style.display = "inline-flex";
  const msgEl = document.getElementById("loyaltyStatusMsg");
  if (info.count === 0) msgEl.textContent = "Aún no tienes cortes completados. ¡Agenda hoy para empezar a sumar sellos!";
  else if (info.nextMod === 0) msgEl.innerHTML = `<strong style="color:var(--gold)">Llevas ${info.count} corte(s) completados. ¡Tu próximo corte (10.º) es GRATIS!</strong>`;
  else if (info.nextMod === 5) msgEl.innerHTML = `<strong style="color:var(--gold)">Llevas ${info.count} corte(s) completados. ¡Tu próximo corte (5.º) tiene 50% de descuento!</strong>`;
  else {
    const nextTarget = info.stampsInCycle < 5 ? 5 : 10;
    const faltan = nextTarget - info.stampsInCycle;
    msgEl.textContent = `Llevas ${info.count} corte(s) completados (${info.stampsInCycle}/10 en el ciclo). Te faltan ${faltan} para tu ${nextTarget === 5 ? "50% de descuento" : "corte GRATIS"}.`;
  }
}
function shareLoyaltyCard() {
  if (!lastLoyaltyChecked) return;
  const text = `👑 Mi Tarjeta de Fidelidad en ${settings.shopName}:\n• Cortes completados: ${lastLoyaltyChecked.count}\n• Sellos del ciclo: ${lastLoyaltyChecked.stampsInCycle}/10\nAgenda tu cita aquí: ${window.location.href}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
}

function setServiceFilter(cat, btn) {
  activeServiceFilter = cat;
  document.querySelectorAll("#serviceFilterTabs .filter-tab").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderServices();
}
function renderServices() {
  const box = document.getElementById("servicesList");
  const filtered = activeServiceFilter === "Todos" ? services : services.filter(s => (s.category || "Cortes") === activeServiceFilter);
  if (!filtered.length) { box.innerHTML = `<div style="color:var(--muted);font-size:0.86rem;padding:8px 0;">No hay servicios en esta categoría.</div>`; updateTotals(); return; }
  box.innerHTML = filtered.map(s => {
    const checked = selectedServices.includes(s.id);
    const thumb = s.img ? `<img class="service-thumb" src="${s.img}" alt="${escapeHtml(s.name)}" />` : `<div class="service-thumb service-thumb-placeholder"><i class="fas fa-cut"></i></div>`;
    return `
      <div class="service-item ${checked ? 'selected' : ''}" role="button" tabindex="0" aria-pressed="${checked}"
           onclick="toggleService('${s.id}')"
           onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleService('${s.id}');}">
        <div class="service-left"><input type="checkbox" ${checked ? 'checked' : ''} aria-hidden="true" />${thumb}<div><div class="service-name">${escapeHtml(s.name)}</div><div class="service-meta">${escapeHtml(s.category || "Cortes")} • ${s.mins} min aprox.</div></div></div>
        <div class="service-price">${s.price} CUP</div>
      </div>`;
  }).join("");
  updateTotals();
}
function toggleService(id) { selectedServices = selectedServices.includes(id) ? selectedServices.filter(x => x !== id) : [...selectedServices, id]; renderServices(); }
function selectLocation(loc) {
  selectedLocation = loc;
  document.getElementById("locLocalBtn").classList.toggle("active", loc === "local");
  document.getElementById("locHomeBtn").classList.toggle("active", loc === "domicilio");
  document.getElementById("homeAddressWrap").style.display = loc === "domicilio" ? "block" : "none";
  updateTotals();
}
function getSelectedServicesSummary() {
  const chosen = services.filter(s => selectedServices.includes(s.id));
  const names = chosen.map(s => s.name);
  const serviceTotal = chosen.reduce((a, b) => a + b.price, 0);
  const homeFee = selectedLocation === "domicilio" ? Number(settings.homeFee) : 0;
  const mins = chosen.reduce((a, b) => a + b.mins, 0);
  return { chosen, names, serviceTotal, homeFee, total: serviceTotal + homeFee, mins };
}
function updateTotals() {
  const { total, mins } = getSelectedServicesSummary();
  document.getElementById("totalPrice").textContent = total + " CUP";
  document.getElementById("totalTime").textContent = mins + " min";
  previewLoyaltyDiscount();
}
function previewLoyaltyDiscount() {
  const phone = normalizePhone(document.getElementById("clientPhone")?.value || "");
  const el = document.getElementById("bookingLoyaltyPreview");
  if (!el) return;
  if (!phone || phone.length < 10) { el.style.display = "none"; return; }
  const info = getLoyaltyInfo(phone);
  const { serviceTotal, homeFee } = getSelectedServicesSummary();
  if (!info.discountRate || serviceTotal <= 0) { el.style.display = "none"; return; }
  const disc = Math.round(serviceTotal * info.discountRate);
  const finalTotal = serviceTotal - disc + homeFee;
  el.innerHTML = `${escapeHtml(info.upcomingNotice)}<br/>Descuento estimado: <strong>-${disc} CUP</strong> → Total aprox: <strong>${finalTotal} CUP</strong>`;
  el.style.display = "block";
}

function scrollToBookingTop() {
  const card = document.getElementById("bookingCard");
  if (!card) return;
  const topbarHeight = document.querySelector(".topbar")?.offsetHeight || 56;
  window.scrollTo({ top: Math.max(0, card.getBoundingClientRect().top + window.scrollY - topbarHeight - 8), behavior: "smooth" });
}
function goToStep(step) {
  if (step === 2 && selectedServices.length === 0) return showToast("Selecciona al menos un servicio.");
  if (step === 3 && !selectedTime) return showToast("Selecciona un horario disponible.");
  document.querySelectorAll(".step-pane").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".step-pill").forEach((p, i) => p.classList.toggle("active", i < step));
  document.getElementById("step" + step).classList.add("active");
  if (step === 2) renderTimes();
  if (step === 3) previewLoyaltyDiscount();
  scrollToBookingTop();
}

function isSlotOverlapping(date, slotTime, durationMins, ignoreBookingId = null) {
  const newStart = slotToMinutes(slotTime);
  const newEnd = newStart + Math.max(15, durationMins);
  const activeBookings = bookings.filter(b => b.date === date && b.status !== "Cancelada" && b.id !== ignoreBookingId);
  return activeBookings.some(b => {
    const bStart = slotToMinutes(b.time);
    const bEnd = bStart + (Number(b.mins) || 45);
    return newStart < bEnd && newEnd > bStart;
  });
}

function renderTimes() {
  const date = dateInput.value;
  const isPaused = pausedDates.includes(date);
  document.getElementById("dayClosedNotice").style.display = isPaused ? "block" : "none";
  const grid = document.getElementById("timeGrid");
  if (isPaused) { grid.innerHTML = ""; selectedTime = ""; return; }
  const { mins } = getSelectedServicesSummary();
  const slots = buildTimeSlotsForDate(date);
  grid.innerHTML = slots.map(t => {
    const disabled = isSlotOverlapping(date, t, mins, pendingRescheduleId);
    const sel = selectedTime === t && !disabled;
    return `<button type="button" class="time-btn ${sel ? 'selected' : ''}" ${disabled ? 'disabled' : ''} onclick="pickTime('${t}')">${formatSlot12h(t)}</button>`;
  }).join("");
}
function pickTime(t) { selectedTime = t; renderTimes(); }
function selectPayment(method) {
  selectedPayment = method;
  document.getElementById("payCashBtn").classList.toggle("active", method === "Efectivo");
  document.getElementById("payTransBtn").classList.toggle("active", method === "Transferencia");
  document.getElementById("transferBox").style.display = method === "Transferencia" ? "block" : "none";
}
function copyCard() { if (navigator.clipboard) navigator.clipboard.writeText(CARD_NUMBER); showToast("Tarjeta copiada: " + CARD_NUMBER); }
function repeatLastBooking() {
  const phone = normalizePhone(document.getElementById("clientPhone").value);
  if (!phone) return showToast("Escribe tu teléfono primero.");
  const prev = [...bookings].reverse().find(b => normalizePhone(b.phone) === phone);
  if (!prev) return showToast("No hay citas previas con ese número.");
  document.getElementById("clientName").value = prev.name;
  document.getElementById("clientType").value = prev.clientType || "Adulto";
  selectedServices = (prev.serviceIds || []).filter(id => services.some(s => s.id === id));
  selectLocation(prev.location || "local");
  if (prev.location === "domicilio" && prev.homeAddress) {
    document.getElementById("homeAddress").value = prev.homeAddress;
  }
  renderServices();
  showToast("Datos cargados de tu última cita.");
}

function submitBooking() {
  const name = document.getElementById("clientName").value.trim();
  const phone = normalizePhone(document.getElementById("clientPhone").value);
  const date = dateInput.value;
  const clientType = document.getElementById("clientType").value;
  const isHome = selectedLocation === "domicilio";
  const homeAddress = (document.getElementById("homeAddress")?.value || "").trim();
  const { names, serviceTotal, homeFee, mins } = getSelectedServicesSummary();
  if (!selectedTime || pausedDates.includes(date) || isSlotOverlapping(date, selectedTime, mins, pendingRescheduleId)) {
    return showToast("El horario ya no está disponible. Elige otro.");
  }
  if (!name || phone.length < 10) return showToast("Completa tu nombre y un teléfono válido.");
  if (isHome && homeAddress.length < 6) return showToast("Indica tu dirección para el servicio a domicilio.");

  if (pendingRescheduleId) {
    const oldBooking = bookings.find(x => x.id === pendingRescheduleId);
    if (oldBooking) oldBooking.status = "Cancelada";
    pendingRescheduleId = null;
  }

  const info = getLoyaltyInfo(phone);
  const discountAmount = Math.round(serviceTotal * info.discountRate);
  const total = Math.max(0, serviceTotal - discountAmount) + homeFee;
  const serviceNames = names.join(", ");
  const timeLabel = formatSlot12h(selectedTime);

  const newBooking = {
    id: Date.now(), name, phone, clientType, date, time: selectedTime,
    serviceIds: [...selectedServices], services: serviceNames,
    location: selectedLocation, homeAddress: isHome ? homeAddress : "",
    subtotal: serviceTotal + homeFee, discountAmount, total, mins,
    payment: selectedPayment, status: "Pendiente"
  };
  bookings.push(newBooking);
  setStore("ab_bookings", bookings);

  const noticeEl = document.getElementById("doneLoyaltyNotice");
  if (discountAmount > 0) {
    noticeEl.innerHTML = `${escapeHtml(info.upcomingNotice)}<br/>Descuento aplicado: <strong>-${discountAmount} CUP</strong> (Total: <strong>${total} CUP</strong>)`;
    noticeEl.style.display = "block";
  } else {
    noticeEl.style.display = "none";
  }

  let msg = `Hola, quiero agendar una cita en ${settings.shopName}:\n• Cliente: ${name} (${clientType})\n• Teléfono: ${phone}\n• Día: ${date}\n• Hora: ${timeLabel}\n• Servicios: ${serviceNames}\n• Modalidad: ${isHome ? "A domicilio (+" + homeFee + " CUP)" : "En el local"}\n• Total: ${total} CUP (${mins} min)\n• Método de pago: ${selectedPayment}`;
  if (discountAmount > 0) msg += `\n• Fidelidad: -${discountAmount} CUP (${info.nextMod === 0 ? "10.º corte GRATIS" : "5.º corte 50% OFF"})`;
  if (isHome) msg += `\n• Dirección (${settings.municipality}): ${homeAddress}`;
  if (selectedPayment === "Transferencia") msg += `\n(Envío captura del comprobante en un momento)`;
  document.getElementById("sendWaLink").href = `https://wa.me/${settings.phone}?text=${encodeURIComponent(msg)}`;
  document.querySelectorAll(".step-pane").forEach(p => p.classList.remove("active"));
  document.getElementById("stepDone").classList.add("active");
  scrollToBookingTop();
}
function resetBooking() {
  pendingRescheduleId = null;
  selectedServices = [];
  selectedTime = "";
  selectLocation("local");
  selectPayment("Efectivo");
  const addr = document.getElementById("homeAddress"); if (addr) addr.value = "";
  const cname = document.getElementById("clientName"); if (cname) cname.value = "";
  const cphone = document.getElementById("clientPhone"); if (cphone) cphone.value = "";
  const prev = document.getElementById("bookingLoyaltyPreview"); if (prev) prev.style.display = "none";
  renderServices();
  goToStep(1);
}

function lookupClientBookings() {
  const phone = normalizePhone(document.getElementById("managePhoneInput").value);
  const box = document.getElementById("manageBookingsResult");
  if (!phone || phone.length < 10) return showToast("Ingresa un número válido.");
  const active = bookings.filter(b => normalizePhone(b.phone) === phone && (b.status === "Pendiente" || b.status === "Confirmada"));
  if (!active.length) {
    box.innerHTML = `<div style="color:var(--muted);font-size:0.84rem;padding:6px 0;">No tienes citas pendientes o confirmadas con este número.</div>`;
    return;
  }
  box.innerHTML = active.map(b => `
    <div class="admin-item">
      <div style="display:flex;justify-content:space-between;"><strong>${escapeHtml(b.date)} • ${escapeHtml(formatSlot12h(b.time))}</strong><span class="badge ${b.status==='Pendiente'?'badge-pend':'badge-conf'}">${escapeHtml(b.status)}</span></div>
      <div style="color:var(--muted);font-size:0.8rem;">${escapeHtml(b.services)} (${b.total} CUP)</div>
      <div class="btn-row" style="margin-top:8px;">
        <button type="button" class="btn btn-secondary" style="padding:7px;font-size:0.78rem;color:#f87171;" onclick="clientCancelBooking(${b.id})">Cancelar cita</button>
        <button type="button" class="btn btn-gold" style="padding:7px;font-size:0.78rem;" onclick="clientRescheduleBooking(${b.id})">Reagendar</button>
      </div>
    </div>`).join("");
}
function clientCancelBooking(id) {
  if (!confirm("¿Seguro que deseas cancelar esta cita?")) return;
  const b = bookings.find(x => x.id === id); if (!b) return;
  b.status = "Cancelada";
  if (pendingRescheduleId === id) pendingRescheduleId = null;
  setStore("ab_bookings", bookings);
  lookupClientBookings();
  renderTimes();
  showToast("Cita cancelada. El horario quedó libre.");
}
function clientRescheduleBooking(id) {
  const b = bookings.find(x => x.id === id); if (!b) return;
  pendingRescheduleId = b.id;
  selectedServices = (b.serviceIds || []).filter(sid => services.some(s => s.id === sid));
  document.getElementById("clientName").value = b.name;
  document.getElementById("clientPhone").value = b.phone;
  document.getElementById("clientType").value = b.clientType || "Adulto";
  selectLocation(b.location || "local");
  if (b.location === "domicilio" && b.homeAddress) {
    document.getElementById("homeAddress").value = b.homeAddress;
  }
  dateInput.value = b.date >= todayStr ? b.date : todayStr;
  selectedTime = "";
  renderServices();
  goToStep(2);
  showToast("Elige tu nueva fecha y hora para confirmar el cambio.");
}

function setShopFilter(cat, btn) {
  activeShopFilter = cat;
  document.querySelectorAll("#shopFilterTabs .filter-tab").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderShop();
}
function renderShop() {
  const grid = document.getElementById("shopGrid");
  const filtered = activeShopFilter === "Todos" ? products : products.filter(p => (p.category || "Herramientas") === activeShopFilter);
  if (!filtered.length) { grid.innerHTML = `<div style="grid-column:1/-1;color:var(--muted);font-size:0.84rem;">No hay productos en esta categoría.</div>`; return; }
  grid.innerHTML = filtered.map(p => `
    <div class="product-card">
      <div>
        ${p.img ? `<img class="product-img" src="${p.img}" alt="${escapeHtml(p.name)}" />` : `<div class="product-img" style="display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:1.4rem;"><i class="fas fa-cut"></i></div>`}
        <div class="product-title" style="margin-top:6px;">${escapeHtml(p.name)}</div>
        <div class="product-desc">${escapeHtml(p.desc)}</div>
      </div>
      <div>
        <div class="product-price">${p.price} CUP</div>
        <button class="btn btn-secondary" type="button" style="margin-top:6px;padding:8px;font-size:0.84rem;" onclick="addToCart('${p.id}')"><i class="fas fa-cart-plus"></i> Agregar</button>
      </div>
    </div>`).join("");
  renderCart();
}
function addToCart(id) {
  const prod = products.find(p => p.id === id); if (!prod) return;
  const item = cart.find(c => c.id === id);
  if (item) item.qty++; else cart.push({ id: prod.id, name: prod.name, price: prod.price, qty: 1 });
  renderCart(); showToast("Agregado: " + prod.name);
}
function changeQty(id, delta) {
  const item = cart.find(c => c.id === id); if (!item) return;
  item.qty += delta; if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
  renderCart();
}
function renderCart() {
  const box = document.getElementById("cartItems"), subtotalEl = document.getElementById("cartSubtotal"), totalEl = document.getElementById("cartTotal");
  if (!cart.length) { box.innerHTML = `<div style="color:var(--muted);font-size:0.84rem;">Tu carrito está vacío.</div>`; subtotalEl.textContent = "0 CUP"; totalEl.textContent = "0 CUP"; return; }
  const subtotal = cart.reduce((a, b) => a + b.price * b.qty, 0);
  box.innerHTML = cart.map(c => `<div class="cart-item"><div><strong>${escapeHtml(c.name)}</strong><br/><span style="color:var(--muted);">${c.price * c.qty} CUP</span></div><div class="qty-controls"><button class="qty-btn" type="button" onclick="changeQty('${c.id}', -1)">-</button><span>${c.qty}</span><button class="qty-btn" type="button" onclick="changeQty('${c.id}', 1)">+</button></div></div>`).join("");
  subtotalEl.textContent = subtotal + " CUP";
  totalEl.textContent = (subtotal + Number(settings.deliveryFee)) + " CUP";
}
function sendShopOrder() {
  if (!cart.length) return showToast("Agrega al menos un artículo al carrito.");
  const buyerName = document.getElementById("shopName").value.trim();
  const buyerPhone = normalizePhone(document.getElementById("shopPhone").value);
  const address = document.getElementById("shopAddress").value.trim();
  const confirmedLocal = document.getElementById("shopConfirmLocal").checked;
  if (!buyerName || buyerPhone.length < 10) return showToast("Completa tu nombre y teléfono.");
  if (address.length < 6) return showToast("Escribe la dirección exacta de entrega.");
  if (!confirmedLocal) return showToast("Confirma que la dirección está dentro de " + settings.municipality + ".");
  const subtotal = cart.reduce((a, b) => a + b.price * b.qty, 0);
  const total = subtotal + Number(settings.deliveryFee);
  const lines = cart.map(c => `- ${c.name} x${c.qty} (${c.price * c.qty} CUP)`).join("\n");

  orders.push({
    id: Date.now(), date: getLocalTodayISO(), buyerName, buyerPhone, address,
    items: cart.map(c => `${c.name} x${c.qty}`).join(", "), total, status: "Pendiente"
  });
  setStore("ab_orders", orders);

  const msg = `Hola, quiero hacer un pedido a domicilio:\n${lines}\n• Subtotal: ${subtotal} CUP\n• Envío (${settings.municipality}): ${settings.deliveryFee} CUP\n• Total: ${total} CUP\n• Cliente: ${buyerName}\n• Teléfono: ${buyerPhone}\n• Dirección: ${address}`;
  window.open(`https://wa.me/${settings.phone}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  cart = [];
  renderCart();
  showToast("Pedido registrado y enviado a WhatsApp.");
}

function renderGallery() {
  const g = document.getElementById("galleryGrid");
  if (!gallery.length) { g.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--muted);font-size:0.85rem;padding:12px;">Aún no hay fotos subidas. ¡Pronto verás nuestros cortes aquí!</div>`; return; }
  g.innerHTML = gallery.map((src, idx) => `<img src="${src}" alt="Corte ${idx + 1}" onclick="openLightbox(${idx})">`).join("");
}
function openLightbox(idx) {
  const src = gallery[idx]; if (!src) return;
  document.getElementById("lightboxImg").src = src;
  document.getElementById("lightboxModal").style.display = "flex";
}
function closeLightbox() { document.getElementById("lightboxModal").style.display = "none"; }
function requestStyleFromLightbox() {
  closeLightbox();
  if (services.length && !selectedServices.length) selectedServices = [services[0].id];
  renderServices();
  goToStep(1);
  showToast("Selecciona el corte parecido y agenda tu turno.");
}
function uploadPhoto(e) {
  const file = e.target.files[0]; if (!file) return;
  if (file.size > 1.5 * 1024 * 1024) { e.target.value = ""; return showToast("Usa una imagen menor a 1.5 MB."); }
  const r = new FileReader();
  r.onload = ev => {
    const safe = sanitizeImgUrl(ev.target.result);
    if (safe) {
      gallery.unshift(safe);
      gallery = gallery.slice(0, 12);
      if (setStore("ab_gallery", gallery)) { renderGallery(); showToast("Foto agregada a la galería."); }
    }
    e.target.value = "";
  };
  r.readAsDataURL(file);
}

function renderReviews() {
  document.getElementById("reviewsList").innerHTML = reviews.map(r => `<div class="review-item"><div style="display:flex;justify-content:space-between;"><strong>${escapeHtml(r.name)}</strong><span class="stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</span></div><div style="font-size:0.85rem;color:var(--muted);margin-top:4px;">${escapeHtml(r.text)}</div></div>`).join("");
}
function addReview() {
  const name = document.getElementById("revName").value.trim(), text = document.getElementById("revText").value.trim(), stars = parseInt(document.getElementById("revStars").value, 10);
  if (!name || !text) return showToast("Escribe tu nombre y comentario.");
  reviews.unshift({ name, stars, text }); setStore("ab_reviews", reviews);
  document.getElementById("revName").value = ""; document.getElementById("revText").value = "";
  renderReviews(); showToast("Reseña publicada.");
}

function toggleBot() { const w = document.getElementById("botWindow"); w.style.display = w.style.display === "flex" ? "none" : "flex"; }
function sendBotMsg() {
  const inp = document.getElementById("botInput"), q = inp.value.trim(); if (!q) return;
  const box = document.getElementById("botMsgs");
  const u = document.createElement("div"); u.className = "msg user"; u.textContent = q; box.appendChild(u); inp.value = "";
  const ql = q.toLowerCase();
  let ans = "Puedes agendar tu cita arriba o pedir productos en la tienda.";
  if (ql.includes("domicilio")) ans = `El servicio a domicilio tiene un recargo de ${settings.homeFee} CUP dentro de ${settings.municipality}.`;
  else if (ql.includes("fidelidad") || ql.includes("descuento") || ql.includes("gratis")) ans = "En tu 5.º corte completado tienes 50% de descuento y en tu 10.º corte ¡GRATIS! (aplica a servicios).";
  else if (ql.includes("hora") || ql.includes("abren")) ans = `${settings.weekText}. ${settings.sunText}. ${settings.lunchNote}`;
  else if (ql.includes("precio") || ql.includes("servicio")) ans = services.length ? `Servicios: ${services.map(s => `${s.name} ${s.price}`).join(", ")} CUP.` : "Consulta los servicios disponibles.";
  else if (ql.includes("pago") || ql.includes("tarjeta")) ans = "Aceptamos Efectivo (CUP) y Transferencia a la tarjeta " + CARD_NUMBER + ".";
  setTimeout(() => { const b = document.createElement("div"); b.className = "msg bot"; b.textContent = ans; box.appendChild(b); box.scrollTop = box.scrollHeight; }, 250);
}

function openPinModal() {
  const pin = prompt("Ingresa tu PIN de Acceso Barbero:"); if (pin === null) return;
  const found = barbers.find(b => b.pin === pin); if (!found) return showToast("PIN incorrecto.");
  currentBarberSession = found; document.getElementById("adminModal").style.display = "flex";
  updateSubscriptionBanner(found); loadSettingsIntoAdmin(); renderAdmin();
}
function closeAdmin() { document.getElementById("adminModal").style.display = "none"; }

function updateSubscriptionBanner(barber) {
  const banner = document.getElementById("subBanner"), content = document.getElementById("barberPanelContent");
  if (barber.isOwner) { banner.className = "sub-banner ok"; banner.innerHTML = `<i class="fas fa-crown"></i> Cuenta de Dueño (Acceso ilimitado)`; content.style.display = "block"; return; }
  const days = daysRemaining(barber.expiresAt);
  if (days < 0) { banner.className = "sub-banner err"; banner.innerHTML = `<i class="fas fa-exclamation-triangle"></i> <strong>Tu plan ha vencido</strong> (${barber.expiresAt}).`; content.style.display = "none"; }
  else if (days <= 5) { banner.className = "sub-banner warn"; banner.innerHTML = `<i class="fas fa-clock"></i> Tu plan vence en <strong>${days} día(s)</strong> (${barber.expiresAt}).`; content.style.display = "block"; }
  else { banner.className = "sub-banner ok"; banner.innerHTML = `<i class="fas fa-check-circle"></i> Plan activo: <strong>${escapeHtml(barber.planName)}</strong> • Vence en ${days} días (${barber.expiresAt}).`; content.style.display = "block"; }
}

function loadSettingsIntoAdmin() {
  document.getElementById("cfgShopName").value = settings.shopName || DEFAULT_SETTINGS.shopName;
  document.getElementById("cfgPhone").value = settings.phone; document.getElementById("cfgMuni").value = settings.municipality;
  document.getElementById("cfgHomeFee").value = settings.homeFee; document.getElementById("cfgDeliveryFee").value = settings.deliveryFee;
  document.getElementById("cfgWeekText").value = settings.weekText; document.getElementById("cfgSunText").value = settings.sunText;
  document.getElementById("cfgLunchNote").value = settings.lunchNote;
}
function saveSiteSettings() {
  settings.shopName = document.getElementById("cfgShopName").value.trim() || DEFAULT_SETTINGS.shopName;
  settings.phone = document.getElementById("cfgPhone").value.replace(/\D/g, "") || DEFAULT_SETTINGS.phone;
  settings.municipality = document.getElementById("cfgMuni").value.trim() || DEFAULT_SETTINGS.municipality;
  settings.homeFee = Math.max(0, parseInt(document.getElementById("cfgHomeFee").value, 10) || 0);
  settings.deliveryFee = Math.max(0, parseInt(document.getElementById("cfgDeliveryFee").value, 10) || 0);
  settings.weekText = document.getElementById("cfgWeekText").value.trim() || DEFAULT_SETTINGS.weekText;
  settings.sunText = document.getElementById("cfgSunText").value.trim() || DEFAULT_SETTINGS.sunText;
  settings.lunchNote = document.getElementById("cfgLunchNote").value.trim() || DEFAULT_SETTINGS.lunchNote;
  setStore("ab_settings", settings); applySettingsToUI(); updateTotals(); renderCart(); showToast("Ajustes guardados.");
}

function adminSaveService() {
  const editId = document.getElementById("admSrvId").value.trim(), name = document.getElementById("admSrvName").value.trim();
  const price = parseInt(document.getElementById("admSrvPrice").value, 10), mins = parseInt(document.getElementById("admSrvMins").value, 10) || 30;
  const category = document.getElementById("admSrvCat").value || "Cortes";
  const file = document.getElementById("admSrvPhoto").files[0];
  if (!name || Number.isNaN(price) || price <= 0 || mins <= 0) return showToast("Completa nombre, precio y duración válidos.");
  const commit = (imgData) => {
    if (editId) {
      const srv = services.find(s => s.id === editId); if (!srv) return;
      srv.name = name; srv.price = price; srv.mins = mins; srv.category = category; if (imgData !== undefined) srv.img = sanitizeImgUrl(imgData);
    } else services.unshift({ id: "srv_" + Date.now(), name, category, price, mins, img: sanitizeImgUrl(imgData || "") });
    if (setStore("ab_services", services)) { adminCancelEditService(); renderServices(); renderAdminServices(); showToast("Servicio guardado."); }
  };
  if (!file) return commit(editId ? undefined : "");
  if (file.size > 1.5 * 1024 * 1024) return showToast("Foto muy pesada (máx 1.5 MB).");
  const r = new FileReader(); r.onload = ev => commit(ev.target.result); r.readAsDataURL(file);
}
function adminEditService(id) {
  const srv = services.find(s => s.id === id); if (!srv) return;
  document.getElementById("admSrvId").value = srv.id; document.getElementById("admSrvName").value = srv.name;
  document.getElementById("admSrvPrice").value = srv.price; document.getElementById("admSrvMins").value = srv.mins;
  document.getElementById("admSrvCat").value = srv.category || "Cortes";
  document.getElementById("admSrvPhoto").value = ""; document.getElementById("admSrvSubmitBtn").textContent = "Guardar cambios";
  document.getElementById("admSrvCancelBtn").style.display = "inline-flex";
}
function adminCancelEditService() {
  ["admSrvId", "admSrvName", "admSrvPrice", "admSrvMins", "admSrvPhoto"].forEach(id => { document.getElementById(id).value = ""; });
  document.getElementById("admSrvSubmitBtn").textContent = "Agregar servicio"; document.getElementById("admSrvCancelBtn").style.display = "none";
}
function adminChangeSrvPhoto(id, inputEl) {
  const file = inputEl.files[0]; if (!file) return;
  if (file.size > 1.5 * 1024 * 1024) { inputEl.value = ""; return showToast("Foto muy pesada (máx 1.5 MB)."); }
  const r = new FileReader();
  r.onload = ev => {
    const s = services.find(x => x.id === id);
    if (s) {
      s.img = sanitizeImgUrl(ev.target.result);
      if (setStore("ab_services", services)) { renderServices(); renderAdminServices(); showToast("Foto de servicio actualizada."); }
    }
    inputEl.value = "";
  };
  r.readAsDataURL(file);
}
function adminDeleteService(id) {
  if (!confirm("¿Quitar este servicio?")) return;
  services = services.filter(s => s.id !== id); selectedServices = selectedServices.filter(x => x !== id);
  setStore("ab_services", services); renderServices(); renderAdminServices();
}
function renderAdminServices() {
  const box = document.getElementById("adminServicesList");
  if (!services.length) { box.innerHTML = `<div style="color:var(--muted);font-size:0.82rem;">No hay servicios registrados.</div>`; return; }
  box.innerHTML = services.map(s => `<div class="adm-srv-row"><div style="display:flex;align-items:center;gap:8px;min-width:0;">${s.img ? `<img class="service-thumb" src="${s.img}" alt="${escapeHtml(s.name)}" />` : `<div class="service-thumb service-thumb-placeholder"><i class="fas fa-cut"></i></div>`}<div style="min-width:0;"><strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(s.name)}</strong><span style="color:var(--gold);">${s.price} CUP</span> • <span style="color:var(--muted);">${s.mins} min</span></div></div><div style="display:flex;gap:5px;align-items:center;flex-shrink:0;"><button type="button" style="background:none;border:1px solid var(--gold);color:var(--gold);border-radius:6px;padding:4px 7px;font-size:0.72rem;cursor:pointer;" onclick="adminEditService('${s.id}')">Editar</button><label style="margin:0;cursor:pointer;background:var(--card);border:1px solid var(--border);padding:4px 7px;border-radius:6px;font-size:0.72rem;color:var(--text);">Foto <input type="file" accept="image/*" style="display:none;" onchange="adminChangeSrvPhoto('${s.id}', this)" /></label><button type="button" style="background:none;border:1px solid #f87171;color:#f87171;border-radius:6px;padding:4px 7px;font-size:0.72rem;cursor:pointer;" onclick="adminDeleteService('${s.id}')">Quitar</button></div></div>`).join("");
}

function adminAddProduct() {
  const name = document.getElementById("admProdName").value.trim(), price = parseInt(document.getElementById("admProdPrice").value, 10), desc = document.getElementById("admProdDesc").value.trim() || "Artículo de barbería.", category = document.getElementById("admProdCat").value || "Herramientas", file = document.getElementById("admProdPhoto").files[0];
  if (!name || Number.isNaN(price) || price <= 0) return showToast("Completa nombre y precio válido.");
  const save = (img = "") => { products.unshift({ id: "p_" + Date.now(), name, category, desc, price, img: sanitizeImgUrl(img) }); if (setStore("ab_products", products)) { ["admProdName", "admProdPrice", "admProdDesc", "admProdPhoto"].forEach(id => { document.getElementById(id).value = ""; }); renderShop(); renderAdminShop(); showToast("Producto agregado."); } };
  if (!file) return save("");
  if (file.size > 1.5 * 1024 * 1024) return showToast("Foto muy pesada (máx 1.5 MB).");
  const r = new FileReader(); r.onload = ev => save(ev.target.result); r.readAsDataURL(file);
}
function adminChangeProdPhoto(id, inputEl) {
  const file = inputEl.files[0]; if (!file) return;
  if (file.size > 1.5 * 1024 * 1024) { inputEl.value = ""; return showToast("Foto muy pesada (máx 1.5 MB)."); }
  const r = new FileReader();
  r.onload = ev => {
    const p = products.find(x => x.id === id);
    if (p) {
      p.img = sanitizeImgUrl(ev.target.result);
      if (setStore("ab_products", products)) { renderShop(); renderAdminShop(); showToast("Foto de producto actualizada."); }
    }
    inputEl.value = "";
  };
  r.readAsDataURL(file);
}
function adminDeleteProduct(id) {
  if (!confirm("¿Quitar este producto?")) return;
  products = products.filter(p => p.id !== id); cart = cart.filter(c => c.id !== id);
  setStore("ab_products", products); renderShop(); renderAdminShop();
}
function renderAdminShop() {
  document.getElementById("adminShopList").innerHTML = products.map(p => `<div class="adm-prod-row"><div style="display:flex;align-items:center;gap:8px;min-width:0;">${p.img ? `<img class="service-thumb" src="${p.img}" alt="${escapeHtml(p.name)}" />` : `<div class="service-thumb service-thumb-placeholder"><i class="fas fa-box"></i></div>`}<div style="min-width:0;"><strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.name)}</strong><span style="color:var(--gold)">${p.price} CUP</span> <span style="color:var(--muted);">(${escapeHtml(p.category || "Herramientas")})</span></div></div><div style="display:flex;gap:6px;align-items:center;flex-shrink:0;"><label style="margin:0;cursor:pointer;background:var(--card);border:1px solid var(--border);padding:4px 7px;border-radius:6px;font-size:0.72rem;color:var(--text);">Foto <input type="file" accept="image/*" style="display:none;" onchange="adminChangeProdPhoto('${p.id}', this)" /></label><button type="button" style="background:none;border:1px solid #f87171;color:#f87171;border-radius:6px;padding:4px 7px;font-size:0.72rem;cursor:pointer;" onclick="adminDeleteProduct('${p.id}')">Quitar</button></div></div>`).join("");
}

function renderAdmin() {
  const paidDate = (b) => b.paidDate || b.date;
  const cash = bookings.filter(b => paidDate(b) === todayStr && b.status === "Completada" && b.payment === "Efectivo").reduce((a, b) => a + b.total, 0);
  const trans = bookings.filter(b => paidDate(b) === todayStr && b.status === "Completada" && b.payment === "Transferencia").reduce((a, b) => a + b.total, 0);
  const exp = expenses.filter(e => e.date === todayStr).reduce((a, b) => a + b.amount, 0);

  const completed = bookings.filter(b => b.status === "Completada");
  const canceled = bookings.filter(b => b.status === "Cancelada");
  const attTotal = completed.length + canceled.length;
  const attRate = attTotal ? Math.round((completed.length / attTotal) * 100) : 0;
  const avgTicket = completed.length ? Math.round(completed.reduce((a, b) => a + b.total, 0) / completed.length) : 0;

  const srvCounts = {};
  completed.forEach(b => { String(b.services || "").split(",").map(s => s.trim()).filter(Boolean).forEach(s => { srvCounts[s] = (srvCounts[s] || 0) + 1; }); });
  const topSrv = Object.entries(srvCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "-";

  const clientVisits = {};
  completed.forEach(b => { const p = normalizePhone(b.phone); clientVisits[p] = (clientVisits[p] || 0) + 1; });
  const repeatCount = Object.values(clientVisits).filter(v => v >= 2).length;

  document.getElementById("statCash").textContent = cash + " CUP";
  document.getElementById("statTrans").textContent = trans + " CUP";
  document.getElementById("statExp").textContent = exp + " CUP";
  document.getElementById("statNet").textContent = (cash + trans - exp) + " CUP";
  document.getElementById("statAttendance").textContent = attTotal ? `${attRate}%` : "0%";
  document.getElementById("statTicket").textContent = avgTicket + " CUP";
  document.getElementById("statTopSrv").textContent = topSrv;
  document.getElementById("statRepeat").textContent = repeatCount;

  document.getElementById("pausedList").textContent = pausedDates.length ? "Días libres: " + pausedDates.join(", ") : "Ningún día pausado.";
  renderAdminServices(); renderAdminShop();

  document.getElementById("adminBookings").innerHTML = !bookings.length
    ? "<p style='color:var(--muted);font-size:0.85rem;'>Sin citas aún.</p>"
    : [...bookings].reverse().map(b => {
      const phone = normalizePhone(b.phone), timeLabel = formatSlot12h(b.time);
      const waConfirm = `https://wa.me/${phone}?text=${encodeURIComponent(`Hola ${b.name}, tu cita del ${b.date} a las ${timeLabel} (${b.services}) está CONFIRMADA. ¡Te esperamos!`)}`;
      const waRemind = `https://wa.me/${phone}?text=${encodeURIComponent(`Hola ${b.name}, te recuerdo que hoy es tu cita en ${settings.shopName} a las ${timeLabel}. ¿Llegas a tiempo?`)}`;
      const badgeCls = b.status === 'Pendiente' ? 'badge-pend' : b.status === 'Confirmada' ? 'badge-conf' : b.status === 'Cancelada' ? 'badge-canc' : 'badge-done';
      return `
        <div class="admin-item">
          <div style="display:flex;justify-content:space-between;"><strong>${escapeHtml(b.name)} (${escapeHtml(phone)})</strong><span class="badge ${badgeCls}">${escapeHtml(b.status)}</span></div>
          <div>${escapeHtml(b.date)} • ${escapeHtml(timeLabel)} • ${escapeHtml(b.services)}</div>
          ${b.location === 'domicilio' ? `<div style="color:var(--gold);">Domicilio: ${escapeHtml(b.homeAddress)}</div>` : ''}
          <div><strong>${b.total} CUP</strong> (${escapeHtml(b.payment)})${b.discountAmount ? ` <span style="color:var(--gold);">(-${b.discountAmount} CUP fidelidad)</span>` : ''}</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
            <a class="btn btn-wa" style="width:auto;padding:5px 8px;font-size:0.75rem;" target="_blank" rel="noopener" href="${waConfirm}">Confirmar WA</a>
            <a class="btn btn-gold" style="width:auto;padding:5px 8px;font-size:0.75rem;" target="_blank" rel="noopener" href="${waRemind}">Recordatorio Hoy</a>
            <button class="btn btn-secondary" type="button" style="width:auto;padding:5px 8px;font-size:0.75rem;" onclick="setStatus(${b.id},'Confirmada')">Marcar Conf.</button>
            <button class="btn btn-primary" type="button" style="width:auto;padding:5px 8px;font-size:0.75rem;" onclick="setStatus(${b.id},'Completada')">Cobrar ✓</button>
            <button class="btn btn-secondary" type="button" style="width:auto;padding:5px 8px;font-size:0.75rem;color:#f87171;" onclick="deleteBooking(${b.id})">Eliminar</button>
          </div>
        </div>`;
    }).join("");

  document.getElementById("adminOrders").innerHTML = !orders.length
    ? "<p style='color:var(--muted);font-size:0.85rem;'>Sin pedidos de tienda aún.</p>"
    : [...orders].reverse().map(o => `
      <div class="admin-item">
        <div style="display:flex;justify-content:space-between;"><strong>${escapeHtml(o.buyerName)} (${escapeHtml(o.buyerPhone)})</strong><span class="badge ${o.status==='Entregado'?'badge-done':'badge-pend'}">${escapeHtml(o.status)}</span></div>
        <div style="font-size:0.8rem;color:var(--muted);">${escapeHtml(o.date)} • ${escapeHtml(o.items)}</div>
        <div>Dirección: ${escapeHtml(o.address)} • <strong>${o.total} CUP</strong></div>
        <div style="display:flex;gap:6px;margin-top:6px;">
          <button class="btn btn-primary" type="button" style="width:auto;padding:5px 8px;font-size:0.75rem;" onclick="setOrderStatus(${o.id}, 'Entregado')">Marcar Entregado</button>
          <button class="btn btn-secondary" type="button" style="width:auto;padding:5px 8px;font-size:0.75rem;color:#f87171;" onclick="deleteOrder(${o.id})">Eliminar</button>
        </div>
      </div>`).join("");

  const map = {};
  bookings.forEach(b => { const p = normalizePhone(b.phone); if (!map[p]) map[p] = { name: b.name, phone: p }; });
  const clients = Object.values(map);
  document.getElementById("adminClients").innerHTML = !clients.length
    ? "<p style='color:var(--muted);font-size:0.85rem;'>Sin clientes aún.</p>"
    : clients.map(c => {
      const info = getLoyaltyInfo(c.phone);
      const badge = info.nextMod === 0 && info.count > 0 ? '<span class="badge badge-loyal">¡10.º GRATIS!</span>' : info.nextMod === 5 ? '<span class="badge badge-loyal">¡5.º 50% OFF!</span>' : '';
      return `<div class="admin-item"><strong>${escapeHtml(c.name)}</strong> (${escapeHtml(c.phone)}) — ${info.count} completado(s) (${info.stampsInCycle}/10) ${badge}</div>`;
    }).join("");
}

function setOrderStatus(id, status) {
  const o = orders.find(x => x.id === id); if (!o) return;
  o.status = status; setStore("ab_orders", orders); renderAdmin();
}
function deleteOrder(id) {
  if (!confirm("¿Eliminar este pedido?")) return;
  orders = orders.filter(x => x.id !== id); setStore("ab_orders", orders); renderAdmin();
}

function setStatus(id, status) {
  const b = bookings.find(x => x.id === id); if (!b) return;
  b.status = status;
  if (status === "Completada") b.paidDate = getLocalTodayISO();
  setStore("ab_bookings", bookings); renderAdmin(); renderTimes();
}
function deleteBooking(id) {
  if (!confirm("¿Eliminar esta cita?")) return;
  bookings = bookings.filter(x => x.id !== id); setStore("ab_bookings", bookings); renderAdmin(); renderTimes();
}
function addExpense() {
  const desc = document.getElementById("expDesc").value.trim();
  const amount = parseFloat(document.getElementById("expAmt").value);
  if (!desc || Number.isNaN(amount) || amount <= 0) return showToast("Completa concepto y monto positivo.");
  expenses.push({ date: getLocalTodayISO(), desc, amount });
  setStore("ab_expenses", expenses);
  document.getElementById("expDesc").value = "";
  document.getElementById("expAmt").value = "";
  renderAdmin();
}
function togglePauseDate() {
  const d = document.getElementById("pauseDateInput").value; if (!d) return;
  pausedDates = pausedDates.includes(d) ? pausedDates.filter(x => x !== d) : [...pausedDates, d];
  setStore("ab_paused", pausedDates); renderAdmin(); renderTimes();
}
function generateQR() {
  document.getElementById("qrImg").src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.href)}`;
  document.getElementById("qrBox").style.display = "block";
}

function exportBackup() {
  const payload = { settings, services, bookings, orders, expenses, pausedDates, gallery, products, reviews, barbers };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `respaldo-barber-${getLocalTodayISO()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  showToast("Respaldo descargado.");
}
function importBackup(e) {
  const file = e.target.files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = ev => {
    try {
      const d = JSON.parse(ev.target.result);
      if (!d || typeof d !== "object") throw new Error("Formato inválido");
      if (d.settings && typeof d.settings === "object") { settings = { ...DEFAULT_SETTINGS, ...d.settings, heroImg: sanitizeImgUrl(d.settings.heroImg) }; setStore("ab_settings", settings); }
      if (Array.isArray(d.services)) { services = d.services.map(s => ({ ...s, img: sanitizeImgUrl(s.img) })); setStore("ab_services", services); }
      if (Array.isArray(d.bookings)) { bookings = d.bookings; setStore("ab_bookings", bookings); }
      if (Array.isArray(d.orders)) { orders = d.orders; setStore("ab_orders", orders); }
      if (Array.isArray(d.expenses)) { expenses = d.expenses; setStore("ab_expenses", expenses); }
      if (Array.isArray(d.pausedDates)) { pausedDates = d.pausedDates; setStore("ab_paused", pausedDates); }
      if (Array.isArray(d.gallery)) { gallery = d.gallery.map(sanitizeImgUrl).filter(Boolean); setStore("ab_gallery", gallery); }
      if (Array.isArray(d.products)) { products = d.products.map(p => ({ ...p, img: sanitizeImgUrl(p.img) })); setStore("ab_products", products); }
      if (Array.isArray(d.reviews)) { reviews = d.reviews; setStore("ab_reviews", reviews); }
      if (Array.isArray(d.barbers)) { barbers = d.barbers; setStore("ab_barbers", barbers); }
      applySettingsToUI(); renderServices(); renderShop(); renderGallery(); renderReviews(); renderAdmin();
      showToast("Respaldo restaurado.");
    } catch { showToast("Archivo inválido."); }
    e.target.value = "";
  };
  r.readAsText(file);
}

applySettingsToUI();
renderLoyaltyStamps(0);
renderServices();
renderShop();
renderGallery();
renderReviews();
