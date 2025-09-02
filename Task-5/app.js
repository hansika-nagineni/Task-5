/* app.js - minimal, focused, performant */
/* Defer loaded in index.html */

(() => {
  // Utils
  const $ = sel => document.querySelector(sel);
  const qs = sel => document.querySelectorAll(sel);

  // DOM refs
  const productGrid = $('#productGrid');
  const cartToggle = $('#cartToggle');
  const cartCount = $('#cartCount');
  const cartPanel = $('#cartPanel');
  const cartList = $('#cartList');
  const cartTotalEl = $('#cartTotal');
  const checkoutBtn = $('#checkoutBtn');

  // Load product data from embedded script (fallback) - quick demo
  const raw = document.getElementById('productsData').textContent;
  const products = JSON.parse(raw);

  // Cart (persist)
  let cart = JSON.parse(localStorage.getItem('miniShopCart') || '{}');

  // Render helpers
  function formatINR(n){ return (n).toLocaleString('en-IN'); }

  function renderProducts(){
    productGrid.innerHTML = '';
    const frag = document.createDocumentFragment();
    products.forEach(p => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <img loading="lazy" alt="${escapeHtml(p.name)}" src="${p.img}">
        <div class="meta">
          <div>
            <div style="font-weight:700">${escapeHtml(p.name)}</div>
            <div style="color:var(--muted)">₹ ${formatINR(p.price)}</div>
          </div>
          <div>
            <button data-id="${p.id}" class="add-btn">Add</button>
          </div>
        </div>
      `;
      frag.appendChild(card);
    });
    productGrid.appendChild(frag);
  }

  function renderCart(){
    cartList.innerHTML = '';
    const ids = Object.keys(cart);
    if(ids.length === 0){
      cartList.innerHTML = '<li style="color:var(--muted)">Cart is empty</li>';
      cartCount.textContent = '0';
      cartTotalEl.textContent = '0';
      return;
    }
    let total = 0;
    ids.forEach(id => {
      const qty = cart[id];
      const p = products.find(x => x.id === Number(id));
      if(!p) return;
      const li = document.createElement('li');
      li.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:.35rem 0">
          <div>
            <div style="font-weight:600">${escapeHtml(p.name)}</div>
            <div style="color:var(--muted)">₹ ${formatINR(p.price)} x ${qty}</div>
          </div>
          <div>
            <button data-action="dec" data-id="${id}">−</button>
            <button data-action="inc" data-id="${id}">+</button>
            <button data-action="del" data-id="${id}">✕</button>
          </div>
        </div>
      `;
      cartList.appendChild(li);
      total += p.price * qty;
    });
    cartCount.textContent = ids.reduce((s,id)=>s+cart[id],0);
    cartTotalEl.textContent = formatINR(total);
  }

  // Events
  productGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.add-btn');
    if(!btn) return;
    const id = btn.dataset.id;
    cart[id] = (cart[id] || 0) + 1;
    persistCart();
    renderCart();
    announce('Added to cart');
  });

  cartList.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if(!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    if(action === 'inc') cart[id] = (cart[id] || 0) + 1;
    else if(action === 'dec') {
      cart[id] = (cart[id] || 0) - 1;
      if(cart[id] <= 0) delete cart[id];
    } else if(action === 'del') {
      delete cart[id];
    }
    persistCart();
    renderCart();
  });

  cartToggle.addEventListener('click', () => {
    const shown = cartPanel.getAttribute('aria-hidden') === 'false';
    cartPanel.setAttribute('aria-hidden', String(!shown));
  });

  checkoutBtn.addEventListener('click', () => {
    // For demo: clear cart
    cart = {};
    persistCart();
    renderCart();
    announce('Checkout complete (demo)');
  });

  // Persistence
  function persistCart(){
    localStorage.setItem('miniShopCart', JSON.stringify(cart));
  }

  // Accessibility announce
  function announce(msg){
    // simple non-intrusive toast using aria-live
    if(!$('#a11yAnnounce')){
      const d = document.createElement('div');
      d.id = 'a11yAnnounce';
      d.setAttribute('aria-live','polite');
      d.style.position='absolute';d.style.left='-9999px';
      document.body.appendChild(d);
    }
    $('#a11yAnnounce').textContent = msg;
  }

  // simple HTML escape
  function escapeHtml(s){ return (s+'').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c])); }

  // Init
  renderProducts();
  renderCart();

  // Register a basic service worker for caching (optional) - progressive enhancement
  if('serviceWorker' in navigator){
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(()=>{/*fail silently*/});
    });
  }

})();
