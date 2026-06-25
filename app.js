(function () {
  const yen = (n) => "¥" + n.toLocaleString("ja-JP");
  const grid = document.getElementById("grid");
  let cart = [];
  let current = [...PRODUCTS];

  /* ---- Render grid ---- */
  function render(list) {
    grid.innerHTML = list.map((p) => `
      <article class="pcard" data-id="${p.id}">
        <div class="pcard-img">
          <span class="badge-psa">${p.psa}</span>
          <span class="badge-grade">状態${p.grade}</span>
          <img src="${p.img}" alt="${p.name}" loading="lazy">
          <span class="badge-stock">残り1点</span>
        </div>
        <div class="pcard-body">
          <div class="pcard-rarity">${p.rarity}</div>
          <div class="pcard-name">${p.name}</div>
          <div class="pcard-set">${p.set}</div>
          <div class="pcard-foot">
            <div class="pcard-price">${yen(p.price)}<small> 税込</small></div>
            <button class="add-btn" data-add="${p.id}">＋カート</button>
          </div>
        </div>
      </article>`).join("");
  }
  render(current);

  /* ---- Sorting ---- */
  document.querySelectorAll(".filter").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelector(".filter.active").classList.remove("active");
      b.classList.add("active");
      const s = b.dataset.sort;
      if (s === "price-asc") current = [...PRODUCTS].sort((a, b) => a.price - b.price);
      else if (s === "price-desc") current = [...PRODUCTS].sort((a, b) => b.price - a.price);
      else current = [...PRODUCTS];
      render(current);
    });
  });

  /* ---- Grid clicks (open modal / add) ---- */
  grid.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) { e.stopPropagation(); addToCart(add.dataset.add); return; }
    const card = e.target.closest(".pcard");
    if (card) openModal(card.dataset.id);
  });

  /* ---- Modal ---- */
  const modalOverlay = document.getElementById("modalOverlay");
  const modal = document.getElementById("modal");
  function openModal(id) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    modal.innerHTML = `
      <div class="modal-img"><img src="${p.img}" alt="${p.name}"></div>
      <div class="modal-info">
        <button class="modal-close" id="modalClose">✕</button>
        <div class="modal-rarity">${p.rarity}</div>
        <h3>${p.name}</h3>
        <div class="modal-meta">型番 ${p.set}</div>
        <div class="modal-tags">
          <span class="modal-tag psa">${p.psa} 鑑定済</span>
          <span class="modal-tag">コンディション 状態${p.grade}</span>
          <span class="modal-tag">真贋保証</span>
        </div>
        <div class="modal-price">${yen(p.price)}<small> 税込</small></div>
        <div class="modal-stock">● 在庫 残り1点（一点物）</div>
        <p class="modal-desc">第三者鑑定機関${p.psa}によるグレーディング済みのスラブ封入品です。当店独自基準で状態${p.grade}の良品。専用ケースで安全に梱包し即日発送いたします。</p>
        <button class="btn-primary btn-full" data-add="${p.id}">カートに入れる</button>
      </div>`;
    modalOverlay.classList.add("open");
    modal.querySelector("#modalClose").onclick = closeModal;
    modal.querySelector("[data-add]").onclick = () => { addToCart(p.id); closeModal(); };
  }
  function closeModal() { modalOverlay.classList.remove("open"); }
  modalOverlay.addEventListener("click", (e) => { if (e.target === modalOverlay) closeModal(); });

  /* ---- Cart ---- */
  const cartDrawer = document.getElementById("cartDrawer");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartItems = document.getElementById("cartItems");
  const cartCount = document.getElementById("cartCount");
  const cartTotal = document.getElementById("cartTotal");

  function addToCart(id) {
    if (cart.includes(id)) { toast("すでにカートに入っています"); return; }
    cart.push(id); updateCart(); toast("カートに追加しました"); openCart();
  }
  function removeFromCart(id) { cart = cart.filter((x) => x !== id); updateCart(); }
  function updateCart() {
    cartCount.textContent = cart.length;
    const items = cart.map((id) => PRODUCTS.find((p) => p.id === id));
    const total = items.reduce((s, p) => s + p.price, 0);
    cartTotal.textContent = yen(total);
    cartItems.innerHTML = items.length
      ? items.map((p) => `
        <div class="cart-item">
          <img src="${p.img}" alt="">
          <div class="cart-item-info">
            <strong>${p.name}</strong>
            <span>${yen(p.price)}</span>
          </div>
          <button class="cart-item-rm" data-rm="${p.id}">削除</button>
        </div>`).join("")
      : `<div class="cart-empty">カートは空です。<br>気になる鑑定品を追加してください。</div>`;
  }
  cartItems.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-rm]");
    if (rm) removeFromCart(rm.dataset.rm);
  });
  function openCart() { cartDrawer.classList.add("open"); cartOverlay.classList.add("open"); }
  function closeCart() { cartDrawer.classList.remove("open"); cartOverlay.classList.remove("open"); }
  document.getElementById("cartBtn").onclick = openCart;
  document.getElementById("cartClose").onclick = closeCart;
  cartOverlay.onclick = closeCart;
  document.getElementById("checkoutBtn").onclick = () => {
    if (!cart.length) { toast("カートが空です"); return; }
    toast("ご注文ありがとうございます（デモ）");
  };

  /* ---- Toast ---- */
  let toastTimer;
  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  updateCart();
})();
