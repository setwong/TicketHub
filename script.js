(function () {
  "use strict";

  /* =========================================================
     Constants
     ========================================================= */
  var HOLD_MINUTES = 15;
  var HOLD_MS = HOLD_MINUTES * 60 * 1000;
  var FEE_RATE = 0.05;
  var RING_R = 52;
  var CIRC = 2 * Math.PI * RING_R;

  var LS_KEYS = {
    official: "th_officialTickets",
    listings: "th_userListings",
    history: "th_purchaseHistory",
    reservation: "th_reservation"
  };

  var THAI_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
    "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

  /* =========================================================
     Seed data
     ========================================================= */
  var SEED_OFFICIAL = [
    { id: "o1", name: "BTS World Tour Bangkok", category: "คอนเสิร์ต", zone: "Zone A", date: "2026-08-15", time: "19:00", location: "ราชมังคลากีฬาสถาน", price: 4500, qty: 4 },
    { id: "o2", name: "แม่นาค เดอะมิวสิคัล", category: "ละครเวที", zone: "VIP", date: "2026-07-20", time: "14:00", location: "เมืองไทยรัชดาลัยเธียเตอร์", price: 2500, qty: 6 },
    { id: "o3", name: "Bodyslam Live", category: "คอนเสิร์ต", zone: "Zone B", date: "2026-09-01", time: "18:30", location: "อิมแพ็ค อารีนา", price: 3000, qty: 5 },
    { id: "o4", name: "คิงเพาเวอร์มหานคร Show", category: "การแสดง", zone: "Standard", date: "2026-06-28", time: "20:00", location: "คิงเพาเวอร์มหานคร", price: 1800, qty: 7 },
    { id: "o5", name: "Tango Musical Theatre", category: "ละครเวที", zone: "Zone A", date: "2026-08-05", time: "19:30", location: "Thailand Cultural Centre", price: 3200, qty: 5 },
    { id: "o6", name: "Muse Festival 2026", category: "เทศกาลดนตรี", zone: "VIP", date: "2026-10-12", time: "16:00", location: "Thunder Dome", price: 5500, qty: 3 },
    { id: "o7", name: "ละครเวที: โอเทลโล", category: "ละครเวที", zone: "Zone C", date: "2026-08-22", time: "19:00", location: "หอศิลปะ กรุงเทพ", price: 2200, qty: 6 },
    { id: "o8", name: "Slot Machine Concert", category: "คอนเสิร์ต", zone: "Zone A", date: "2026-09-18", time: "19:00", location: "Voice Space", price: 2800, qty: 5 },
    { id: "o9", name: "Cirque du Soleil Bangkok", category: "การแสดง", zone: "Premium", date: "2026-11-05", time: "20:00", location: "IMPACT Exhibition Center", price: 6200, qty: 4 },
    { id: "o10", name: "Lomosonic Live in Bangkok", category: "คอนเสิร์ต", zone: "Zone B", date: "2026-08-09", time: "19:00", location: "GMM Live House", price: 1500, qty: 7 },
    { id: "o11", name: "หมอลำเฟส 2026", category: "เทศกาลดนตรี", zone: "Standard", date: "2026-07-25", time: "17:00", location: "สนามกีฬาแห่งชาติ", price: 900, qty: 10 },
    { id: "o12", name: "The Phantom of the Opera Bangkok", category: "ละครเวที", zone: "VIP", date: "2026-09-14", time: "19:30", location: "เมืองไทยรัชดาลัยเธียเตอร์", price: 4200, qty: 3 },
    { id: "o13", name: "Thaitanium Reunion Concert", category: "คอนเสิร์ต", zone: "Zone A", date: "2026-08-30", time: "19:00", location: "ราชมังคลากีฬาสถาน", price: 3500, qty: 6 },
    { id: "o14", name: "Bangkok International Dance Festival", category: "การแสดง", zone: "Premium", date: "2026-10-10", time: "18:00", location: "หอประชุมใหญ่ ศูนย์วัฒนธรรมแห่งประเทศไทย", price: 2600, qty: 5 },
    { id: "o15", name: "Big Mountain Music Festival", category: "เทศกาลดนตรี", zone: "Zone A", date: "2026-11-21", time: "15:00", location: "เขาใหญ่", price: 3900, qty: 8 }
  ];

  var SEED_LISTINGS = [
    { id: "u-demo-1", name: "Coldplay Music Of The Spheres - Bangkok", category: "คอนเสิร์ต", zone: "Zone B", date: "2026-08-18", time: "19:00", location: "ราชมังคลากีฬาสถาน", price: 6500, seller: "นัท วิภาวี", phone: "081-234-5678", reason: "ติดสอบช่วงเดียวกัน ไม่สามารถไปได้", verified: true, status: "available", createdAt: Date.now() - 86400000 },
    { id: "u-demo-2", name: "ละครเวที บางระจัน เดอะมิวสิคัล", category: "ละครเวที", zone: "Zone A", date: "2026-09-02", time: "19:30", location: "เมืองไทยรัชดาลัยเธียเตอร์", price: 1900, seller: "พลอย ศุภลักษณ์", phone: "089-555-1122", reason: "เปลี่ยนแผนเดินทางต่างประเทศ", verified: true, status: "available", createdAt: Date.now() - 43200000 }
  ];

  var SEED_HISTORY = [];

  /* =========================================================
     State
     ========================================================= */
  var official = [];
  var listings = [];
  var history = [];
  var reservation = null;
  var toastTimer = null;

  /* =========================================================
     Storage helpers
     ========================================================= */
  function persist(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); }
    catch (e) { console.error("storage error", e); }
  }
  function read(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw === null ? null : JSON.parse(raw);
    } catch (e) { return null; }
  }
  function loadState() {
    official = read(LS_KEYS.official);
    if (!official) { official = clone(SEED_OFFICIAL); persist(LS_KEYS.official, official); }

    listings = read(LS_KEYS.listings);
    if (listings === null) { listings = clone(SEED_LISTINGS); persist(LS_KEYS.listings, listings); }

    history = read(LS_KEYS.history);
    if (history === null) { history = clone(SEED_HISTORY); persist(LS_KEYS.history, history); }

    reservation = read(LS_KEYS.reservation);
  }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  /* =========================================================
     Formatting helpers
     ========================================================= */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function formatMoney(n) { return Number(n || 0).toLocaleString("th-TH"); }
  function formatThaiDate(iso) {
    var parts = String(iso).split("-").map(Number);
    var y = parts[0], m = parts[1], d = parts[2];
    return d + " " + THAI_MONTHS[m - 1] + " " + (y + 543);
  }
  function formatDateTime(ts) {
    var d = new Date(ts);
    var day = d.getDate(), mo = d.getMonth() + 1, yr = d.getFullYear() + 543;
    var hh = String(d.getHours()).padStart(2, "0");
    var mm = String(d.getMinutes()).padStart(2, "0");
    var ss = String(d.getSeconds()).padStart(2, "0");
    return day + "/" + mo + "/" + yr + " " + hh + ":" + mm + ":" + ss;
  }
  function catClass(cat) {
    if (cat === "คอนเสิร์ต") return "cat-con";
    if (cat === "ละครเวที") return "cat-theatre";
    if (cat === "การแสดง") return "cat-show";
    if (cat === "เทศกาลดนตรี") return "cat-fest";
    return "cat-con";
  }
  function zoneClass(zone) {
    var z = String(zone || "").toLowerCase();
    if (z.indexOf("vip") > -1) return "vip";
    if (z.indexOf("premium") > -1) return "premium";
    return "";
  }

  /* =========================================================
     Toast
     ========================================================= */
  function showToast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.add("hidden"); }, 2800);
  }

  /* =========================================================
     Rendering: market grid
     ========================================================= */
  function renderMarket() {
    var grid = document.getElementById("marketGrid");
    grid.innerHTML = official.map(marketCardHTML).join("");
  }
  function marketCardHTML(t) {
    var sold = t.qty <= 0;
    return (
      '<article class="ticket-card">' +
        '<div class="ticket-top">' +
          '<span class="tag tag-category ' + catClass(t.category) + '">' + esc(t.category) + "</span>" +
          '<span class="tag tag-zone ' + zoneClass(t.zone) + '">' + esc(t.zone) + "</span>" +
        "</div>" +
        '<h3 class="ticket-name">' + esc(t.name) + "</h3>" +
        '<ul class="ticket-meta">' +
          "<li>📅 " + formatThaiDate(t.date) + "</li>" +
          "<li>🕐 " + esc(t.time) + " น.</li>" +
          "<li>📍 " + esc(t.location) + "</li>" +
        "</ul>" +
        '<div class="ticket-stub-divider"></div>' +
        '<div class="ticket-bottom">' +
          '<span class="ticket-price">' + formatMoney(t.price) + "</span>" +
          (sold
            ? '<button class="btn-buy" disabled>บัตรหมด</button>'
            : '<button class="btn-buy" data-source="official" data-id="' + t.id + '">ซื้อตั๋ว</button>') +
        "</div>" +
      "</article>"
    );
  }

  /* =========================================================
     Rendering: resale grid (CRUD by users)
     ========================================================= */
  function renderResale() {
    var grid = document.getElementById("resaleGrid");
    var empty = document.getElementById("resaleEmpty");
    if (listings.length === 0) {
      grid.innerHTML = "";
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    grid.innerHTML = listings.map(resaleCardHTML).join("");
  }
  function resaleCardHTML(t) {
    var statusLabel = t.status === "reserved" ? "กำลังถูกจองโดยผู้อื่น" : (t.status === "sold" ? "ขายแล้ว" : null);
    var canAct = t.status === "available";
    return (
      '<article class="ticket-card">' +
        '<div class="ticket-top">' +
          '<span class="tag tag-category ' + catClass(t.category) + '">' + esc(t.category) + "</span>" +
          '<span class="tag tag-zone ' + zoneClass(t.zone) + '">' + esc(t.zone) + "</span>" +
        "</div>" +
        '<h3 class="ticket-name">' + esc(t.name) + "</h3>" +
        '<ul class="ticket-meta">' +
          "<li>📅 " + formatThaiDate(t.date) + "</li>" +
          "<li>🕐 " + esc(t.time) + " น.</li>" +
          "<li>📍 " + esc(t.location) + "</li>" +
        "</ul>" +
        '<p class="seller-row">👤 ผู้ขาย: ' + esc(t.seller) + ' <span class="verified-badge">✓ ยืนยันตัวตนแล้ว</span></p>' +
        (t.reason ? '<p class="reason-row">เหตุผลที่ปล่อยตั๋ว: ' + esc(t.reason) + "</p>" : "") +
        (statusLabel ? '<span class="status-pill">' + statusLabel + "</span>" : "") +
        '<div class="ticket-stub-divider"></div>' +
        '<div class="ticket-bottom">' +
          '<span class="ticket-price">' + formatMoney(t.price) + "</span>" +
          (canAct
            ? '<button class="btn-buy" data-source="user" data-id="' + t.id + '">ซื้อตั๋ว</button>'
            : '<button class="btn-buy" disabled>ไม่พร้อมขาย</button>') +
        "</div>" +
        (canAct
          ? '<div class="card-actions">' +
              '<button class="btn-edit" data-edit="' + t.id + '">แก้ไข</button>' +
              '<button class="btn-delete" data-delete="' + t.id + '">ลบ</button>' +
            "</div>"
          : "") +
      "</article>"
    );
  }

  /* =========================================================
     Rendering: history
     ========================================================= */
  function renderHistory() {
    var list = document.getElementById("historyList");
    var empty = document.getElementById("historyEmpty");
    if (history.length === 0) {
      list.innerHTML = "";
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    var sorted = history.slice().sort(function (a, b) { return b.purchasedAt - a.purchasedAt; });
    list.innerHTML = sorted.map(historyCardHTML).join("");
  }
  function historyCardHTML(h) {
    var ribbonClass = (h.status === "success") ? "ok" : "cancelled";
    var ribbonLabel = h.status === "success" ? "ซื้อสำเร็จ"
      : h.status === "timeout" ? "หมดเวลา · ยกเลิกอัตโนมัติ"
      : h.status === "user_cancelled" ? "ยกเลิกโดยผู้ใช้ · คืนเงินแล้ว"
      : "ยกเลิกแล้ว";
    var canCancel = h.status === "success" && h.ticketId;
    return (
      '<article class="history-card">' +
        '<div class="history-ribbon ' + ribbonClass + '"><span>' + esc(h.category) + "</span><span>" + ribbonLabel + "</span></div>" +
        '<div class="history-body">' +
          '<h3 class="history-name">' + esc(h.name) + "</h3>" +
          '<ul class="history-meta">' +
            "<li>📅 " + formatThaiDate(h.date) + "</li>" +
            "<li>🕐 " + esc(h.time) + " น.</li>" +
            "<li>📍 " + esc(h.location) + "</li>" +
            "<li>👤 " + esc(h.buyerName) + (h.sellerName ? " · ผู้ขาย: " + esc(h.sellerName) : " · จำหน่ายโดย TicketHub Official") + "</li>" +
          "</ul>" +
          '<div class="history-footer">' +
            '<span class="history-price">' + formatMoney(h.price) + "</span>" +
            '<span class="tag tag-zone ' + zoneClass(h.zone) + '">' + esc(h.zone) + "</span>" +
          "</div>" +
          '<div class="history-time">ทำรายการเมื่อ: ' + formatDateTime(h.purchasedAt) + "</div>" +
          (canCancel
            ? '<button class="btn-cancel-purchase" data-cancel-purchase="' + h.id + '">ยกเลิกตั๋วใบนี้</button>'
            : "") +
        "</div>" +
      "</article>"
    );
  }

  function renderAll() { renderMarket(); renderResale(); renderHistory(); }

  /* =========================================================
     Tabs
     ========================================================= */
  function bindTabs() {
    var btns = document.querySelectorAll(".tab-btn");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll(".tab-btn").forEach(function (b) { b.classList.remove("active"); });
        document.querySelectorAll(".tab-panel").forEach(function (p) { p.classList.remove("active"); });
        btn.classList.add("active");
        document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }
  function goToTab(name) {
    var btn = document.querySelector('.tab-btn[data-tab="' + name + '"]');
    if (btn) btn.click();
  }

  /* =========================================================
     Release / Edit / Delete form (CRUD: create + update + delete)
     ========================================================= */
  function bindReleaseForm() {
    var form = document.getElementById("releaseForm");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var editingId = document.getElementById("editingId").value;
      var obj = {
        id: editingId || ("u" + Date.now()),
        name: document.getElementById("f_name").value.trim(),
        date: document.getElementById("f_date").value,
        time: document.getElementById("f_time").value,
        location: document.getElementById("f_location").value.trim(),
        price: Number(document.getElementById("f_price").value),
        zone: document.getElementById("f_zone").value.trim(),
        category: document.getElementById("f_category").value,
        reason: document.getElementById("f_reason").value.trim(),
        seller: document.getElementById("f_seller").value.trim(),
        phone: document.getElementById("f_phone").value.trim(),
        verified: true,
        status: "available",
        createdAt: Date.now()
      };

      if (editingId) {
        var idx = listings.findIndex(function (l) { return l.id === editingId; });
        if (idx > -1) listings[idx] = Object.assign({}, listings[idx], obj, { id: editingId });
        showToast("แก้ไขตั๋วเรียบร้อยแล้ว");
      } else {
        listings.unshift(obj);
        showToast("ปล่อยตั๋วลงระบบเรียบร้อยแล้ว");
      }
      persist(LS_KEYS.listings, listings);
      renderResale();
      resetReleaseForm();
      goToTab("resale");
    });

    document.getElementById("releaseCancelBtn").addEventListener("click", resetReleaseForm);
  }

  function resetReleaseForm() {
    document.getElementById("releaseForm").reset();
    document.getElementById("editingId").value = "";
    document.getElementById("releaseSubmitBtn").textContent = "ปล่อยตั๋วลงระบบ";
    document.getElementById("releaseCancelBtn").classList.add("hidden");
    document.getElementById("releaseTitle").textContent = "ปล่อยตั๋วของคุณ";
  }

  function startEdit(id) {
    var t = listings.find(function (l) { return l.id === id; });
    if (!t) return;
    if (t.status !== "available") { showToast("ไม่สามารถแก้ไขตั๋วที่กำลังถูกจองหรือขายแล้วได้"); return; }

    document.getElementById("editingId").value = t.id;
    document.getElementById("f_name").value = t.name;
    document.getElementById("f_date").value = t.date;
    document.getElementById("f_time").value = t.time;
    document.getElementById("f_location").value = t.location;
    document.getElementById("f_price").value = t.price;
    document.getElementById("f_zone").value = t.zone;
    document.getElementById("f_category").value = t.category;
    document.getElementById("f_reason").value = t.reason || "";
    document.getElementById("f_seller").value = t.seller;
    document.getElementById("f_phone").value = t.phone;
    document.getElementById("f_confirm1").checked = true;
    document.getElementById("f_confirm2").checked = true;
    document.getElementById("releaseSubmitBtn").textContent = "บันทึกการแก้ไข";
    document.getElementById("releaseCancelBtn").classList.remove("hidden");
    document.getElementById("releaseTitle").textContent = "แก้ไขตั๋วของคุณ";
    goToTab("release");
  }

  function deleteListing(id) {
    var t = listings.find(function (l) { return l.id === id; });
    if (!t) return;
    if (t.status !== "available") { showToast("ไม่สามารถลบตั๋วที่กำลังถูกจองหรือขายแล้วได้"); return; }
    if (!confirm("ยืนยันลบตั๋วนี้ออกจากระบบ?")) return;
    listings = listings.filter(function (l) { return l.id !== id; });
    persist(LS_KEYS.listings, listings);
    renderResale();
    showToast("ลบตั๋วเรียบร้อยแล้ว");
  }

  /* =========================================================
     Click delegation: buy / edit / delete
     ========================================================= */
  function bindDelegation() {
    document.addEventListener("click", function (e) {
      var buyBtn = e.target.closest("[data-source]");
      if (buyBtn && !buyBtn.disabled) { openDetail(buyBtn.dataset.source, buyBtn.dataset.id); return; }

      var editBtn = e.target.closest("[data-edit]");
      if (editBtn) { startEdit(editBtn.dataset.edit); return; }

      var delBtn = e.target.closest("[data-delete]");
      if (delBtn) { deleteListing(delBtn.dataset.delete); return; }

      var cancelPurchaseBtn = e.target.closest("[data-cancel-purchase]");
      if (cancelPurchaseBtn) { openCancelPurchaseConfirm(cancelPurchaseBtn.dataset.cancelPurchase); return; }
    });
  }

  /* =========================================================
     Purchase flow: detail -> reservation hold -> confirm/cancel
     ========================================================= */
  function openDetail(source, id) {
    if (reservation) {
      showToast("คุณมีตั๋วที่กำลังจองอยู่ กรุณายืนยันหรือยกเลิกก่อนทำรายการใหม่");
      openHoldModal();
      return;
    }
    var t = source === "official"
      ? official.find(function (o) { return o.id === id; })
      : listings.find(function (l) { return l.id === id; });
    if (!t) return;
    if (source === "official" && t.qty <= 0) { showToast("บัตรหมดแล้ว"); return; }
    if (source === "user" && t.status !== "available") { showToast("ตั๋วนี้ไม่พร้อมขายแล้ว"); return; }

    renderDetailModal(source, t);
    showModal();
  }

  function renderDetailModal(source, t) {
    var fee = Math.round(t.price * FEE_RATE);
    var total = t.price + fee;
    document.getElementById("modalBody").innerHTML =
      '<div class="modal-header">' +
        '<span class="tag tag-category ' + catClass(t.category) + '">' + esc(t.category) + "</span>" +
        '<span class="tag tag-zone ' + zoneClass(t.zone) + '">' + esc(t.zone) + "</span>" +
      "</div>" +
      '<h2 class="modal-title">' + esc(t.name) + "</h2>" +
      '<ul class="modal-meta">' +
        "<li>📅 " + formatThaiDate(t.date) + "</li>" +
        "<li>🕐 " + esc(t.time) + " น.</li>" +
        "<li>📍 " + esc(t.location) + "</li>" +
        "<li>👤 " + (source === "user" ? "ผู้ขาย: " + esc(t.seller) + " ✓ ยืนยันตัวตนแล้ว" : "จำหน่ายโดย TicketHub Official") + "</li>" +
      "</ul>" +
      '<div class="price-breakdown">' +
        '<div class="pb-row"><span>ราคาตั๋ว</span><span>฿' + formatMoney(t.price) + "</span></div>" +
        '<div class="pb-row"><span>ค่าธรรมเนียมบริการ (5%)</span><span>฿' + formatMoney(fee) + "</span></div>" +
        '<div class="pb-row total"><span>ยอดรวมที่ต้องชำระ</span><span>฿' + formatMoney(total) + "</span></div>" +
      "</div>" +
      '<p class="escrow-note">🔒 เงินของคุณจะถูกพักไว้ในระบบ และโอนให้ผู้ขายเมื่อคุณกดยืนยันว่าได้รับตั๋วแล้วเท่านั้น เพื่อความปลอดภัย กรุณาอย่าโอนเงินให้ผู้ขายโดยตรง</p>' +
      '<form id="buyerForm">' +
        '<div class="form-row"><label for="b_name">ชื่อผู้ซื้อ</label><input type="text" id="b_name" required></div>' +
        '<div class="form-row"><label for="b_phone">เบอร์โทรศัพท์ (ยืนยันตัวตนผู้ซื้อ)</label><input type="tel" id="b_phone" required></div>' +
        '<button type="submit" class="btn-primary full">จองตั๋ว — ระบบกันที่นั่งให้ ' + HOLD_MINUTES + " นาที</button>" +
      "</form>";

    document.getElementById("buyerForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var buyerName = document.getElementById("b_name").value.trim();
      var buyerPhone = document.getElementById("b_phone").value.trim();
      startReservation(source, t, buyerName, buyerPhone);
    });
  }

  function startReservation(source, t, buyerName, buyerPhone) {
    var now = Date.now();
    reservation = {
      id: "r" + now,
      source: source,
      ticketId: t.id,
      name: t.name, category: t.category, zone: t.zone,
      date: t.date, time: t.time, location: t.location, price: t.price,
      sellerName: source === "user" ? t.seller : null,
      buyerName: buyerName, buyerPhone: buyerPhone,
      startedAt: now, expiresAt: now + HOLD_MS
    };

    if (source === "official") {
      var oi = official.findIndex(function (o) { return o.id === t.id; });
      if (oi > -1) { official[oi].qty -= 1; persist(LS_KEYS.official, official); }
      renderMarket();
    } else {
      var ui = listings.findIndex(function (l) { return l.id === t.id; });
      if (ui > -1) { listings[ui].status = "reserved"; persist(LS_KEYS.listings, listings); }
      renderResale();
    }
    persist(LS_KEYS.reservation, reservation);
    showToast("จองตั๋วสำเร็จ — กรุณายืนยันภายใน " + HOLD_MINUTES + " นาที");
    openHoldModal();
  }

  function openHoldModal() {
    renderHoldModal();
    showModal();
    updateHoldDisplay();
  }

  function renderHoldModal() {
    if (!reservation) return;
    var fee = Math.round(reservation.price * FEE_RATE);
    var total = reservation.price + fee;
    document.getElementById("modalBody").innerHTML =
      '<div class="hold-timer">' +
        '<svg class="timer-ring" viewBox="0 0 120 120">' +
          '<circle class="ring-bg" cx="60" cy="60" r="' + RING_R + '"></circle>' +
          '<circle class="ring-fg" id="ringFg" cx="60" cy="60" r="' + RING_R + '"></circle>' +
        "</svg>" +
        '<div class="timer-text" id="timerText">15:00</div>' +
      "</div>" +
      '<h2 class="modal-title" style="text-align:center">กำลังพักที่นั่งไว้ให้คุณ</h2>' +
      '<p class="hold-sub">กรุณายืนยันการชำระเงินภายในเวลาที่กำหนด มิฉะนั้นระบบจะปล่อยตั๋วคืนสู่ระบบโดยอัตโนมัติ</p>' +
      '<ul class="modal-meta">' +
        "<li>🎫 " + esc(reservation.name) + "</li>" +
        "<li>📅 " + formatThaiDate(reservation.date) + " · 🕐 " + esc(reservation.time) + " น.</li>" +
        "<li>📍 " + esc(reservation.location) + "</li>" +
      "</ul>" +
      '<div class="price-breakdown">' +
        '<div class="pb-row"><span>ราคาตั๋ว</span><span>฿' + formatMoney(reservation.price) + "</span></div>" +
        '<div class="pb-row"><span>ค่าธรรมเนียมบริการ</span><span>฿' + formatMoney(fee) + "</span></div>" +
        '<div class="pb-row total"><span>ยอดรวม</span><span>฿' + formatMoney(total) + "</span></div>" +
      "</div>" +
      '<div class="hold-actions">' +
        '<button class="btn-confirm" id="confirmBtn">✓ ยืนยันการชำระเงิน</button>' +
        '<button class="btn-cancel" id="cancelBtn">✕ ยกเลิกการจอง</button>' +
      "</div>";

    document.getElementById("ringFg").style.strokeDasharray = String(CIRC);
    document.getElementById("confirmBtn").addEventListener("click", confirmPurchase);
    document.getElementById("cancelBtn").addEventListener("click", function () { cancelReservation("cancelled"); });
  }

  function confirmPurchase() {
    if (!reservation) return;
    var fee = Math.round(reservation.price * FEE_RATE);
    history.unshift({
      id: "h" + Date.now(),
      name: reservation.name, category: reservation.category, zone: reservation.zone,
      date: reservation.date, time: reservation.time, location: reservation.location,
      price: reservation.price + fee,
      buyerName: reservation.buyerName, sellerName: reservation.sellerName,
      status: "success", purchasedAt: Date.now(), source: reservation.source, ticketId: reservation.ticketId
    });
    persist(LS_KEYS.history, history);

    if (reservation.source === "user") {
      var ui = listings.findIndex(function (l) { return l.id === reservation.ticketId; });
      if (ui > -1) { listings[ui].status = "sold"; persist(LS_KEYS.listings, listings); }
    }

    renderResale(); renderHistory(); renderMarket();
    showResultModal(true);
    reservation = null;
    persist(LS_KEYS.reservation, null);
    document.getElementById("holdBanner").classList.add("hidden");
  }

  function cancelReservation(reasonStatus) {
    if (!reservation) return;

    if (reservation.source === "official") {
      var oi = official.findIndex(function (o) { return o.id === reservation.ticketId; });
      if (oi > -1) { official[oi].qty += 1; persist(LS_KEYS.official, official); }
    } else {
      var ui = listings.findIndex(function (l) { return l.id === reservation.ticketId; });
      if (ui > -1) { listings[ui].status = "available"; persist(LS_KEYS.listings, listings); }
    }

    history.unshift({
      id: "h" + Date.now(),
      name: reservation.name, category: reservation.category, zone: reservation.zone,
      date: reservation.date, time: reservation.time, location: reservation.location,
      price: reservation.price,
      buyerName: reservation.buyerName, sellerName: reservation.sellerName,
      status: reasonStatus, purchasedAt: Date.now(), source: reservation.source
    });
    persist(LS_KEYS.history, history);

    renderResale(); renderHistory(); renderMarket();
    showResultModal(false, reasonStatus);
    reservation = null;
    persist(LS_KEYS.reservation, null);
    document.getElementById("holdBanner").classList.add("hidden");
  }

  /* =========================================================
     Cancel an already-completed purchase (from History tab)
     ========================================================= */
  function openCancelPurchaseConfirm(historyId) {
    var h = history.find(function (x) { return x.id === historyId; });
    if (!h) return;
    if (h.status !== "success") { showToast("รายการนี้ไม่สามารถยกเลิกได้"); return; }

    document.getElementById("modalBody").innerHTML =
      '<span class="result-icon">⚠️</span>' +
      '<h2 class="modal-title" style="text-align:center">ยกเลิกตั๋วใบนี้?</h2>' +
      '<ul class="modal-meta" style="margin-bottom:6px">' +
        "<li>🎫 " + esc(h.name) + "</li>" +
        "<li>📅 " + formatThaiDate(h.date) + " · 🕐 " + esc(h.time) + " น.</li>" +
        "<li>📍 " + esc(h.location) + "</li>" +
      "</ul>" +
      '<p class="result-text">ระบบจะคืนเงินยอด ฿' + formatMoney(h.price) + ' ให้คุณ และปล่อยตั๋วใบนี้กลับเข้าสู่ระบบให้ผู้อื่นซื้อต่อได้ การยกเลิกนี้ไม่สามารถเรียกคืนได้</p>' +
      '<div class="hold-actions">' +
        '<button class="btn-confirm" id="confirmCancelPurchaseBtn">ยืนยันยกเลิกและคืนเงิน</button>' +
        '<button class="btn-ghost" id="keepPurchaseBtn">ไม่ยกเลิก</button>' +
      "</div>";

    document.getElementById("confirmCancelPurchaseBtn").addEventListener("click", function () {
      cancelPurchasedTicket(historyId);
    });
    document.getElementById("keepPurchaseBtn").addEventListener("click", closeModal);
    showModal();
  }

  function cancelPurchasedTicket(historyId) {
    var idx = history.findIndex(function (x) { return x.id === historyId; });
    if (idx === -1) return;
    var h = history[idx];
    if (h.status !== "success") { showToast("รายการนี้ไม่สามารถยกเลิกได้"); return; }

    if (h.source === "official") {
      var oi = official.findIndex(function (o) { return o.id === h.ticketId; });
      if (oi > -1) { official[oi].qty += 1; persist(LS_KEYS.official, official); }
    } else if (h.source === "user") {
      var ui = listings.findIndex(function (l) { return l.id === h.ticketId; });
      if (ui > -1) { listings[ui].status = "available"; persist(LS_KEYS.listings, listings); }
    }

    history[idx] = Object.assign({}, h, { status: "user_cancelled", cancelledAt: Date.now() });
    persist(LS_KEYS.history, history);

    renderHistory(); renderResale(); renderMarket();
    showToast("ยกเลิกตั๋วสำเร็จ — คืนเงิน ฿" + formatMoney(h.price) + " เรียบร้อยแล้ว");
    closeModal();
  }


  function showResultModal(success, reason) {
    var body = document.getElementById("modalBody");
    if (success) {
      body.innerHTML =
        '<span class="result-icon">🎉</span>' +
        '<h2 class="modal-title" style="text-align:center">ซื้อตั๋วสำเร็จ!</h2>' +
        '<p class="result-text">ระบบบันทึกรายการไว้ในประวัติการซื้อแล้ว ผู้ขายจะได้รับเงินหลังคุณยืนยันว่าได้รับตั๋วเรียบร้อย</p>' +
        '<button class="btn-primary full" id="resultCloseBtn">ไปที่ประวัติการซื้อ</button>';
    } else {
      var msg = reason === "timeout"
        ? "หมดเวลาการจอง ระบบได้ปล่อยตั๋วคืนสู่ระบบโดยอัตโนมัติ"
        : "ยกเลิกการจองแล้ว ตั๋วถูกปล่อยกลับสู่ระบบ";
      body.innerHTML =
        '<span class="result-icon">⏳</span>' +
        '<h2 class="modal-title" style="text-align:center">ยกเลิกการจอง</h2>' +
        '<p class="result-text">' + msg + "</p>" +
        '<button class="btn-primary full" id="resultCloseBtn">ปิดหน้าต่าง</button>';
    }
    document.getElementById("resultCloseBtn").addEventListener("click", function () {
      closeModal();
      if (success) goToTab("history");
    });
    showModal();
  }

  /* =========================================================
     Countdown tick (drives modal ring + floating banner)
     ========================================================= */
  function updateHoldDisplay() {
    var banner = document.getElementById("holdBanner");
    if (!reservation) { banner.classList.add("hidden"); return; }

    var remaining = reservation.expiresAt - Date.now();
    if (remaining <= 0) { cancelReservation("timeout"); return; }

    var mm = Math.floor(remaining / 60000);
    var ss = Math.floor((remaining % 60000) / 1000);
    var label = String(mm).padStart(2, "0") + ":" + String(ss).padStart(2, "0");

    banner.classList.remove("hidden");
    document.getElementById("holdBannerTime").textContent = label;

    var timerText = document.getElementById("timerText");
    if (timerText) {
      timerText.textContent = label;
      var ringFg = document.getElementById("ringFg");
      var frac = remaining / HOLD_MS;
      ringFg.style.strokeDashoffset = String(CIRC * (1 - frac));
      ringFg.style.stroke = frac < 0.2 ? "var(--red)" : "var(--gold)";
    }
  }

  /* =========================================================
     Modal show/hide
     ========================================================= */
  function showModal() { document.getElementById("purchaseModal").classList.remove("hidden"); }
  function closeModal() { document.getElementById("purchaseModal").classList.add("hidden"); }

  function bindModal() {
    document.getElementById("closeModalBtn").addEventListener("click", closeModal);
    document.getElementById("purchaseModal").addEventListener("click", function (e) {
      if (e.target.id === "purchaseModal") closeModal();
    });
    document.getElementById("holdBanner").addEventListener("click", function () {
      if (reservation) openHoldModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });
  }

  /* =========================================================
     Init
     ========================================================= */
  function init() {
    loadState();
    bindTabs();
    bindReleaseForm();
    bindModal();
    bindDelegation();
    renderAll();

    if (reservation && reservation.expiresAt <= Date.now()) {
      cancelReservation("timeout");
    } else if (reservation) {
      showToast("คุณมีตั๋วที่กำลังจองอยู่ — เหลือเวลายืนยันอีกไม่นาน");
    }

    updateHoldDisplay();
    setInterval(updateHoldDisplay, 1000);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
