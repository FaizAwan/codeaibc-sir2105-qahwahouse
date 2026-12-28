(function () {
  "use strict";
  var WA = "923012481127";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function sar(n) { return "SAR " + n; }
  function waLink(text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); }

  /* ---------- sticky nav + burger ---------- */
  var nav = $("#nav");
  function onNav() { nav.classList.toggle("scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onNav, { passive: true });
  onNav();
  var burger = $("#burger"), navLinks = $("#nav-links");
  burger.addEventListener("click", function () {
    var open = navLinks.classList.toggle("open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("#nav-links a").forEach(function (a) {
    a.addEventListener("click", function () { navLinks.classList.remove("open"); });
  });

  /* ---------- pinned hero scroll-zoom ---------- */
  var pin = $(".hero-pin"), heroImg = $("#hero-img"), heroText = $("#hero-text"),
      heroShade = $("#hero-shade"), heroMeta = $("#hero-meta");
  function heroScroll() {
    if (reduced) return;
    var total = pin.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    var p = Math.min(1, Math.max(0, window.scrollY / total));
    heroImg.style.transform = "scale(" + (1.02 + p * 0.26) + ")";
    heroText.style.opacity = String(1 - p * 1.15);
    heroText.style.transform = "translateY(" + (-p * 70) + "px)";
    heroShade.style.opacity = String(0.85 - p * 0.35);
    heroMeta.style.opacity = String(1 - p * 1.6);
  }
  window.addEventListener("scroll", heroScroll, { passive: true });
  window.addEventListener("resize", heroScroll);
  heroScroll();

  /* ---------- scroll reveal ---------- */
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.14 });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- toast ---------- */
  var toast = $("#toast"), toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2400);
  }

  /* ---------- qahwa builder ---------- */
  var ROASTS = {
    light:   { name: "Light Cardamom", price: 18, note: "Golden and fragrant — the Hejazi welcome in a cup." },
    classic: { name: "Classic",        price: 16, note: "A deeper roast with gentle spice, easy all day." },
    saffron: { name: "Saffron",        price: 24, note: "Our signature. Saffron is added last, never boiled." }
  };
  var SIZES = {
    cup:   { name: "Finjan Cup",     factor: 1,   serves: 1, qtyLabel: "Cups",          unit: "cup" },
    small: { name: "Dallah — Small", factor: 3,   serves: 4, qtyLabel: "Small dallahs", unit: "small dallah" },
    large: { name: "Dallah — Large", factor: 5.5, serves: 8, qtyLabel: "Large dallahs", unit: "large dallah" }
  };
  var EXTRAS = {
    dates:   { name: "Sukkari Dates (brass bowl)", price: 22 },
    maamoul: { name: "Maamoul (4 pieces)",         price: 18 }
  };
  var build = { roast: "light", size: "cup", qty: 2, extras: { dates: 0, maamoul: 0 } };

  function unitPrice() { return Math.round(ROASTS[build.roast].price * SIZES[build.size].factor); }

  function renderBuilder() {
    var roast = ROASTS[build.roast], size = SIZES[build.size], unit = unitPrice();
    // serving prices follow the chosen roast
    $("#price-cup").textContent = sar(Math.round(roast.price * SIZES.cup.factor));
    $("#price-small").textContent = sar(Math.round(roast.price * SIZES.small.factor));
    $("#price-large").textContent = sar(Math.round(roast.price * SIZES.large.factor));
    $("#qty-label").textContent = size.qtyLabel;
    $("#qty-val").textContent = build.qty;
    var guests = size.serves * build.qty;
    $("#serves-note").textContent = "Serves about " + guests + (guests === 1 ? " guest" : " guests");
    $("#extra-dates-val").textContent = build.extras.dates;
    $("#extra-maamoul-val").textContent = build.extras.maamoul;

    var lines = [], total = unit * build.qty;
    lines.push({
      label: roast.name + " qahwa — " + size.name + " × " + build.qty,
      amount: unit * build.qty
    });
    Object.keys(EXTRAS).forEach(function (key) {
      var q = build.extras[key];
      if (q > 0) {
        lines.push({ label: EXTRAS[key].name + " × " + q, amount: EXTRAS[key].price * q });
        total += EXTRAS[key].price * q;
      }
    });
    $("#builder-summary").innerHTML = lines.map(function (l) {
      return "<li><span>" + l.label + "</span><span>" + sar(l.amount) + "</span></li>";
    }).join("");
    $("#builder-total").textContent = sar(total);

    var helper;
    if (build.extras.dates === 0 && build.extras.maamoul === 0) {
      helper = roast.note + " Add dates and it becomes a proper welcome.";
    } else if (guests >= 8) {
      helper = "A full majlis order — we will keep a second dallah warm for refills.";
    } else if (build.roast === "saffron") {
      helper = "Saffron with something sweet beside it. The house approves.";
    } else {
      helper = "Dates first, then the pour. Serves about " + guests + (guests === 1 ? " guest." : " guests.");
    }
    $("#builder-helper").textContent = helper;

    var msg = "Assalamu alaikum QahwaHouse! I would like to order:\n" +
      lines.map(function (l) { return "• " + l.label + " — " + sar(l.amount); }).join("\n") +
      "\nTotal: " + sar(total) + " (demo prices)";
    $("#builder-order").href = waLink(msg);
    return total;
  }

  $$("#roast-options .roast").forEach(function (btn) {
    btn.addEventListener("click", function () {
      $$("#roast-options .roast").forEach(function (b) {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      build.roast = btn.getAttribute("data-roast");
      renderBuilder();
    });
  });
  $$("#size-options .size").forEach(function (btn) {
    btn.addEventListener("click", function () {
      $$("#size-options .size").forEach(function (b) {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      build.size = btn.getAttribute("data-size");
      renderBuilder();
    });
  });
  $("#qty-plus").addEventListener("click", function () {
    build.qty = Math.min(20, build.qty + 1); renderBuilder();
  });
  $("#qty-minus").addEventListener("click", function () {
    build.qty = Math.max(1, build.qty - 1); renderBuilder();
  });
  $$(".extra-plus").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var k = btn.getAttribute("data-extra");
      build.extras[k] = Math.min(10, build.extras[k] + 1); renderBuilder();
    });
  });
  $$(".extra-minus").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var k = btn.getAttribute("data-extra");
      build.extras[k] = Math.max(0, build.extras[k] - 1); renderBuilder();
    });
  });
  renderBuilder();

  /* ---------- menu rail + cart drawer ---------- */
  var MENU = [
    { id: "light-cup",  name: "Light Cardamom Finjan", ar: "قهوة بالهيل", desc: "Golden Hejazi qahwa, poured at your table.", price: 18, img: "assets/cardamom.jpg" },
    { id: "saffron-cup",name: "Saffron Finjan",        ar: "قهوة بالزعفران", desc: "Our signature roast, finished with saffron.", price: 24, img: "assets/saffron.jpg" },
    { id: "classic-dallah", name: "Classic Dallah",    ar: "دلة كلاسيك", desc: "A small dallah of the classic roast for the table.", price: 48, img: "assets/finjan.jpg" },
    { id: "dates-bowl", name: "Sukkari Dates",         ar: "تمر سكري", desc: "Qassim Sukkari dates in a brass bowl.", price: 22, img: "assets/dates.jpg" },
    { id: "maamoul",    name: "Maamoul Plate",         ar: "معمول", desc: "Four date-filled pieces, baked this morning.", price: 18, img: "assets/maamoul.jpg" },
    { id: "baklava",    name: "Pistachio Baklava",     ar: "بقلاوة", desc: "Crisp layers, Aleppo pistachio, light syrup.", price: 26, img: "assets/baklava.jpg" },
    { id: "dark-roast", name: "Jeddah Dark Roast",     ar: "قهوة غامقة", desc: "A darker, slower cup for late evenings.", price: 20, img: "assets/darkcup.jpg" },
    { id: "full-service", name: "Full Majlis Service", ar: "ضيافة المجلس", desc: "Large dallah, dates and maamoul for the room.", price: 129, img: "assets/tray.jpg" }
  ];
  var cart = {}; // id -> qty

  var rail = $("#rail");
  rail.innerHTML = MENU.map(function (item) {
    return '<article class="card">' +
      '<div class="card-img"><img src="' + item.img + '" alt="' + item.name + '" loading="lazy" draggable="false"></div>' +
      '<div class="card-body"><p class="card-ar" lang="ar">' + item.ar + "</p>" +
      "<h3>" + item.name + "</h3><p>" + item.desc + "</p>" +
      '<div class="card-foot"><b>' + sar(item.price) + "</b>" +
      '<button class="add-btn" data-id="' + item.id + '">Add to tray</button></div></div></article>';
  }).join("");

  function cartCount() {
    return Object.keys(cart).reduce(function (s, k) { return s + cart[k]; }, 0);
  }
  function cartTotal() {
    return MENU.reduce(function (s, item) { return s + (cart[item.id] || 0) * item.price; }, 0);
  }
  function renderCart() {
    $("#cart-badge").textContent = cartCount();
    var items = MENU.filter(function (item) { return cart[item.id] > 0; });
    $("#drawer-empty").style.display = items.length ? "none" : "block";
    $("#drawer-items").innerHTML = items.map(function (item) {
      var q = cart[item.id];
      return '<div class="drawer-item"><img src="' + item.img + '" alt="">' +
        '<div class="di-info"><strong>' + item.name + "</strong>" +
        "<small>" + sar(item.price) + " each</small>" +
        '<div class="di-line">' + sar(item.price * q) + "</div></div>" +
        '<div class="stepper small">' +
        '<button class="cart-minus" data-id="' + item.id + '" aria-label="One less">&minus;</button>' +
        "<strong>" + q + "</strong>" +
        '<button class="cart-plus" data-id="' + item.id + '" aria-label="One more">+</button>' +
        "</div></div>";
    }).join("");
    var total = cartTotal();
    $("#drawer-total").textContent = sar(total);
    var msg = items.length
      ? "Assalamu alaikum QahwaHouse! From the menu I would like:\n" +
        items.map(function (i) { return "• " + i.name + " × " + cart[i.id] + " — " + sar(i.price * cart[i.id]); }).join("\n") +
        "\nTotal: " + sar(total) + " (demo prices)"
      : "Assalamu alaikum QahwaHouse!";
    $("#drawer-order").href = waLink(msg);
    $$(".cart-plus").forEach(function (btn) {
      btn.addEventListener("click", function () {
        cart[btn.getAttribute("data-id")]++; renderCart();
      });
    });
    $$(".cart-minus").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        cart[id] = Math.max(0, cart[id] - 1);
        if (cart[id] === 0) delete cart[id];
        renderCart();
      });
    });
  }
  $$(".add-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-id");
      cart[id] = (cart[id] || 0) + 1;
      renderCart();
      var item = MENU.filter(function (m) { return m.id === id; })[0];
      showToast(item.name + " added to your tray");
    });
  });
  renderCart();

  var drawer = $("#drawer"), overlay = $("#drawer-overlay");
  function openDrawer() { drawer.classList.add("open"); overlay.classList.add("open"); }
  function closeDrawer() { drawer.classList.remove("open"); overlay.classList.remove("open"); }
  $("#cart-btn").addEventListener("click", openDrawer);
  $("#drawer-close").addEventListener("click", closeDrawer);
  overlay.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });

  /* rail arrows + drag */
  function railStep(dir) {
    rail.scrollBy({ left: dir * Math.min(rail.clientWidth * 0.8, 680), behavior: reduced ? "auto" : "smooth" });
  }
  $("#rail-prev").addEventListener("click", function () { railStep(-1); });
  $("#rail-next").addEventListener("click", function () { railStep(1); });
  var dragging = false, dragX = 0, dragScroll = 0, dragMoved = false;
  rail.addEventListener("pointerdown", function (e) {
    dragging = true; dragMoved = false; dragX = e.clientX; dragScroll = rail.scrollLeft;
    rail.classList.add("dragging");
  });
  rail.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    var dx = e.clientX - dragX;
    if (Math.abs(dx) > 4) dragMoved = true;
    rail.scrollLeft = dragScroll - dx;
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) {
    rail.addEventListener(ev, function () { dragging = false; rail.classList.remove("dragging"); });
  });
  rail.addEventListener("click", function (e) {
    if (dragMoved) { e.preventDefault(); e.stopPropagation(); dragMoved = false; }
  }, true);

  /* ---------- majlis reservation ---------- */
  var guests = 4;
  function renderVisit() {
    $("#v-guests").textContent = guests;
    var note = guests <= 2 ? "a finjan each, poured slowly."
      : guests <= 5 ? "a small dallah will do nicely."
      : guests <= 9 ? "a large dallah and dates for the room."
      : "the full majlis service — we will warm two dallahs.";
    var name = $("#v-name").value.trim();
    var date = $("#v-date").value;
    $("#visit-summary").textContent =
      (name ? name + ", " : "") + guests + (guests === 1 ? " guest" : " guests") +
      (date ? " on " + date : "") + " — " + note;
  }
  $("#v-plus").addEventListener("click", function () { guests = Math.min(20, guests + 1); renderVisit(); });
  $("#v-minus").addEventListener("click", function () { guests = Math.max(1, guests - 1); renderVisit(); });
  $("#v-name").addEventListener("input", renderVisit);
  $("#v-date").addEventListener("change", renderVisit);
  renderVisit();
  $("#visit-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#v-name").value.trim() || "Guest";
    var date = $("#v-date").value || "a date to confirm";
    var msg = "Assalamu alaikum QahwaHouse! Majlis reservation:\n• Name: " + name +
      "\n• Date: " + date + "\n• Guests: " + guests +
      "\nPlease confirm. Shukran!";
    window.open(waLink(msg), "_blank");
    showToast("Reservation ready — confirm it on WhatsApp");
  });
})();
