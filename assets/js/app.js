/* app.js — メニューのスライド・注文の窓・トッピングの茶こし・レシートの印字。中身は content.js。 */
(() => {
  "use strict";
  const C = window.CAFE;
  if (!C) return;

  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const yen = (n) => "¥" + n.toLocaleString("ja-JP");
  const pad = (n) => String(n).padStart(2, "0");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce.matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const narrow = window.matchMedia("(max-width: 640px)");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const anim = (node, frames, opts) => node.animate(frames, { fill: "forwards", ...opts });

  /* ---------- 文言の差し込み ---------- */
  const pick = (path) => path.split(".").reduce((o, k) => (o ? o[k] : undefined), C);
  document.querySelectorAll("[data-t]").forEach((n) => { const v = pick(n.dataset.t); if (typeof v === "string") n.textContent = v; });
  document.title = `${C.shop.name} — Drink Menu（制作の見本）`;
  $(".logo").setAttribute("aria-label", `${C.shop.name} トップ`);

  /* ---------- メニューの組み立て ---------- */
  const drinks = C.drinks;
  const N = drinks.length;
  const wordsBox = $("#words");
  const glassBox = $("#glasses");
  const tabsBox = $("#tabs");
  const stage = $("#stage");
  const words = [];
  const glasses = [];
  const tabs = [];

  drinks.forEach((d, i) => {
    const w = el("span", "word", d.word);
    wordsBox.append(w); words.push(w);

    const g = el("figure", "glass");
    g.setAttribute("role", "group");
    g.setAttribute("aria-roledescription", "slide");
    g.setAttribute("aria-label", `${i + 1} / ${N}：${d.ja}`);
    const tilt = el("div", "glass__tilt");
    const img = el("img");
    img.src = d.image; img.alt = `${d.ja}（${d.temp === "HOT" ? "ホット" : "アイス"}）のグラス`;
    img.width = 640; img.height = 1680; img.decoding = "async";
    if (i !== 0) img.loading = "lazy"; else img.fetchPriority = "high";
    img.draggable = false;
    tilt.append(img, el("span", "glass__floor"));
    g.append(tilt);
    glassBox.append(g); glasses.push(g);

    const li = el("li");
    const b = el("button", "tab");
    b.type = "button";
    b.append(el("span", `tab__dot tab__dot--${d.tint}`), el("span", "", d.tab || d.name));
    b.addEventListener("click", () => go(i));
    li.append(b); tabsBox.append(li); tabs.push(b);
  });
  $("#countAll").textContent = pad(N);

  // メニュー一覧（引き出し）
  const menuList = $("#menuList");
  drinks.forEach((d, i) => {
    const li = el("li");
    const b = el("button", "drawer__item");
    b.type = "button";
    const img = el("img"); img.src = d.image; img.alt = ""; img.width = 640; img.height = 1680; img.loading = "lazy";
    const nm = el("span", "drawer__item-name");
    nm.append(el("span", "drawer__item-en", d.name), el("span", "drawer__item-ja", `${d.ja}・${d.temp}`));
    b.append(img, nm, el("span", "drawer__item-price", yen(d.price)));
    b.addEventListener("click", async () => { await closeDrawer($("#menuDrawer")); go(i); });
    li.append(b); menuList.append(li);
  });

  /* ---------- 巨大な語を舞台の幅に合わせる ---------- */
  function fitWords() {
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    const roomW = sw * (narrow.matches ? 0.98 : 0.93);
    words.forEach((w) => {
      w.style.setProperty("--word-size", "100px");
      const natural = w.scrollWidth || 1;
      let size = (roomW / natural) * 100;
      size = Math.min(size, sh * 0.5);
      w.style.setProperty("--word-size", size.toFixed(1) + "px");
    });
  }

  /* ---------- スライド ---------- */
  let cur = 0;
  let busy = false;
  const infoText = $("#infoText");

  function setInfo(i) {
    const d = drinks[i];
    $("#drinkName").textContent = d.name;
    $("#drinkTemp").textContent = d.temp;
    $("#drinkDesc").textContent = `${d.ja}・${d.desc}`;
    $("#drinkPrice").textContent = yen(d.price);
    $("#countNow").textContent = pad(i + 1);
    tabs.forEach((t, k) => t.setAttribute("aria-current", k === i ? "true" : "false"));
    glasses.forEach((g, k) => g.setAttribute("aria-hidden", k === i ? "false" : "true"));
  }

  function place(i) {
    words.forEach((w, k) => { w.getAnimations().forEach((a) => a.cancel()); w.classList.toggle("is-active", k === i); });
    glasses.forEach((g, k) => { g.getAnimations().forEach((a) => a.cancel()); g.classList.toggle("is-active", k === i); g.style.transform = ""; });
    setInfo(i);
  }

  async function go(next, dirHint) {
    next = (next + N) % N;
    if (next === cur || busy) return;
    busy = true;
    const prev = cur;
    let dir = dirHint || (next > prev ? 1 : -1);
    if (!dirHint && prev === N - 1 && next === 0) dir = 1;
    if (!dirHint && prev === 0 && next === N - 1) dir = -1;
    cur = next;

    if (still()) {
      anim(infoText, [{ opacity: 1 }, { opacity: 0 }], { duration: 90 }).finished.then(() => {
        place(next);
        anim(infoText, [{ opacity: 0 }, { opacity: 1 }], { duration: 140 });
      });
      busy = false;
      return;
    }

    const W = stage.clientWidth;
    const travel = Math.max(W * 0.56, 220);
    const gOut = glasses[prev], gIn = glasses[next];
    const wOut = words[prev], wIn = words[next];
    const dur = 860;
    const ease = "cubic-bezier(0.65, 0, 0.2, 1)";

    gIn.classList.add("is-active");
    wIn.classList.add("is-active");
    const fromX = gOut.dataset.dragX ? parseFloat(gOut.dataset.dragX) : 0;
    delete gOut.dataset.dragX;

    const a1 = gOut.animate([
      { transform: `translateX(${fromX}px) rotateY(0deg) scale(1)`, opacity: 1 },
      { transform: `translateX(${-dir * travel * 0.7}px) rotateY(${dir * 16}deg) scale(.94)`, opacity: 1, offset: 0.62 },
      { transform: `translateX(${-dir * travel}px) rotateY(${dir * 24}deg) scale(.9)`, opacity: 0 }
    ], { duration: dur, easing: ease, fill: "forwards" });
    const a2 = gIn.animate([
      { transform: `translateX(${dir * travel}px) rotateY(${-dir * 24}deg) scale(.9)`, opacity: 0 },
      { transform: `translateX(${dir * travel * 0.55}px) rotateY(${-dir * 14}deg) scale(.95)`, opacity: 1, offset: 0.3 },
      { transform: "translateX(0) rotateY(0deg) scale(1)", opacity: 1 }
    ], { duration: dur, easing: ease, fill: "forwards" });
    const a3 = wOut.animate([
      { transform: "translateX(0)", filter: "blur(0px)", opacity: 1 },
      { transform: `translateX(${-dir * 16}%)`, filter: "blur(18px)", opacity: 0 }
    ], { duration: 520, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: "forwards" });
    const a4 = wIn.animate([
      { transform: `translateX(${dir * 16}%)`, filter: "blur(18px)", opacity: 0 },
      { transform: "translateX(0)", filter: "blur(0px)", opacity: 1 }
    ], { duration: 640, delay: 240, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "both" });

    anim(infoText, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(6px)" }], { duration: 180, easing: "ease-out" })
      .finished.then(() => {
        setInfo(next);
        anim(infoText, [{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 320, delay: 180, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      });

    await Promise.all([a1.finished, a2.finished, a3.finished, a4.finished]);
    place(next);
    busy = false;
  }

  $("#prev").addEventListener("click", () => go(cur - 1, -1));
  $("#next").addEventListener("click", () => go(cur + 1, 1));
  stage.tabIndex = 0;
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1, 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1, -1); }
  });

  /* スワイプ（指・マウスのドラッグ） */
  let drag = null;
  stage.addEventListener("pointerdown", (e) => {
    if (busy || e.target.closest(".round") || e.button > 0) return;
    drag = { x: e.clientX, y: e.clientY, dx: 0, id: e.pointerId, moved: false };
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved) {
      if (Math.abs(dx) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      drag.moved = true;
      stage.setPointerCapture(e.pointerId);
    }
    drag.dx = dx;
    const g = glasses[cur];
    const x = dx * 0.55;
    g.dataset.dragX = String(x);
    g.style.transform = `translateX(${x}px) rotateY(${Math.max(-18, Math.min(18, -dx * 0.04))}deg)`;
    words[cur].style.transform = `translateX(${dx * 0.12}px)`;
  });
  const endDrag = (e) => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const dx = drag.dx;
    const moved = drag.moved;
    drag = null;
    words[cur].style.transform = "";
    if (!moved) return;
    const g = glasses[cur];
    if (Math.abs(dx) > 56) { g.style.transform = ""; go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
    else {
      delete g.dataset.dragX;
      g.animate([{ transform: g.style.transform }, { transform: "translateX(0) rotateY(0)" }], { duration: 260, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      g.style.transform = "";
    }
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  /* 3D の傾き（マウスの位置に合わせて、グラスが少し向きを変える） */
  stage.addEventListener("pointermove", (e) => {
    if (!finePointer.matches || still() || busy || drag) return;
    const r = stage.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    const t = glasses[cur].firstElementChild;
    t.style.transform = `rotateY(${(nx * 14).toFixed(2)}deg) rotateX(${(-ny * 6).toFixed(2)}deg)`;
  });
  stage.addEventListener("pointerleave", () => { glasses.forEach((g) => { g.firstElementChild.style.transform = ""; }); });

  /* ---------- 窓の開け閉め ---------- */
  const page = $("#page");
  const order = $("#order");

  async function openDialog(dlg, frames) {
    page.classList.add("is-behind");
    dlg.showModal();
    if (!still()) await dlg.animate(frames, { duration: 340, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }).finished;
  }
  async function closeDialog(dlg, frames) {
    if (!dlg.open) return;
    page.classList.remove("is-behind");
    if (!still()) await dlg.animate(frames, { duration: 220, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: "forwards" }).finished;
    dlg.close();
    dlg.getAnimations().forEach((a) => a.cancel());
  }
  const sheetIn = () => narrow.matches
    ? [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }]
    : [{ opacity: 0, transform: "translateY(14px) scale(.96)" }, { opacity: 1, transform: "translateY(0) scale(1)" }];
  const sheetOut = () => narrow.matches
    ? [{ transform: "translateY(0)" }, { transform: "translateY(100%)" }]
    : [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "translateY(8px) scale(.97)" }];

  [order, $("#menuDrawer"), $("#visitDrawer")].forEach((dlg) => {
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); dlg === order ? closeOrder() : closeDrawer(dlg); });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) { dlg === order ? closeOrder() : closeDrawer(dlg); } });
  });

  // 引き出し
  const drawerFrames = (dlg, inward) => {
    const s = dlg.classList.contains("drawer--right") ? 1 : -1;
    const a = { transform: `translateX(${s * 100}%)` }, b = { transform: "translateX(0)" };
    return inward ? [a, b] : [b, a];
  };
  const openDrawer = (dlg) => openDialog(dlg, drawerFrames(dlg, true));
  const closeDrawer = (dlg) => closeDialog(dlg, drawerFrames(dlg, false));
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeDrawer(b.closest("dialog"))));
  $("#openMenu").addEventListener("click", () => openDrawer($("#menuDrawer")));
  $("#openVisit").addEventListener("click", () => openDrawer($("#visitDrawer")));

  /* ---------- 注文の状態 ---------- */
  const st = { drink: null, picks: new Set(), qty: 1, step: 1 };
  const unit = () => st.drink.price + [...st.picks].reduce((s, k) => s + C.toppings[k].price, 0);
  const total = () => unit() * st.qty;

  function rollTo(node, text) {
    if (node.textContent === text) return;
    if (still()) { node.textContent = text; return; }
    node.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-45%)", opacity: 0 }], { duration: 120, easing: "ease-in" })
      .finished.then(() => {
        node.textContent = text;
        node.animate([{ transform: "translateY(45%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      });
  }
  function refreshTotals() {
    rollTo($("#totalA"), yen(total()));
    $("#qtyVal").textContent = st.qty;
    $("#qtyMinus").disabled = st.qty <= 1;
    $("#qtyPlus").disabled = st.qty >= 9;
  }

  function renderCustom() {
    const d = st.drink;
    const vg = $("#visualGlass");
    vg.src = d.image; vg.alt = `${d.ja}のグラス`;
    $("#visualName").textContent = d.name;
    $("#visualSub").textContent = `${d.ja}・${yen(d.price)}`;
    $("#dust").replaceChildren();
    const list = $("#toppingList");
    list.replaceChildren();
    d.toppings.forEach((k) => {
      const t = C.toppings[k];
      const li = el("li", "topping");
      const lab = el("label", "topping__label");
      const name = el("span", "topping__name");
      name.append(el("span", "topping__en", t.name), el("span", "topping__ja", t.ja));
      const box = el("span", "check");
      const input = el("input"); input.type = "checkbox"; input.value = k; input.setAttribute("aria-label", `${t.ja}を足す（+${yen(t.price)}）`);
      input.checked = st.picks.has(k);
      box.append(input, el("span", "check__box"));
      lab.append(el("span", `swatch swatch--${t.swatch}`), name, el("span", "topping__price", `+${yen(t.price)}`), box);
      input.addEventListener("change", () => {
        if (input.checked) { st.picks.add(k); sift(t.swatch); } else { st.picks.delete(k); }
        refreshTotals();
      });
      li.append(lab); list.append(li);
    });
    $("#totalA").textContent = yen(total());
    refreshTotals();
  }

  /* 茶こしで粉をふるう */
  let sifting = null;
  function sift(swatch) {
    if (still()) return;
    const wrap = $("#visualGlassWrap");
    const strainer = $("#strainer");
    const dust = $("#dust");
    const glass = $("#visualGlass");
    const color = getComputedStyle(document.documentElement).getPropertyValue(`--sw-${swatch}`).trim() || "#c9a46a";
    if (sifting) sifting.cancel();
    const dur = 1700;
    // 網の真ん中がグラスの口の真上に来るように置く（網の中心は画像の左から28%・上から72%）
    const wr = wrap.getBoundingClientRect();
    const gr = glass.getBoundingClientRect();
    const gx = gr.left - wr.left, gy = gr.top - wr.top;
    const sw = strainer.offsetWidth, sh = strainer.offsetHeight;
    const rimY = gy + gr.height * 0.018;
    const netX = gx + gr.width / 2;
    strainer.style.left = (netX - sw * 0.28) + "px";
    strainer.style.top = (rimY - sh * 0.97) + "px";
    sifting = strainer.animate([
      { transform: "translate(-80%, -70%) rotate(-22deg)", opacity: 0 },
      { transform: "translate(0, 0) rotate(0deg)", opacity: 1, offset: 0.2 },
      { transform: "translate(3%, 1%) rotate(4deg)", offset: 0.27 },
      { transform: "translate(-3%, -1%) rotate(-4deg)", offset: 0.34 },
      { transform: "translate(3%, 1%) rotate(4deg)", offset: 0.41 },
      { transform: "translate(-3%, -1%) rotate(-4deg)", offset: 0.48 },
      { transform: "translate(2%, 1%) rotate(3deg)", offset: 0.55 },
      { transform: "translate(-2%, -1%) rotate(-3deg)", offset: 0.62 },
      { transform: "translate(0, 0) rotate(0deg)", opacity: 1, offset: 0.72 },
      { transform: "translate(-80%, -70%) rotate(-22deg)", opacity: 0 }
    ], { duration: dur, easing: "cubic-bezier(0.45, 0, 0.25, 1)" });

    // 粉：網の下から、グラスの中の飲み物の面へ落ちる粒
    const netY = rimY - sh * 0.12;
    const lipY = gy + gr.height * 0.12;
    const count = 54;
    for (let i = 0; i < count; i++) {
      const p = el("i");
      p.style.setProperty("--c", color);
      const x = netX + (Math.random() - 0.5) * sw * 0.2;
      const s = 2 + Math.random() * 3;
      p.style.left = x + "px"; p.style.top = netY + "px";
      p.style.width = p.style.height = s + "px";
      dust.append(p);
      const fall = Math.max(30, lipY - netY) + Math.random() * 18;
      p.animate([
        { transform: "translate(0, 0)", opacity: 0 },
        { opacity: 0.95, offset: 0.15 },
        { transform: `translate(${(Math.random() - 0.5) * 22}px, ${fall}px)`, opacity: 0.85, offset: 0.85 },
        { transform: `translate(${(Math.random() - 0.5) * 26}px, ${fall + 4}px)`, opacity: 0 }
      ], { duration: 620 + Math.random() * 380, delay: dur * 0.22 + Math.random() * dur * 0.44, easing: "cubic-bezier(0.4, 0, 0.9, 0.6)", fill: "both" })
        .finished.then(() => p.remove());
    }
    // グラスの口に、粉が積もった薄い層
    const cap = el("i");
    cap.className = "";
    cap.style.setProperty("--c", color);
    const capW = gr.width * 0.74;
    cap.style.width = capW + "px"; cap.style.height = capW * 0.12 + "px";
    cap.style.left = (netX - capW / 2) + "px";
    cap.style.top = (gy + gr.height * 0.135) + "px";
    cap.style.borderRadius = "50%";
    cap.style.filter = "blur(1.5px)";
    dust.append(cap);
    cap.animate([{ opacity: 0, transform: "scaleX(.5)" }, { opacity: 0.55, transform: "scaleX(1)" }], { duration: 800, delay: dur * 0.4, fill: "both", easing: "ease-out" })
      .finished.then(() => cap.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 900, delay: 700, fill: "forwards" }).finished.then(() => cap.remove()));
  }

  /* 段の切り替え */
  async function showStep(n) {
    const from = $(`#step${st.step}`);
    const to = $(`#step${n}`);
    const dir = n > st.step ? 1 : -1;
    st.step = n;
    $("#stepNow").textContent = pad(n);
    if (!still()) await from.animate([{ opacity: 1, transform: "translateX(0)" }, { opacity: 0, transform: `translateX(${-dir * 18}px)` }], { duration: 160, easing: "ease-in", fill: "forwards" }).finished;
    from.hidden = true;
    order.classList.toggle("is-short", n === 2);
    from.getAnimations().forEach((a) => a.cancel());
    to.hidden = false;
    to.scrollTop = 0;
    if (!still()) await to.animate([{ opacity: 0, transform: `translateX(${dir * 18}px)` }, { opacity: 1, transform: "translateX(0)" }], { duration: 280, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }).finished;
    const focusTarget = to.querySelector("button, input");
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }

  function lineItems() {
    const d = st.drink;
    const rows = [{ name: d.ja, q: st.qty, p: d.price * st.qty }];
    st.picks.forEach((k) => { const t = C.toppings[k]; rows.push({ name: `+ ${t.ja}`, q: st.qty, p: t.price * st.qty }); });
    return rows;
  }
  function fillLines(ul, rows) {
    ul.replaceChildren();
    rows.forEach((r) => {
      const li = el("li");
      li.append(el("span", "", r.name), el("span", "qtyx", `×${r.q}`), el("span", "yen", yen(r.p)));
      ul.append(li);
    });
  }

  function renderOrder() {
    const d = st.drink;
    const img = $("#orderImg"); img.src = d.image; img.alt = "";
    $("#orderName").textContent = d.name;
    $("#orderCups").textContent = `${st.qty}${C.labels.cup}`;
    fillLines($("#orderLines"), lineItems());
    $("#orderSum").textContent = yen(total());
    $("#totalB").textContent = yen(total());
  }

  /* ---------- レシートの印字 ---------- */
  function renderReceipt() {
    const now = new Date();
    $("#paperMeta").textContent = `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())} · DEMO`;
    fillLines($("#paperLines"), lineItems());
    $("#paperTotal").textContent = yen(total());
    const no = String(100000 + Math.floor(Math.random() * 899999));
    $("#paperNo").textContent = `No. ${no}`;
    const bc = $("#barcode");
    bc.replaceChildren();
    let seed = parseInt(no, 10);
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let i = 0; i < 56; i++) {
      const bar = el("i");
      bar.style.width = (1 + Math.floor(rnd() * 3)) + "px";
      bar.style.marginRight = (1 + Math.floor(rnd() * 2)) + "px";
      bc.append(bar);
    }
  }

  async function printReceipt() {
    const paper = $("#paper");
    const clip = $(".paper-clip");
    const printer = $(".printer");
    const glow = $(".glow");
    renderReceipt();
    paper.getAnimations().forEach((a) => a.cancel());
    clip.style.height = (paper.offsetHeight + 8) + "px";
    printer.classList.remove("is-done");
    if (still()) {
      paper.style.transform = "translateY(0)";
      glow.style.opacity = "1";
      printer.classList.add("is-done");
      return;
    }
    paper.style.transform = "";
    glow.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, fill: "forwards", easing: "ease-out" });
    await wait(260);
    printer.classList.add("is-printing");
    // 紙は段を付けて少しずつ押し出される（送り→止まる、を繰り返す）
    const stops = [102, 88, 88, 73, 73, 57, 57, 41, 41, 25, 25, 10, 10, 0];
    const frames = stops.map((y, i) => ({ transform: `translateY(${y}%) translateX(${i % 2 ? 0.4 : -0.4}px)`, offset: i / (stops.length - 1) }));
    await paper.animate(frames, { duration: 2300, easing: "linear", fill: "forwards" }).finished;
    printer.classList.remove("is-printing");
    printer.classList.add("is-done");
    // 出きった紙が少し揺れて止まる
    paper.animate([
      { transform: "translateY(0) rotate(0deg)" },
      { transform: "translateY(0) rotate(-1.4deg)" },
      { transform: "translateY(0) rotate(0.9deg)" },
      { transform: "translateY(0) rotate(-0.4deg)" },
      { transform: "translateY(0) rotate(0deg)" }
    ], { duration: 900, easing: "ease-out", fill: "forwards" });
  }

  /* ---------- 注文の流れ ---------- */
  async function openOrder() {
    st.drink = drinks[cur]; st.picks = new Set(); st.qty = 1;
    ["#step2", "#step3"].forEach((s) => { $(s).hidden = true; });
    $("#step1").hidden = false; st.step = 1; $("#stepNow").textContent = "01";
    order.classList.remove("is-short");
    $("#pay").classList.remove("is-busy");
    renderCustom();
    await openDialog(order, sheetIn());
  }
  async function closeOrder() {
    await closeDialog(order, sheetOut());
    if (sifting) sifting.cancel();
    $("#openCustomize").focus({ preventScroll: true });
  }

  $("#openCustomize").addEventListener("click", openOrder);
  $("#closeOrder").addEventListener("click", closeOrder);
  $("#qtyMinus").addEventListener("click", () => { if (st.qty > 1) { st.qty--; refreshTotals(); } });
  $("#qtyPlus").addEventListener("click", () => { if (st.qty < 9) { st.qty++; refreshTotals(); } });
  $("#toConfirm").addEventListener("click", () => { renderOrder(); showStep(2); });
  $("#backToCustom").addEventListener("click", () => showStep(1));
  $("#pay").addEventListener("click", async () => {
    const b = $("#pay");
    if (b.classList.contains("is-busy")) return;
    b.classList.add("is-busy");
    b.setAttribute("aria-busy", "true");
    await wait(still() ? 200 : 700);
    b.classList.remove("is-busy");
    b.removeAttribute("aria-busy");
    await showStep(3);
    printReceipt();
  });
  $("#backToMenu").addEventListener("click", closeOrder);

  /* ---------- 始まり ---------- */
  place(0);
  const start = () => { fitWords(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(fitWords, 80); });

  // 最初の一杯の登場（1ページ1か所の長い登場）
  if (!still()) {
    glasses[0].animate([{ transform: "translateY(24px) scale(.96)", opacity: 0 }, { transform: "translateY(0) scale(1)", opacity: 1 }], { duration: 1000, delay: 120, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" });
    words[0].animate([{ filter: "blur(14px)", opacity: 0, letterSpacing: ".08em" }, { filter: "blur(0px)", opacity: 1, letterSpacing: ".015em" }], { duration: 1100, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" });
  }
})();
