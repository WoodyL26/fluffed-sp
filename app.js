/* Fluffed — menu & WhatsApp order. Menu data lives in menu.js. */
(() => {
  "use strict";

  // index.html = café menu, cakes.html = whole cake pre-orders (<body data-mode="cakes">),
  // menu.html = look only, for the QR in the café (<body data-mode="view">): no order, no WhatsApp
  const CAKES = document.body.dataset.mode === "cakes";
  const VIEW = document.body.dataset.mode === "view";
  const CART_KEY = CAKES ? "fluffed-cake-cart-v1" : "fluffed-cart-v1";
  const CUSTOMER_KEY = "fluffed-customer-v1";
  const $ = (sel, root = document) => root.querySelector(sel);

  /* ---------- helpers ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => "RM " + n.toFixed(2);
  const short = (n) => (n == null ? "" : Number.isInteger(n) ? String(n) : n.toFixed(2));
  const round2 = (n) => Math.round(n * 100) / 100;
  const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const to12 = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return `${((h + 11) % 12) + 1}${m ? ":" + String(m).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`;
  };

  // today's date in Malaysia, e.g. "2026-12-12"; items/news with from/until only show inside that range
  const TODAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const live = (x) => !(x.from && TODAY < x.from) && !(x.until && TODAY > x.until);
  const HIGHLIGHT_TAGS = ["Christmas", "Seasonal", "New"];
  const addDays = (ymd, n) => { const d = new Date(ymd + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  // index every item and resolve its option groups once
  const ITEMS = new Map();
  for (const cat of MENU) {
    cat.items = cat.items.filter((i) => !i.hidden && live(i));
    if (VIEW && typeof VIEW_HIDE !== "undefined" && VIEW_HIDE.includes(cat.id)) cat.items = [];
    for (const i of cat.items) i.wholeCake = i.wholeCake ?? cat.wholeCake ?? false;
    // cake page: whole cakes only. Café menu: whole cakes open the cake page instead.
    if (CAKES) cat.items = cat.items.filter((i) => i.wholeCake);
    for (const item of cat.items) {
      item.boxFee = item.boxFee ?? cat.boxFee ?? 0;
      // an option can be a group, the name of one in OPTIONS, or a name that lists several (hotAddons)
      const resolve = (o) => (typeof o === "string" ? resolve(OPTIONS[o]) : Array.isArray(o) ? o.flatMap(resolve) : o ? [o] : []);
      item.groups = (item.options || []).flatMap(resolve);
      ITEMS.set(item.id, item);
    }
  }

  /* ---------- opening hours (Malaysia time) ---------- */
  function klMinutesNow() {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kuala_Lumpur", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    const get = (t) => Number(parts.find((p) => p.type === t).value);
    return get("hour") * 60 + get("minute");
  }
  function isOpen() {
    const now = klMinutesNow();
    return now >= toMin(SHOP.hours.open) && now <= toMin(SHOP.hours.lastOrder);
  }
  function renderStatus() {
    const el = $("#status");
    if (CAKES) {
      el.textContent = `Pre-order anytime · we reply ${to12(SHOP.hours.open)} – ${to12(SHOP.hours.close || "22:30")}`;
      el.classList.remove("is-closed");
      return;
    }
    if (isOpen()) {
      el.textContent = `Open now · last call ${to12(SHOP.hours.lastOrder)}`;
      el.classList.remove("is-closed");
    } else {
      el.textContent = `Closed · ${VIEW ? "we" : "orders"} open at ${to12(SHOP.hours.open)}`;
      el.classList.add("is-closed");
    }
  }

  /* ---------- cart state ---------- */
  // line: { key, id, sel: [[choiceIdx,...] per group], note, qty }
  let cart = VIEW ? [] : load(CART_KEY, []).filter((l) => ITEMS.has(l.id) && validSel(ITEMS.get(l.id), l.sel) &&
    (CAKES || !ITEMS.get(l.id).wholeCake));   // whole cakes are ordered on the cake page only
  let customer = load(CUSTOMER_KEY, { name: "", phone: "", address: "" });

  function load(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
  function save() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer)); } catch {} }
  function validSel(item, sel) {
    return Array.isArray(sel) && sel.length === item.groups.length &&
      sel.every((s, g) => Array.isArray(s) && s.every((c) => item.groups[g].choices[c]));
  }

  function unitPrice(item, sel) {
    let p = item.price;
    sel.forEach((s, g) => s.forEach((c) => { p += item.groups[g].choices[c].price || 0; }));
    return round2(p);
  }
  function isPint(item, sel) { return sel.some((s, g) => s.some((c) => item.groups[g].choices[c].pint)); }
  function optionText(item, sel) {
    const out = [];
    sel.forEach((s, g) => s.forEach((c) => {
      const ch = item.groups[g].choices[c];
      if (ch.name === "As described") return;
      if (item.groups[g].quiet && c === 0) return;   // the usual choice (e.g. Normal sweetness) is not written out
      out.push((ch.short || ch.name) + (ch.price && !ch.pint && !ch.size ? ` (+${short(ch.price)})` : ""));
    }));
    return out;
  }

  function totals() {
    let subtotal = 0, pintQty = 0, pintSum = 0, count = 0, boxQty = 0, boxFee = 0;
    for (const l of cart) {
      const item = ITEMS.get(l.id);
      const line = unitPrice(item, l.sel) * l.qty;
      subtotal += line; count += l.qty;
      if (item.boxFee) { boxQty += l.qty; boxFee += item.boxFee * l.qty; }
      if (isPint(item, l.sel)) { pintQty += l.qty; pintSum += line; }
    }
    const rate = pintQty >= 3 ? 0.2 : pintQty === 2 ? 0.1 : 0;
    const discount = round2(pintSum * rate);
    boxFee = round2(boxFee);
    return { count, subtotal: round2(subtotal), rate, discount, boxQty, boxFee, total: round2(subtotal - discount + boxFee) };
  }

  const lineKey = (id, sel, note, cake) =>
    id + "|" + JSON.stringify(sel) + "|" + note.trim().toLowerCase() + (cake ? "|" + JSON.stringify(cake) : "");
  function addToCart(id, sel, note, qty, cake) {
    const key = lineKey(id, sel, note, cake);
    const found = cart.find((l) => l.key === key);
    if (found) found.qty += qty; else cart.push({ key, id, sel, note: note.trim(), qty, ...(cake ? { cake } : {}) });
    save(); renderCartBar(true); renderBadges();
  }
  // Edit in the order: change a line in place. If it now matches another line, the two are joined.
  function updateLine(line, sel, note, qty, cake) {
    const key = lineKey(line.id, sel, note, cake);
    const twin = cart.find((l) => l !== line && l.key === key);
    if (twin) { twin.qty += qty; cart.splice(cart.indexOf(line), 1); }
    else Object.assign(line, { key, sel, note: note.trim(), qty }, cake ? { cake } : {});
    save(); renderCartBar(true); renderBadges();
  }

  /* ---------- menu rendering ---------- */
  function priceLabel(item) {
    if (item.dineIn) return `${item.price ? `RM ${short(item.price)} ` : ""}<small>${item.price ? "· " : ""}dine-in only</small>`;
    const size = item.groups.find((g) => g.name === "Size" && g.choices.some((c) => c.pint));
    if (size) return `RM ${short(item.price)} <small>· pint RM ${short(item.price + size.choices.find((c) => c.pint).price)}</small>`;
    const sizes = item.groups.find((g) => g.choices.some((c) => c.size));
    if (sizes) return `<small>from</small> RM ${short(item.price)}`;
    const temp = item.groups.find((g) => g === OPTIONS.temp);
    if (temp) return `RM ${short(item.price)} <small>· iced ${short(item.price + temp.choices[1].price)}</small>`;
    return `RM ${short(item.price)}`;
  }

  // soldOut: true shows "Sold out"; soldOut: "Temporarily unavailable" shows that text instead
  const soldText = (item) => (typeof item.soldOut === "string" ? item.soldOut : "Sold out");
  function tagHtml(item) {
    const tags = [...(item.tags || [])];
    if (item.soldOut) tags.unshift(soldText(item));
    if (!tags.length) return "";
    return `<div class="tags">${tags.map((t) => `<span class="tag${item.soldOut && t === soldText(item) ? " tag--soldout" : t === "Spicy" ? " tag--spicy" : t === "New" ? " tag--new" : t === "Seasonal" ? " tag--seasonal" : t === "Christmas" ? " tag--xmas" : ""}">${esc(t)}</span>`).join("")}</div>`;
  }

  function mediaHtml(item) {
    if (VIEW) return item.img ? `<div class="item__media"><img src="images/${esc(item.img)}" alt="" loading="lazy" decoding="async" width="104" height="104"></div>` : "";
    return item.img
      ? `<div class="item__media"><img src="images/${esc(item.img)}" alt="" loading="lazy" decoding="async" width="104" height="104"><span class="item__add" aria-hidden="true">+</span></div>`
      : `<div class="item__media item__media--none"><span class="item__add" aria-hidden="true">+</span></div>`;
  }

  const viewNote = VIEW && typeof VIEW_NOTE === "string" ? VIEW_NOTE : "";
  const noteOf = (cat) => (VIEW && cat.viewNote) || cat.note;
  function renderMenu() {
    $("#tabs").innerHTML = MENU.filter((c) => c.items.length)
      .map((c) => `<a class="tab" href="#${c.id}" data-tab="${c.id}">${esc(c.name)}</a>`).join("");

    $("#menu").innerHTML = MENU.filter((c) => c.items.length).map((cat) => !CAKES && !VIEW && cat.wholeCake ? `
      <section class="cat" id="${cat.id}" aria-labelledby="h-${cat.id}">
        <h2 class="cat__title" id="h-${cat.id}">${esc(cat.name)}</h2>
        <a class="cakelink" href="cakes.html">
          <span class="cakelink__imgs">${(cat.showcase ? cat.showcase.map((id) => cat.items.find((i) => i.id === id)).filter(Boolean) : []).concat(cat.items)
            .filter((i, n, all) => i.img && all.indexOf(i) === n).slice(0, 3).map((i) => `<img src="images/${esc(i.img)}" alt="" loading="lazy" decoding="async">`).join("")}</span>
          <span class="cakelink__text"><b>🎂 Pre-order whole cakes</b>
            <span>${cat.items.length} cakes · choose size, postcard message, candles, and self pick-up or delivery.</span></span>
          <span class="cakelink__go">Order whole cakes ›</span>
        </a>
      </section>` : `
      <section class="cat" id="${cat.id}" aria-labelledby="h-${cat.id}">
        <div class="cat__head">
          <h2 class="cat__title" id="h-${cat.id}">${esc(cat.name)}</h2>
          ${!CAKES && boxOn() && boxPool("cat:" + cat.id).length >= 2 ? `<button class="cat__shuffle" type="button" data-shuffle="${cat.id}" aria-label="Shuffle: let Fluffed pick from ${esc(cat.name)}">🎲 Shuffle</button>` : ""}
        </div>
        ${noteOf(cat) ? `<p class="cat__note">${esc(noteOf(cat))}</p>` : ""}
        <div class="grid">
          ${cat.items.map((item) => `
            <button class="item${item.soldOut ? " is-soldout" : ""}${item.dineIn ? " is-dinein" : ""}" type="button" data-item="${item.id}" ${item.soldOut ? 'aria-disabled="true"' : ""}
              aria-label="${esc(item.name)}${item.price ? `, RM ${short(item.price)}` : ""}${item.dineIn ? ", dine-in only" : ""}${item.soldOut ? `, ${soldText(item).toLowerCase()}` : ""}">
              <div>
                ${tagHtml(item)}
                <p class="item__name">${esc(item.name)}</p>
                ${item.desc ? `<p class="item__desc">${esc(item.desc)}</p>` : ""}
                ${item.allergens ? `<p class="allergen">Contains ${esc(item.allergens)}</p>` : ""}
                <p class="item__price" style="margin:0">${priceLabel(item)}</p>
                ${item.boxFee && !VIEW ? `<p class="boxfee">+ RM ${item.boxFee.toFixed(2)} takeaway box</p>` : ""}
              </div>
              ${mediaHtml(item)}
            </button>`).join("")}
        </div>
      </section>`).join("");

    $("#menu").addEventListener("click", (e) => {
      const sh = e.target.closest("[data-shuffle]");
      if (sh) { shuffle("cat:" + sh.dataset.shuffle); return; }
      const btn = e.target.closest("[data-item]");
      if (!btn) return;
      const item = ITEMS.get(btn.dataset.item);
      if (item.soldOut) { toast(item.soldOut === true ? "Sorry, this item is sold out today" : `Sorry, this item is ${soldText(item).toLowerCase()}`); return; }
      if (!CAKES && !VIEW && item.wholeCake) { location.href = `cakes.html?item=${encodeURIComponent(item.id)}`; return; }
      openItem(item);
    });

    setupScrollSpy();
  }

  /* ---------- news banner + New & Seasonal row ---------- */
  function renderNews() {
    const el = $("#news");
    if (!el) return;                               // menu.html has no banner
    const page = CAKES ? "cakes" : "menu";
    const list = (typeof NEWS === "undefined" ? [] : NEWS)
      .filter((n) => n && n.text && live(n) && [page, "both"].includes(n.page || "menu"));
    el.hidden = !list.length;
    el.innerHTML = list.map((n) => n.link && MENU.some((c) => c.id === n.link && c.items.length)
      ? `<p><a href="#${esc(n.link)}">${esc(n.text)} <span aria-hidden="true">›</span></a></p>`
      : `<p>${esc(n.text)}</p>`).join("");
  }

  function renderHighlights() {
    const el = $("#highlights");
    if (CAKES || (typeof SHOW_HIGHLIGHT_ROW !== "undefined" && !SHOW_HIGHLIGHT_ROW)) { el.hidden = true; return; }
    const rank = (item) => Math.min(...(item.tags || []).map((t) => HIGHLIGHT_TAGS.indexOf(t)).filter((i) => i >= 0));
    const picks = [...ITEMS.values()].filter((item) => (item.tags || []).some((t) => HIGHLIGHT_TAGS.includes(t)))
      .sort((a, b) => rank(a) - rank(b));            // seasonal first, then new; menu order inside each
    el.hidden = !picks.length;
    if (!picks.length) return;
    const title = (typeof HIGHLIGHT_TITLE === "string" && HIGHLIGHT_TITLE) ? esc(HIGHLIGHT_TITLE)
      : picks.some((i) => !i.tags.includes("New")) && picks.some((i) => i.tags.includes("New")) ? "New &amp; Seasonal"
      : picks[0].tags.includes("New") ? "What’s New" : "Seasonal Specials";
    el.innerHTML = `
      <h2 class="hl__title">${title}</h2>
      <div class="hl__row">
        ${picks.map((item) => `
          <button class="hl__card${item.soldOut ? " is-soldout" : ""}" type="button" data-hl="${item.id}"
            aria-label="${esc(item.name)}${item.price ? `, RM ${short(item.price)}` : ""}${item.dineIn ? ", dine-in only" : ""}${item.soldOut ? `, ${soldText(item).toLowerCase()}` : ""}">
            <span class="hl__media">${item.img ? `<img src="images/${esc(item.img)}" alt="" loading="lazy" decoding="async" width="150" height="150">` : `<img class="hl__logo" src="images/logo.png" alt="">`}</span>
            ${tagHtml(item)}
            <span class="hl__name">${esc(item.name)}</span>
            <span class="hl__price">${priceLabel(item)}</span>
          </button>`).join("")}
      </div>`;
    el.addEventListener("click", (e) => {
      const card = e.target.closest("[data-hl]");
      if (!card) return;
      const item = ITEMS.get(card.dataset.hl);
      if (item.soldOut) { toast(item.soldOut === true ? "Sorry, this item is sold out today" : `Sorry, this item is ${soldText(item).toLowerCase()}`); return; }
      openItem(item);
    });
  }

  function renderBadges() {
    if (VIEW) return;
    const qty = {};
    cart.forEach((l) => { qty[l.id] = (qty[l.id] || 0) + l.qty; });
    document.querySelectorAll("[data-item]").forEach((btn) => {
      const media = btn.querySelector(".item__media");
      let badge = media.querySelector(".item__qty");
      const n = qty[btn.dataset.item];
      if (n) {
        if (!badge) { badge = document.createElement("span"); badge.className = "item__qty"; media.appendChild(badge); }
        badge.textContent = n;
      } else if (badge) badge.remove();
    });
  }

  function renderFooter() {
    const maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Fluffed " + SHOP.address);
    $("#footer").innerHTML = `
      <h3>fluffed · ${esc(SHOP.branch.toLowerCase())}</h3>
      <p><a href="${maps}" target="_blank" rel="noopener">${esc(SHOP.address)}</a></p>
      <p>${esc(SHOP.hoursText)}</p>
      <p>${VIEW ? "Call" : "WhatsApp / call"}: <a href="tel:+${SHOP.whatsapp}">${esc(SHOP.phoneDisplay)}</a></p>
      <p>Email: <a href="mailto:${esc(SHOP.email)}">${esc(SHOP.email)}</a></p>`;
  }

  // highlight the tab of the category on screen
  function setupScrollSpy() {
    const tabs = $("#tabs");
    const setActive = (id) => {
      tabs.querySelectorAll(".tab").forEach((t) => {
        const on = t.dataset.tab === id;
        t.classList.toggle("is-active", on);
        if (on) tabs.scrollTo({ left: t.offsetLeft - 16, behavior: "smooth" });
      });
    };
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setActive(vis[0].target.id);
    }, { rootMargin: "-80px 0px -65% 0px" });
    document.querySelectorAll(".cat").forEach((s) => io.observe(s));
    setActive(MENU.find((c) => c.items.length).id);
  }

  /* ---------- bottom sheet ---------- */
  const sheet = $("#sheet");
  let lastFocus = null;

  function openSheet(html) {
    lastFocus = document.activeElement;
    $("#sheet-body").innerHTML = html;
    sheet.hidden = false;
    document.body.classList.add("locked");
    const panel = $(".sheet__panel", sheet);
    panel.scrollTop = 0;
    panel.focus({ preventScroll: true });
  }
  function closeSheet() {
    sheet.hidden = true;
    document.body.classList.remove("locked");
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  sheet.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeSheet(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) closeSheet(); });

  /* ---------- item sheet ---------- */
  // box: { done(sel, note), note } — opened from the blind box: the button keeps the options
  // for that pick and goes back to the box, instead of adding to the order
  // edit: { line, back() } — opened from the order: everything is filled in, and the button saves that line
  function openItem(item, preset, box, edit) {
    if (VIEW) { openView(item, box); return; }
    if (item.dineIn) {
      openSheet(`
        ${item.img ? `<img class="sheet__photo" src="images/${esc(item.img)}" alt="${esc(item.name)}">` : ""}
        <div class="sheet__head" ${item.img ? "" : 'style="padding-top:56px"'}>
          ${tagHtml(item)}
          <h2 class="sheet__title" id="sheet-title">${esc(item.name)}</h2>
          ${item.desc ? `<p class="sheet__desc">${esc(item.desc)}</p>` : ""}
          ${item.allergens ? `<p class="allergen" style="margin:0">Contains ${esc(item.allergens)}</p>` : ""}
        </div>
        <p class="dinein-note">🍽️ Dine-in only — enjoy it at our café. It can’t be ordered for takeaway here.${item.price ? `<br>RM ${short(item.price)}, excluding service tax.` : ""}</p>`);
      return;
    }
    const groupHtml = (g, gi) => `
      <fieldset class="group" data-g="${gi}">
        <legend class="sr-only">${esc(g.name)}</legend>
        <p class="group__title">${esc(g.name)} <span class="group__hint">${esc(g.hint || (g.type === "one" && !g.quiet ? "Pick 1" : g.pick ? `Pick ${g.pick}` : "Optional"))}</span></p>
        ${g.choices.map((c, ci) => `
          <label class="choice">
            <input type="${g.type === "one" ? "radio" : "checkbox"}" name="g${gi}" value="${ci}" ${g.type === "one" && ci === 0 ? "checked" : ""}>
            <span>${esc(c.name)}${c.desc ? `<small class="choice__desc">${esc(c.desc)}</small>` : ""}</span>
            ${c.price ? `<em>+RM ${short(c.price)}</em>` : ""}
          </label>`).join("")}
      </fieldset>`;
    // groups with  fold: "Add-ons"  sit together behind one tap-to-open button
    let groups = "";
    for (let gi = 0; gi < item.groups.length; gi++) {
      const fold = item.groups[gi].fold;
      if (!fold) { groups += groupHtml(item.groups[gi], gi); continue; }
      let inner = "";
      for (; gi < item.groups.length && item.groups[gi].fold === fold; gi++) inner += groupHtml(item.groups[gi], gi);
      gi--;
      groups += `
      <details class="fold">
        <summary><span><b class="fold__icon" aria-hidden="true">＋</b> ${esc(fold)} <small>(optional)</small></span><em class="fold__count" data-fold="${esc(fold)}"></em></summary>
        ${inner}
      </details>`;
    }

    openSheet(`
      ${item.img ? `<img class="sheet__photo" src="images/${esc(item.img)}" alt="${esc(item.name)}">` : ""}
      <div class="sheet__head" ${item.img ? "" : 'style="padding-top:56px"'}>
        ${tagHtml(item)}
        <h2 class="sheet__title" id="sheet-title">${esc(item.name)}</h2>
        ${item.desc ? `<p class="sheet__desc">${esc(item.desc)}</p>` : ""}
        ${item.allergens ? `<p class="allergen" style="margin:0">Contains ${esc(item.allergens)}</p>` : ""}
        ${item.boxFee ? `<p class="boxfee">+ RM ${item.boxFee.toFixed(2)} takeaway box fee, added at checkout</p>` : ""}
      </div>
      <form id="item-form" novalidate>
        ${box ? `<button class="box__back" type="button" data-backbox style="margin:0 0 8px">‹ Back to your picks</button>` : ""}
        ${edit ? `<button class="box__back" type="button" data-backorder style="margin:0 0 8px">‹ Back to your order</button>` : ""}
        ${groups}
        ${item.wholeCake ? `
        <fieldset class="group">
          <legend class="sr-only">Cake details</legend>
          <p class="group__title">Cake details</p>
          <label class="field field--inner"><span>Message <small class="muted">(complimentary Fluffed postcard, optional)</small></span>
            <textarea name="cakeMsg" maxlength="150" placeholder="e.g. Merry Christmas, Mum!"></textarea></label>
          <label class="field field--inner"><span>No. of candles <small class="muted">(optional)</small></span>
            <input name="cakeCandles" maxlength="30" placeholder="e.g. 3, or number candles 2 & 5"></label>
          <div class="yesno"><span>Plastic knife</span>
            <label><input type="radio" name="cakeKnife" value="No" checked> No</label>
            <label><input type="radio" name="cakeKnife" value="Yes"> Yes</label></div>
          <div class="yesno"><span>Birthday tag</span>
            <label><input type="radio" name="cakeTag" value="No" checked> No</label>
            <label><input type="radio" name="cakeTag" value="Yes"> Yes</label></div>
        </fieldset>
        ${pickupHtml(item)}` : ""}
        <label class="field">
          <span>${item.wholeCake ? "Other requests" : "Note for the kitchen"} <small style="font-weight:600;color:var(--ink-soft)">(optional)</small></span>
          <textarea name="note" maxlength="120" placeholder="${item.wholeCake ? "e.g. less sweet, gift wrap" : "e.g. less ice, no coriander"}">${esc((edit ? edit.line.note : box && box.note) || "")}</textarea>
        </label>
        <div class="addrow"${box ? ' style="grid-template-columns:1fr"' : ""}>
          ${box ? "" : `<div class="stepper" aria-label="Quantity">
            <button type="button" data-step="-1" aria-label="Less">−</button>
            <output id="qty">1</output>
            <button type="button" data-step="1" aria-label="More">+</button>
          </div>`}
          <button class="btn" type="submit" id="add-btn">Add · ${money(item.price)}</button>
        </div>
      </form>`);

    const form = $("#item-form");
    let qty = edit ? edit.line.qty : 1;
    const maxQty = Math.max(20, qty);
    // a group with  showIf: "Iced"  only shows (and only counts) while a choice named "Iced" is picked
    const shown = (g, raw) => !g.showIf || item.groups.some((h, hi) => raw[hi].some((c) => h.choices[c].name === g.showIf));
    const readRaw = () => item.groups.map((g, gi) =>
      [...form.querySelectorAll(`input[name="g${gi}"]:checked`)].map((i) => Number(i.value)));
    // a hidden group counts as its starting choice (e.g. Normal ice for a hot drink)
    const readSel = () => {
      const raw = readRaw();
      return raw.map((s, gi) => (shown(item.groups[gi], raw) ? s : item.groups[gi].type === "one" ? [0] : []));
    };
    const update = () => {
      const sel = readSel();
      const raw = readRaw();
      form.querySelectorAll("fieldset[data-g]").forEach((el) => { el.hidden = !shown(item.groups[el.dataset.g], raw); });
      form.querySelectorAll("[data-fold]").forEach((el) => {
        let n = 0, rm = 0;
        item.groups.forEach((g, gi) => { if (g.fold === el.dataset.fold) sel[gi].forEach((c) => { n++; rm += g.choices[c].price || 0; }); });
        el.textContent = n ? `${n} added · +RM ${short(round2(rm))}` : "";
      });
      if ($("#qty")) $("#qty").textContent = qty;
      $("#add-btn").textContent = box ? `Use these options · ${money(unitPrice(item, readSel()))}`
        : `${edit ? "Save " : `Add ${qty > 1 ? qty + " " : ""}`}· ${money(unitPrice(item, readSel()) * qty)}`;
    };
    // groups with  pick: N  — stop at N ticks
    const limitPicks = () => item.groups.forEach((g, gi) => {
      if (!g.pick) return;
      const boxes = [...form.querySelectorAll(`input[name="g${gi}"]`)];
      const full = boxes.filter((b) => b.checked).length >= g.pick;
      boxes.forEach((b) => { b.disabled = full && !b.checked; });
    });
    // sheet photo follows a picked choice that has its own picture (e.g. tea flavours)
    const photo = $(".sheet__photo");
    const syncPhoto = () => {
      if (!photo) return;
      const sel = readSel();
      const pic = item.groups.flatMap((g, gi) => sel[gi].map((c) => g.choices[c].img)).find(Boolean);
      const iced = item.imgIced && item.groups.some((g, gi) => sel[gi].some((c) => g.choices[c].name === "Iced"));
      photo.src = "images/" + (pic || (iced ? item.imgIced : item.img));
    };
    form.addEventListener("change", (e) => {
      syncPhoto();
      if (e.target.name === "pdate") fillSlots(form.ptime, form.pdate.value);
      if (e.target.name === "pmode") setMode(form);
      limitPicks(); update();
    });
    if (item.wholeCake) fillSlots(form.ptime, form.pdate.value);
    syncPhoto();
    if (preset) {
      item.groups.forEach((g, gi) => form.querySelectorAll(`input[name="g${gi}"]`).forEach((inp) => { inp.checked = preset[gi].includes(Number(inp.value)); }));
      limitPicks(); syncPhoto();
    }
    if (edit) {
      form.querySelectorAll(".fold").forEach((d) => { d.open = !!d.querySelector("input:checked"); });
      if (edit.line.cake) fillCake(form, item, edit.line.cake);
    }
    update();
    form.addEventListener("click", (e) => {
      if (box && e.target.closest("[data-backbox]")) { box.done(null); return; }
      if (edit && e.target.closest("[data-backorder]")) { edit.back(); return; }
      const b = e.target.closest("[data-step]");
      if (!b) return;
      qty = Math.min(maxQty, Math.max(1, qty + Number(b.dataset.step)));
      update();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const sel = readSel();
      const bad = item.groups.findIndex((g, gi) => g.pick && sel[gi].length !== g.pick);
      if (bad >= 0) { toast(`Please ${item.groups[bad].name.toLowerCase()}`); return; }
      let cake = null;
      if (item.wholeCake) {
        const r = pickupRange(item);
        const okDate = !!form.pdate.value && form.pdate.value >= r.min && (!r.max || form.pdate.value <= r.max);
        const okTime = !!form.ptime.value;
        $("#f-pdate").classList.toggle("is-invalid", !okDate);
        $("#f-ptime").classList.toggle("is-invalid", !okTime);
        const mode = form.pmode.value;
        const address = form.paddr.value.trim();
        const okAddr = mode !== "delivery" || address.length >= 10;
        $("#f-paddr").classList.toggle("is-invalid", !okAddr);
        const word = mode === "delivery" ? "delivery" : "collection";
        if (!okDate) { form.pdate.focus(); toast(`Please choose a ${word} date`); return; }
        if (!okTime) { form.ptime.focus(); toast(`Please choose a ${word} time`); return; }
        if (!okAddr) { form.paddr.focus(); toast("Please enter the delivery address"); return; }
        if (mode === "delivery") { customer = { ...customer, address }; save(); }
        cake = { msg: form.cakeMsg.value.trim(), candles: form.cakeCandles.value.trim(),
          knife: form.cakeKnife.value, tag: form.cakeTag.value, date: form.pdate.value, time: form.ptime.value,
          mode, ...(mode === "delivery" ? { address } : {}) };
      }
      if (box) { box.done(sel, form.note.value.trim()); return; }
      if (edit) {
        updateLine(edit.line, sel, form.note.value, qty, cake);
        edit.back();
        toast(`Updated ${item.name}`);
        return;
      }
      addToCart(item.id, sel, form.note.value, qty, cake);
      closeSheet();
      toast(`Added ${qty} × ${item.name}`);
    });
  }

  /* ---------- item sheet on the look-only menu: details, options and prices to read, nothing to tap ---------- */
  function openView(item, box) {
    const groupHtml = (g) => {
      const list = g.choices.filter((c) => c.name !== "As described");
      const full = g === OPTIONS.temp || list.some((c) => c.size || c.pint);   // sizes and hot / iced: show the whole price
      const hint = g.showIf ? `${g.showIf} only` : g.hint || (g.pick ? `Pick ${g.pick}` : "");
      return `
        <div class="vopt">
          <p class="group__title">${esc(g.name)}${hint ? ` <span class="group__hint">${esc(hint)}</span>` : ""}</p>
          ${!full && list.every((c) => !c.price && !c.desc) ? `<p class="vopt__line">${list.map((c) => esc(c.name)).join(" / ")}</p>`
            : `<ul>${list.map((c) => `<li><span>${esc(c.name)}${c.desc ? `<small class="choice__desc">${esc(c.desc)}</small>` : ""}</span>${full ? `<em>RM ${short(round2(item.price + (c.price || 0)))}</em>` : c.price ? `<em>+RM ${short(c.price)}</em>` : ""}</li>`).join("")}</ul>`}
        </div>`;
    };
    const folds = [...new Set(item.groups.map((g) => g.fold).filter(Boolean))];
    const main = item.groups.filter((g) => !g.fold);
    openSheet(`
      ${item.img ? `<img class="sheet__photo" src="images/${esc(item.img)}" alt="${esc(item.name)}">` : ""}
      <div class="sheet__head" ${item.img ? "" : 'style="padding-top:56px"'}>
        ${tagHtml(item)}
        <h2 class="sheet__title" id="sheet-title">${esc(item.name)}</h2>
        <p class="item__price" style="margin:0 0 ${viewNote ? 0 : 6}px">${priceLabel(item)}</p>
        ${viewNote ? `<p class="viewnote">${esc(viewNote)}</p>` : ""}
        ${item.desc ? `<p class="sheet__desc">${esc(item.desc)}</p>` : ""}
        ${item.allergens ? `<p class="allergen" style="margin:0">Contains ${esc(item.allergens)}</p>` : ""}
        ${item.boxFee ? `<p class="boxfee">Takeaway: + RM ${item.boxFee.toFixed(2)} box</p>` : ""}
      </div>
      ${main.length ? `<div class="group">${main.map(groupHtml).join("")}</div>` : ""}
      ${folds.map((f) => `
      <details class="fold">
        <summary><span><b class="fold__icon" aria-hidden="true">＋</b> ${esc(f)} <small>(optional)</small></span></summary>
        <div class="group">${item.groups.filter((g) => g.fold === f).map(groupHtml).join("")}</div>
      </details>`).join("")}
      <p class="dinein-note vorder">Kindly order at the counter 🧡</p>
      ${box ? `<button class="box__back" type="button" data-backbox>‹ Back to your picks</button>` : ""}`);
    $("#sheet-body").onclick = box ? (e) => { if (e.target.closest("[data-backbox]")) box.done(null); } : null;
  }

  /* ---------- cart bar + cart sheet ---------- */
  function renderCartBar(bump) {
    if (VIEW) return;
    const t = totals();
    const bar = $("#cartbar");
    bar.hidden = t.count === 0;
    $("#cartbar-count").textContent = t.count;
    $("#cartbar-total").textContent = money(t.total);
    if (bump) { bar.classList.remove("bump"); void bar.offsetWidth; bar.classList.add("bump"); }
  }
  if (!VIEW) $("#cartbar").addEventListener("click", openCart);

  function openCart() {
    if (!cart.length) {
      openSheet(`<div class="empty"><img src="images/logo.png" alt=""><p id="sheet-title">Your order is empty. Tap any item to add it.</p></div>`);
      return;
    }
    const t = totals();
    const open = CAKES || isOpen();
    openSheet(`
      <div class="cart__head"><h2 id="sheet-title">Your order</h2><button class="cart__clear" type="button" data-clear>Remove all</button></div>
      <div class="lines">
        ${cart.map((l, i) => {
          const item = ITEMS.get(l.id);
          const opts = optionText(item, l.sel);
          return `
          <div class="line">
            <div>
              <div class="line__name">${esc(item.name)}</div>
              ${opts.length ? `<div class="line__opts">${esc(opts.join(", "))}</div>` : ""}
              ${l.note ? `<div class="line__opts">Note: ${esc(l.note)}</div>` : ""}
              ${l.cake ? `<div class="line__opts">${esc(cakeText(l.cake).join(" · "))}</div>
              <div class="line__pickup${pickupOk(l) ? "" : " is-bad"}">${isDelivery(l.cake) ? "🚗 Delivery" : "🗓️ Pick-up"} ${esc(pickupText(l.cake))}${pickupOk(l) ? "" : " — date no longer available, please tap Edit to choose a new one"}</div>
              ${isDelivery(l.cake) ? `<div class="line__opts">To: ${esc(l.cake.address)}</div>` : ""}` : ""}
            </div>
            <div class="line__price">${money(unitPrice(item, l.sel) * l.qty)}</div>
            <div class="line__bottom">
              <div class="stepper stepper--sm">
                <button type="button" data-line="${i}" data-delta="-1" aria-label="One less ${esc(item.name)}">−</button>
                <output>${l.qty}</output>
                <button type="button" data-line="${i}" data-delta="1" aria-label="One more ${esc(item.name)}">+</button>
              </div>
              <div class="line__acts">
                <button class="line__edit" type="button" data-edit="${i}" aria-label="Edit ${esc(item.name)}">Edit</button>
                <button class="line__remove" type="button" data-remove="${i}" aria-label="Remove ${esc(item.name)}">Remove</button>
              </div>
            </div>
          </div>`;
        }).join("")}
      </div>
      <div class="sums">
        <div class="sum"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
        ${t.discount ? `<div class="sum sum--promo"><span>Pint bundle (${t.rate * 100}% off pints)</span><span>−${money(t.discount)}</span></div>` : ""}
        ${t.boxFee ? `<div class="sum"><span>${esc(SHOP.boxFeeLabel)} (${t.boxQty} × RM ${(t.boxFee / t.boxQty).toFixed(2)})</span><span>${money(t.boxFee)}</span></div>` : ""}
        <div class="sum sum--total"><span>Total</span><span>${money(t.total)}</span></div>
        ${cart.some((l) => isDelivery(l.cake)) ? `<p class="sum__note">${esc(DELIVERY_NOTE)}</p>` : ""}
      </div>
      <form id="send-form" novalidate>
        <label class="field" id="f-name">
          <span>Your name</span>
          <input name="name" autocomplete="name" maxlength="40" value="${esc(customer.name)}" placeholder="e.g. Aisyah" required>
          <span class="field__err">Please enter your name.</span>
        </label>
        <label class="field" id="f-phone">
          <span>Phone number</span>
          <input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" value="${esc(customer.phone)}" placeholder="e.g. 012-345 6789" required>
          <span class="field__err">Please enter a valid phone number.</span>
        </label>
        ${open ? "" : `<p class="closed-note">We’re closed right now. Orders open daily ${to12(SHOP.hours.open)} – ${to12(SHOP.hours.lastOrder)} (last call).</p>`}
        <div class="sendrow">
          <button class="btn btn--wa" type="submit" ${open ? "" : "disabled"}>${WA_ICON} Send order via WhatsApp</button>
          <button class="btn btn--ghost" type="button" data-close>Add more ${CAKES ? "cakes" : "items"}</button>
        </div>
      </form>`);

    const body = $("#sheet-body");
    body.onclick = (e) => {
      if (e.target.closest("[data-clear]")) {
        if (!confirm("Remove all items from your order?")) return;
        cart = []; save(); renderCartBar(); renderBadges(); closeSheet();
        toast("Order cleared");
        return;
      }
      const ed = e.target.closest("[data-edit]");
      if (ed) {
        const line = cart[Number(ed.dataset.edit)];
        const top = $(".sheet__panel").scrollTop;
        openItem(ITEMS.get(line.id), line.sel, null, { line, back: () => { openCart(); $(".sheet__panel").scrollTop = top; } });
        return;
      }
      const step = e.target.closest("[data-delta]");
      const rm = e.target.closest("[data-remove]");
      if (!step && !rm) return;
      const i = Number((step || rm).dataset.line ?? rm.dataset.remove);
      if (rm) cart.splice(i, 1);
      else { cart[i].qty += Number(step.dataset.delta); if (cart[i].qty < 1) cart.splice(i, 1); }
      save(); renderCartBar(); renderBadges();
      const y = $(".sheet__panel").scrollTop;
      if (cart.length) { openCart(); $(".sheet__panel").scrollTop = y; } else closeSheet();
    };

    const form = $("#send-form");
    form.addEventListener("input", () => {
      customer = { ...customer, name: form.name.value, phone: form.phone.value };
      save();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const digits = phone.replace(/\D/g, "");
      const okName = name.length >= 2;
      const okPhone = digits.length >= 9 && digits.length <= 13;
      $("#f-name").classList.toggle("is-invalid", !okName);
      $("#f-phone").classList.toggle("is-invalid", !okPhone);
      if (!okName) { form.name.focus(); return; }
      if (!okPhone) { form.phone.focus(); return; }
      const late = cart.find((l) => l.cake && !pickupOk(l));
      if (late) { toast(`Please edit ${ITEMS.get(late.id).name} and choose a new date`); return; }
      if (!CAKES && !isOpen()) { toast("Sorry, we’re closed right now"); return; }
      sendWhatsApp(name, phone);
    });
  }

  /* ---------- whole cake details + self pick-up (one date & time per cake) ---------- */
  const cakeText = (c) => [
    `Message: ${c.msg || "-"}`, `Candles: ${c.candles || "-"}`, `Plastic knife: ${c.knife}`, `Birthday tag: ${c.tag}`];
  const isDelivery = (c) => !!c && c.mode === "delivery";
  const DELIVERY_NOTE = "Delivery fee is not included. It is charged separately at the Grab / Lalamove rate.";
  // pick-up / delivery toggle: show the address box and relabel date & time
  function setMode(form) {
    const del = form.pmode.value === "delivery";
    $("#f-paddr").hidden = !del;
    $("#p-feenote").hidden = !del;
    $("#f-pdate > span").textContent = del ? "Delivery date" : "Collection date";
    $("#f-ptime > span").textContent = del ? "Delivery time" : "Collection time";
  }
  const pickupText = (c) => (c.date ? niceDate(c.date) : "-") + (c.time ? `, ${to12(c.time)}` : "");
  function cakeSize(item, sel) {
    const gi = item.groups.findIndex((g) => g.choices.some((c) => c.size));
    return gi >= 0 ? item.groups[gi].choices[sel[gi][0]].name : (item.size || "-");
  }
  // earliest / latest collection date for one cake
  function pickupRange(item) {
    const lead = item.preorderDays || 0;
    return { min: addDays(TODAY, lead), max: item.until || "", lead };
  }
  // still a valid date and time? (a saved order may be days old)
  function pickupOk(l) {
    if (!l.cake || !l.cake.date || !l.cake.time) return false;
    if (isDelivery(l.cake) && !l.cake.address) return false;
    const r = pickupRange(ITEMS.get(l.id));
    if (l.cake.date < r.min || (r.max && l.cake.date > r.max)) return false;
    return l.cake.date > TODAY || toMin(l.cake.time) >= klMinutesNow() + 60;
  }
  // 30-min slots in opening hours; for today, only slots at least 1 hour from now
  function fillSlots(select, date) {
    const keep = select.value;
    const slots = [];
    for (let m = toMin(SHOP.hours.open); m <= toMin(SHOP.hours.lastOrder) - 15; m += 30) {
      if (date === TODAY && m < klMinutesNow() + 60) continue;
      slots.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
    }
    select.innerHTML = `<option value="">${slots.length ? "Choose a time" : "No time left today — choose another date"}</option>` +
      slots.map((t) => `<option value="${t}" ${keep === t ? "selected" : ""}>${to12(t)}</option>`).join("");
  }
  // Edit: put a saved cake's details back in the form. A date or time that has passed is left empty.
  function fillCake(form, item, c) {
    form.cakeMsg.value = c.msg || "";
    form.cakeCandles.value = c.candles || "";
    form.cakeKnife.value = c.knife || "No";
    form.cakeTag.value = c.tag || "No";
    form.pmode.value = isDelivery(c) ? "delivery" : "pickup";
    if (c.address) form.paddr.value = c.address;
    setMode(form);
    const r = pickupRange(item);
    if (c.date && c.date >= r.min && (!r.max || c.date <= r.max)) form.pdate.value = c.date;
    fillSlots(form.ptime, form.pdate.value);
    if ([...form.ptime.options].some((o) => o.value === c.time)) form.ptime.value = c.time;
  }
  function pickupHtml(item) {
    const r = pickupRange(item);
    return `
      <div class="pickup">
        <p class="pickup__title">Pick-up or delivery</p>
        <div class="seg" role="radiogroup" aria-label="Pick-up or delivery">
          <label><input type="radio" name="pmode" value="pickup" checked><span>🏠 Self pick-up</span></label>
          <label><input type="radio" name="pmode" value="delivery"><span>🚗 Delivery</span></label>
        </div>
        <p class="pickup__hint" id="p-feenote" hidden>${esc(DELIVERY_NOTE)}</p>
        ${r.lead ? `<p class="pickup__hint">Needs at least ${r.lead} days’ pre-order. Earliest date: ${esc(niceDate(r.min))}.</p>` : ""}
        <label class="field field--inner" id="f-paddr" hidden><span>Delivery address</span>
          <textarea name="paddr" maxlength="200" autocomplete="street-address" placeholder="Unit no., building / street, area, postcode">${esc(customer.address || "")}</textarea>
          <span class="field__err">Please enter the full delivery address.</span></label>
        <label class="field field--inner" id="f-pdate"><span>Collection date</span>
          <input name="pdate" type="date" min="${r.min}" ${r.max ? `max="${r.max}"` : ""} required>
          <span class="field__err">Please choose a date from ${esc(niceDate(r.min))}${r.max ? ` to ${esc(niceDate(r.max))}` : ""}.</span></label>
        <label class="field field--inner" id="f-ptime"><span>Collection time</span>
          <select name="ptime" required></select>
          <span class="field__err">Please choose a time.</span></label>
      </div>`;
  }
  const niceDate = (ymd) => new Date(ymd + "T00:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric" });

  /* ---------- WhatsApp message ---------- */
  function buildMessage(name, phone) {
    const t = totals();
    const lines = [
      CAKES ? `*WHOLE CAKE PRE-ORDER — Fluffed ${SHOP.branch}*` : `*NEW ORDER — Fluffed ${SHOP.branch}*`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      "",
    ];
    cart.forEach((l, i) => {
      const item = ITEMS.get(l.id);
      lines.push(`${i + 1}. ${l.qty}x ${item.name} — ${money(unitPrice(item, l.sel) * l.qty)}`);
      const opts = optionText(item, l.sel);
      if (opts.length) lines.push(`    • ${opts.join(", ")}`);
      if (l.note && !item.wholeCake) lines.push(`    • Note: ${l.note}`);
    });
    const cakeLines = cart.filter((l) => ITEMS.get(l.id).wholeCake);
    lines.push("", `Subtotal: ${money(t.subtotal)}`);
    if (t.discount) lines.push(`Pint bundle ${t.rate * 100}% off: −${money(t.discount)}`);
    if (t.boxFee) lines.push(`${SHOP.boxFeeLabel} (${t.boxQty} × RM ${(t.boxFee / t.boxQty).toFixed(2)}): ${money(t.boxFee)}`);
    lines.push(`*Total: ${money(t.total)}*`);
    if (cart.some((l) => isDelivery(l.cake))) lines.push("(Delivery fee not included, charged separately at the Grab / Lalamove rate)");
    if (cakeLines.length) {
      cakeLines.forEach((l) => {
        const item = ITEMS.get(l.id);
        const c = l.cake || { msg: "", candles: "", knife: "No", tag: "No" };
        lines.push("", "*WHOLE CAKE ORDER*",
          `Cake: ${item.name}${l.qty > 1 ? ` (x${l.qty})` : ""}`,
          `Size: ${cakeSize(item, l.sel)}`,
          `Customer name: ${name}`,
          `Customer contact no: ${phone}`,
          `Message (complimentary Fluffed postcard): ${c.msg || "-"}`,
          "",
          `No. of candles: ${c.candles || "-"}`,
          `Plastic knife: ${c.knife.toLowerCase()}`,
          `Birthday tag: ${c.tag.toLowerCase()}`,
          ...(l.note ? [`Other requests: ${l.note}`] : []),
          "",
          ...(isDelivery(c) ? [
            "*DELIVERY:*",
            `Delivery date: ${c.date ? niceDate(c.date) : "-"}`,
            `Delivery time: ${c.time ? to12(c.time) : "-"}`,
            `Delivery address: ${c.address}`,
            "Delivery fee: charged separately (Grab / Lalamove rate)",
          ] : [
            "*SELF PICK UP:*",
            `Collection date: ${c.date ? niceDate(c.date) : "-"}`,
            `Collection time: ${c.time ? to12(c.time) : "-"}`,
            `Collection venue: ${SHOP.branch}`,
          ]));
      });
    }
    return lines.join("\n");
  }

  function sendWhatsApp(name, phone) {
    const url = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(buildMessage(name, phone))}`;
    // no "noopener" here: with it window.open always returns null, even when the tab did open
    const win = window.open(url, "_blank");
    if (win) win.opener = null; else location.href = url;
    openSheet(`
      <div class="done">
        <img src="images/logo.png" alt="" style="width:150px;margin:0 auto;mix-blend-mode:multiply">
        <h2 id="sheet-title">Almost done!</h2>
        <p>WhatsApp should open with your order typed in.<br><b>Press send in WhatsApp</b> so our cashier gets it.</p>
        <div class="sendrow" style="margin:0">
          <a class="btn btn--wa" href="${esc(url)}" target="_blank" rel="noopener">${WA_ICON} WhatsApp didn’t open? Tap here</a>
          <button class="btn btn--ghost" type="button" id="new-order">Start a new order</button>
        </div>
      </div>`);
    $("#new-order").onclick = () => { cart = []; save(); renderCartBar(); renderBadges(); closeSheet(); };
  }

  const WA_ICON = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.24 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.17.24-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28Z"/></svg>`;

  /* ---------- blind box: "Can't decide? Let Fluffed pick!" ---------- */
  const MOODS = [
    { id: "sweet", icon: "🧇", label: "Something sweet" },
    { id: "savory", icon: "🍗", label: "Something savory" },
    { id: "drink", icon: "🥤", label: "A drink" },
    { id: "surprise", icon: "🎲", label: "Surprise me", sub: "1 food + 1 drink" },
  ];
  const SKIP_TAGS = ["Christmas", "Seasonal"];
  const boxOn = () => typeof BLIND_BOX !== "undefined" && !!BLIND_BOX;
  // mood = sweet / savory / drink / food, or "cat:<section id>" for one menu section
  function boxPool(mood) {
    const cats = mood.startsWith("cat:") ? [mood.slice(4)]
      : mood === "food" ? BLIND_BOX.food || [...BLIND_BOX.sweet, ...BLIND_BOX.savory] : BLIND_BOX[mood] || [];
    return MENU.filter((c) => cats.includes(c.id)).flatMap((c) => c.items)
      .filter((i) => (i.img || i.shuffleBy) && !i.soldOut && !i.dineIn && !i.wholeCake && !(i.tags || []).some((t) => SKIP_TAGS.includes(t)))
      .flatMap(boxEntries);
  }
  // one entry per item; an item with  shuffleBy: "Flavour"  gives one entry per flavour, already chosen
  function boxEntries(item) {
    const base = { item, sel: defaultSel(item), name: item.name, img: item.img || "", key: item.id };
    const gi = item.shuffleBy ? item.groups.findIndex((g) => g.name === item.shuffleBy) : -1;
    if (gi < 0) return [base];
    return item.groups[gi].choices.map((c, ci) => ({ ...base, key: `${item.id}#${ci}`,
      sel: base.sel.map((s, g) => (g === gi ? [ci] : s)), name: `${item.name} · ${c.short || c.name}`, img: c.img || base.img, desc: c.desc }));
  }
  const lastPick = {};
  function pickFrom(pool, key) {
    const choices = pool.length > 1 ? pool.filter((e) => e.key !== lastPick[key]) : pool;
    const entry = choices[Math.floor(Math.random() * choices.length)];
    lastPick[key] = entry.key;
    return entry;
  }
  // default options: first choice of each "pick 1" group, nothing ticked elsewhere
  const defaultSel = (item) => item.groups.map((g) => (g.type === "one" ? [0] : []));
  // an item with a "pick 1" or "pick N" choice: the customer must choose its options before adding
  // (groups marked  quiet: true , like sweetness or ice level, already start on a sensible choice)
  const needsOptions = (item) => item.groups.some((g) => (g.type === "one" && !g.quiet) || g.pick);

  function openBlindBox() {
    openSheet(`
      <div class="box">
        <p class="box__eyebrow">Fluffed blind box</p>
        <h2 class="box__title" id="sheet-title">🎁 What are you in the mood for?</h2>
        <div class="box__moods">
          ${MOODS.map((m) => `<button class="box__mood" type="button" data-mood="${m.id}"><span>${m.icon}</span>${esc(m.label)}${m.sub ? `<small>${esc(m.sub)}</small>` : ""}</button>`).join("")}
        </div>
      </div>`);
    $("#sheet-body").onclick = (e) => { const b = e.target.closest("[data-mood]"); if (b) shuffle(b.dataset.mood); };
  }

  // kept: picks to keep as they are (by slot), so only the other one is shuffled again
  function shuffle(mood, kept = []) {
    const slots = mood === "surprise" ? [["food", boxPool("food")], ["drink", boxPool("drink")]] : [[mood, boxPool(mood)]];
    if (slots.some(([, pool]) => !pool.length)) { toast("Nothing to pick right now"); return; }
    const picks = slots.map(([key, pool], n) => kept[n] || { ...pickFrom(pool, key), done: false, note: "" });
    const section = mood.startsWith("cat:") ? MENU.find((c) => c.id === mood.slice(4)) : null;
    openSheet(`
      <div class="box">
        <p class="box__eyebrow">Fluffed blind box${section ? ` · ${esc(section.name)}` : ""}</p>
        <h2 class="box__title" id="sheet-title">Shuffling…</h2>
        <div class="box__cards box__cards--${picks.length}">
          ${picks.map((_, n) => `<div class="box__card ${kept[n] ? "is-kept" : "is-spinning"}" data-slot="${n}"><img alt=""><span class="box__label"></span></div>`).join("")}
        </div>
        <div id="box-result" aria-live="polite"></div>
      </div>`);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = [...document.querySelectorAll(".box__card")];
    // a pick with a photo shows the photo; one without (e.g. Teabag Tea) shows its name
    const paint = (card, e) => {
      card.classList.toggle("is-text", !e.img);
      if (e.img) { card.firstChild.src = "images/" + e.img; return; }
      const [main, ...rest] = e.name.split(" · ");
      card.lastChild.innerHTML = rest.length ? `<small>${esc(main)}</small>${esc(rest.join(" · "))}` : esc(main);
    };
    cards.forEach((card, n) => paint(card, kept[n] || slots[n][1][0]));
    let ticks = 0;
    const total = reduce || picks.every((_, n) => kept[n]) ? 0 : 14;
    const step = () => {
      if (ticks < total) {
        cards.forEach((card, n) => {
          if (kept[n]) return;
          const pool = slots[n][1], e = pool[Math.floor(Math.random() * pool.length)];
          paint(card, e);
        });
        ticks++;
        setTimeout(step, 60 + ticks * ticks * 1.6);    // slows down like a wheel
        return;
      }
      cards.forEach((card, n) => {
        paint(card, picks[n]);
        if (kept[n]) return;
        card.classList.remove("is-spinning"); card.classList.add("is-open");
      });
      reveal(mood, picks);
    };
    step();
  }

  function reveal(mood, picks) {
    const sum = round2(picks.reduce((a, p) => a + unitPrice(p.item, p.sel), 0));
    const waiting = (p) => !VIEW && needsOptions(p.item) && !p.done;
    $(".box__title").textContent = picks.length > 1 ? "🎉 Your Fluffed combo!" : "🎉 Fluffed picked…";
    $("#box-result").innerHTML = `
      ${picks.map((p, n) => `
        <div class="box__pick" data-pick="${n}">
          <div>
            <p class="box__name">${esc(p.name)}</p>
            ${p.desc || (p.item.desc && !p.item.shuffleBy) ? `<p class="box__desc">${esc(p.desc || p.item.desc)}</p>` : ""}
            ${p.done ? `<p class="box__opts">✓ ${esc([...optionText(p.item, p.sel), p.note && `Note: ${p.note}`].filter(Boolean).join(" · ") || "Options chosen")}</p>` : ""}
            <p class="box__price">${p.done ? `RM ${short(unitPrice(p.item, p.sel))}` : priceLabel(p.item)}</p>
            ${waiting(p) ? `<p class="box__need">Choose options to add this</p>` : ""}
          </div>
          <div class="box__btns">
            <button class="box__more${waiting(p) ? " box__more--need" : ""}" type="button" data-see="${n}">${waiting(p) ? "Choose options ›" : p.done ? "Edit ›" : VIEW ? "Details ›" : "Options ›"}</button>
            ${picks.length > 1 ? `<button class="box__more" type="button" data-reroll="${n}">🔀 Change</button>` : ""}
          </div>
        </div>`).join("")}
      <div class="box__actions">
        ${VIEW ? `<p class="dinein-note vorder" style="margin:0">Like it? Kindly order at the counter 🧡</p>` : `<button class="btn" type="button" data-addall>Add ${picks.length > 1 ? "both" : "to order"} · ${money(sum)}</button>`}
        <button class="btn btn--ghost" type="button" data-again>🔀 Shuffle ${picks.length > 1 ? "both" : "again"}</button>
        ${mood.startsWith("cat:") ? "" : `<button class="box__back" type="button" data-moods>Change mood</button>`}
      </div>`;
    $("#sheet-body").onclick = (e) => {
      const see = e.target.closest("[data-see]");
      if (see) {
        const n = Number(see.dataset.see), p = picks[n];
        openItem(p.item, p.sel, { note: p.note, done: (sel, note) => {
          if (sel) picks[n] = { ...p, sel, note, done: true };
          shuffle(mood, picks);       // back to the box, nothing reshuffled
        } });
        return;
      }
      if (e.target.closest("[data-again]")) { shuffle(mood); return; }
      const reroll = e.target.closest("[data-reroll]");
      if (reroll) { const n = Number(reroll.dataset.reroll); shuffle(mood, picks.map((p, i) => (i === n ? null : p))); return; }
      if (e.target.closest("[data-moods]")) { openBlindBox(); return; }
      if (e.target.closest("[data-addall]")) {
        const n = picks.findIndex(waiting);
        if (n >= 0) {
          const row = document.querySelector(`[data-pick="${n}"]`);
          row.classList.remove("is-need"); void row.offsetWidth; row.classList.add("is-need");
          row.scrollIntoView({ block: "center", behavior: "smooth" });
          toast(`Choose options for ${picks[n].name} first`);
          return;
        }
        picks.forEach((p) => addToCart(p.item.id, p.sel, p.note || "", 1, null));
        closeSheet();
        toast(`Added ${picks.map((p) => p.name).join(" + ")}`);
      }
    };
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  /* ---------- start ---------- */
  renderStatus();
  setInterval(renderStatus, 60 * 1000);
  renderNews();
  renderMenu();
  if (viewNote) { $("#viewnote").textContent = viewNote; $("#viewnote").hidden = false; }
  renderHighlights();
  renderFooter();
  renderCartBar();
  renderBadges();
  const pickBtn = $("#pickme");
  if (pickBtn && !CAKES && boxOn()) {
    pickBtn.hidden = false;
    pickBtn.addEventListener("click", openBlindBox);
  }
  const want = new URLSearchParams(location.search).get("item");
  if (CAKES && want && ITEMS.has(want)) openItem(ITEMS.get(want));
})();
