// shared-actions.js
// Unified cart actions for all pages. Paste this file at: /js/shared-actions.js
// Make sure to include in HTML BEFORE any scripts that call Actions (e.g. main.js)
(function(){
  'use strict';

  const STORAGE_KEY = 'khaled_store_cart_v1';

  // loadCart: قراءة السلة من localStorage
  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
      console.warn('loadCart parse error', e);
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  // Helper: escape selector safely (uses CSS.escape when available)
  function escapeSelector(s) {
    const str = String(s || '');
    if (window.CSS && typeof CSS.escape === 'function') {
      return CSS.escape(str);
    }
    return str.replace(/["\\]/g, '\\$&');
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  }

  // ===== price parsing & formatting helpers =====
  // parse price like "220$", "$220", "220 EGP", "EGP 220.00" -> { value: 220, currency: '$' or 'EGP', position: 'suffix'|'prefix'|'none' }
  function parsePriceString(str) {
    const s = String(str || '').trim();
    // find numeric chunk
    const numMatch = s.match(/[\d.,]+/);
    const numStr = numMatch ? numMatch[0].replace(/,/g, '') : '0';
    const value = parseFloat(numStr) || 0;
    const prefixMatch = s.match(/^\D+/);
    const suffixMatch = s.match(/\D+$/);
    const prefix = prefixMatch ? prefixMatch[0].trim() : '';
    const suffix = suffixMatch ? suffixMatch[0].trim() : '';
    if (suffix) return { value, currency: suffix, position: 'suffix' };
    if (prefix) return { value, currency: prefix, position: 'prefix' };
    return { value, currency: '', position: 'none' };
  }

  function formatPrice(value, currency, position) {
    // display as integer when whole, otherwise two decimals
    const clean = (Math.round((value + Number.EPSILON) * 100) / 100);
    const display = Number.isInteger(clean) ? String(clean) : clean.toFixed(2);
    if (!currency) return display;
    if (position === 'prefix') return `${currency} ${display}`;
    if (position === 'suffix') return `${display}${currency}`;
    return `${display} ${currency}`;
  }

  // smart key generation: prefer id if reliable, otherwise use composite of name|price|img
  function productKeyFromBtn(btn) {
    const id = (btn.dataset.id || '').trim();
    const name = (btn.dataset.name || '').trim();
    const price = (btn.dataset.price || '').trim();
    const img = (btn.dataset.img || '').trim();

    if (id) {
      // find other elements that share same data-id
      let sameIdButtons = [];
      try {
        sameIdButtons = Array.from(document.querySelectorAll('[data-id]')).filter(b => (b.dataset.id || '').trim() === id);
      } catch (e) { sameIdButtons = []; }

      if (sameIdButtons.length === 1) {
        return `id:${id}`;
      } else {
        // if all elements with same id have identical name/price/img -> treat as same product
        const allSame = sameIdButtons.length > 0 && sameIdButtons.every(b =>
          ((b.dataset.name||'').trim() === name) &&
          ((b.dataset.price||'').trim() === price) &&
          ((b.dataset.img||'').trim() === img)
        );
        if (allSame && name && price) return `id:${id}`;
        // otherwise fall back to composite key so similar ids with different details remain distinct
        return `p:${name}|${price}|${img}`;
      }
    }

    return `p:${name}|${price}|${img}`;
  }

  function findIndexByKey(cart, key) {
    return cart.findIndex(item => item.key === key);
  }

  // ===== getImageForButton: try many places to find a product image =====
  function getImageForButton(btn) {
    try {
      // 1) dataset values
      if (btn.dataset.img && btn.dataset.img.trim()) return btn.dataset.img.trim();
      if (btn.dataset.src && btn.dataset.src.trim()) return btn.dataset.src.trim();
      if (btn.dataset.srcset && btn.dataset.srcset.trim()) {
        return btn.dataset.srcset.split(',')[0].split(' ')[0].trim();
      }

      // 2) closest known containers
      const container = btn.closest('.swiper-slide, .swiper-hero, .hero3-shadow, .product, .card, .link-img, .hero3') || btn.parentElement || document;
      if (container) {
        const img = container.querySelector('img');
        if (img) {
          const s = img.getAttribute('src') || img.dataset?.src || img.getAttribute('data-src') || img.src || '';
          if (s) return s;
        }
      }

      // 3) search up to 6 ancestor levels for an <img>
      let el = btn;
      for (let i = 0; i < 6 && el; i++) {
        const found = el.querySelector ? el.querySelector('img') : null;
        if (found) {
          const s2 = found.getAttribute('src') || found.dataset?.src || found.src || '';
          if (s2) return s2;
        }
        el = el.parentElement;
      }

      // 4) background-image on ancestors
      el = btn;
      for (let i = 0; i < 6 && el; i++) {
        const style = window.getComputedStyle ? getComputedStyle(el) : null;
        if (style && style.backgroundImage && style.backgroundImage !== 'none') {
          const m = style.backgroundImage.match(/url\(["']?(.+?)["']?\)/);
          if (m && m[1]) return m[1];
        }
        el = el.parentElement;
      }
    } catch (e) {
      // ignore
    }
    return '';
  }

  // ===== Button UI helpers - preserve icons when changing label =====
  function setButtonAdded(btn) {
    if (!btn) return;
    const span = btn.querySelector('span');
    if (span) {
      if (btn.dataset._prevText === undefined) btn.dataset._prevText = span.textContent;
      span.textContent = 'Added';
    } else {
      if (btn.dataset._prevInner === undefined) btn.dataset._prevInner = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-cart-shopping"></i> <span>Added</span>';
    }
    btn.disabled = true;
    btn.classList.add('added-btn');
  }

  // default sets "add to cart" if no custom text
  function setButtonDefault(btn) {
    if (!btn) return;
    const span = btn.querySelector('span');
    if (!btn.dataset.addText) btn.dataset.addText = 'add to cart';

    if (span && btn.dataset._prevText !== undefined) {
      span.textContent = btn.dataset._prevText;
      delete btn.dataset._prevText;
    } else if (btn.dataset._prevInner !== undefined) {
      btn.innerHTML = btn.dataset._prevInner;
      delete btn.dataset._prevInner;
    } else {
      const hasIcon = !!btn.querySelector('i');
      const defaultText = btn.dataset.addText || 'add to cart';
      if (hasIcon) {
        btn.innerHTML = '<i class="fa-solid fa-cart-shopping"></i> <span>' + defaultText + '</span>';
      } else {
        btn.textContent = defaultText;
      }
    }
    btn.disabled = false;
    btn.classList.remove('added-btn');
  }

  // Find the shopPage element if present on the page
  function getShopPage() {
    return document.querySelector('.shopPage');
  }

  // Update cart item display (price & qty) for a given key
  function updateCartItemDisplay(key, cart) {
    try {
      const shop = getShopPage();
      if (!shop) return;
      const node = shop.querySelector(`.cart-item[data-key="${escapeSelector(key)}"]`);
      if (!node) return;
      const idx = findIndexByKey(cart, key);
      if (idx === -1) return;
      const product = cart[idx];
      // update qty input
      const inp = node.querySelector('.count');
      if (inp) inp.value = product.qty || 1;
      // update price: compute unitPrice * qty and format
      const priceEl = node.querySelector('.cart-price');
      if (priceEl) {
        const total = (product.unitPrice || 0) * (product.qty || 1);
        priceEl.textContent = formatPrice(total, product.currency || '', product.currencyPosition || 'suffix');
      }
    } catch (e) {
      // ignore
    }
  }

  // Render a product entry inside .shopPage
  function renderProductInShopPage(product) {
    const shop = getShopPage();
    if (!shop) return;
    if (shop.querySelector(`.cart-item[data-key="${escapeSelector(product.key)}"]`)) {
      // if exists update display (e.g., quantity)
      updateCartItemDisplay(product.key, Actions.cart || []);
      return;
    }

    const totalPriceText = formatPrice((product.unitPrice || 0) * (product.qty || 1), product.currency || '', product.currencyPosition || 'suffix');

    const tpl = document.createElement('div');
    tpl.className = 'cart-item';
    tpl.dataset.key = product.key;
    tpl.innerHTML = `
      <div class="cart-left">
        ${product.img ? `<img src="${escapeHtml(product.img)}" alt="${escapeHtml(product.name)}" style="width:60px;height:60px;object-fit:cover">` : ''}
      </div>
      <div class="cart-mid">
        <p class="cart-name">${escapeHtml(product.name)}</p>
        <p class="cart-price">${escapeHtml(totalPriceText)}</p>
      </div>
      <div class="cart-right">
        <div class="qty-controls">
          <button class="negative" data-action="decrementQty" data-key="${escapeHtml(product.key)}">-</button>
          <input type="number" class="count" value="${product.qty || 1}" readonly>
          <button class="positive" data-action="incrementQty" data-key="${escapeHtml(product.key)}">+</button>
        </div>
        <div>
          <button class="Delete" data-action="removeFromCart" data-key="${escapeHtml(product.key)}">Delete</button>
        </div>
        <div class="border"></div>
      </div>
    `;
    shop.appendChild(tpl);
  }

  function updateAllButtons(cart) {
    // select elements that either use data-action addToCart or inline onclick calling Actions.addToCart
    const btns = Array.from(document.querySelectorAll('button[data-action="addToCart"], button[onclick]')).filter(b => {
      const hasOnclick = b.getAttribute && b.getAttribute('onclick') && b.getAttribute('onclick').includes('Actions.addToCart');
      return b.matches && (b.matches('button[data-action="addToCart"]') || hasOnclick);
    });

    btns.forEach(btn => {
      try {
        const key = productKeyFromBtn(btn);
        const exists = findIndexByKey(cart, key) !== -1;
        if (exists) setButtonAdded(btn);
        else setButtonDefault(btn);
      } catch (e) { /* ignore */ }
    });

    // Update counters in header if present (p2 is cart count in your HTML)
    const cartCountEls = Array.from(document.querySelectorAll('.p2, .p1'));
    const totalItems = cart.reduce((s, i) => s + (i.qty || 1), 0);
    cartCountEls.forEach(el => { el.textContent = totalItems; });
  }

  // Actions object
  const Actions = {
    cart: loadCart(),

    init() {
      // ensure cart items have unitPrice & currency on load (back-compat)
      this.cart = this.cart.map(p => {
        if (p.unitPrice === undefined) {
          // try parse price string if exists
          const parsed = parsePriceString(p.price || p.priceText || (p.priceString || ''));
          p.unitPrice = p.unitPrice || parsed.value || 0;
          p.currency = p.currency || parsed.currency || '';
          p.currencyPosition = p.currencyPosition || parsed.position || 'suffix';
        }
        return p;
      });

      // render existing cart items in shopPage
      this.cart.forEach(p => renderProductInShopPage(p));
      updateAllButtons(this.cart);

      // fill missing data-img and ensure add text for all add buttons (DOM-only)
      Array.from(document.querySelectorAll('button[onclick*="Actions.addToCart"], button[data-action="addToCart"]')).forEach(b => {
        try {
          if (!b.dataset.addText) b.dataset.addText = 'add to cart';
          if (!b.dataset.img || !b.dataset.img.trim()) {
            const s = getImageForButton(b);
            if (s) b.dataset.img = s;
          }
          // ensure there's a span inside the button for safe text swapping
          if (!b.querySelector('span')) {
            const icon = b.querySelector('i') ? b.querySelector('i').outerHTML + ' ' : '';
            const txt = b.dataset.addText || 'add to cart';
            b.innerHTML = icon + '<span>' + txt + '</span>';
          }
        } catch(e){}
      });

      // event delegation - listen for clicks on buttons with data-action OR inline onclick that references Actions
      document.addEventListener('click', (e) => {
        const el = e.target.closest('button, [data-action], [onclick]');
        if (!el) return;
        // prefer data-action
        const act = el.dataset && el.dataset.action;
        if (act && typeof Actions[act] === 'function') {
          e.preventDefault();
          Actions[act](el);
          return;
        }
        // fallback: inline onclick that calls Actions.addToCart(this)
        const onclickAttr = el.getAttribute && el.getAttribute('onclick');
        if (onclickAttr && onclickAttr.includes('Actions.addToCart')) {
          e.preventDefault();
          Actions.addToCart(el);
        }
      }, false);
    },

    addToCart(btn) {
      try {
        const key = productKeyFromBtn(btn);
        const name = btn.dataset.name || btn.dataset.title || (btn.closest('.swiper-slide')?.querySelector('img')?.alt) || 'Product';
        const priceText = btn.dataset.price || btn.dataset.value || (btn.closest('.swiper-slide')?.querySelector('.hero3-price p')?.textContent) || '0';
        const parsed = parsePriceString(priceText);
        const unitPrice = parsed.value || 0;
        const currency = parsed.currency || '';
        const currencyPosition = parsed.position || 'suffix';

        // get image robustly and store into dataset for future
        const imgFromBtn = getImageForButton(btn) || '';
        if (imgFromBtn) btn.dataset.img = imgFromBtn;
        const img = imgFromBtn;

        const qty = 1;

        if (findIndexByKey(this.cart, key) !== -1) {
          // already in cart
          return;
        }

        const product = {
          key,
          id: btn.dataset.id || null,
          name,
          priceString: priceText,    // original string (backup)
          unitPrice,                // numeric unit price
          currency,                 // "$" or "EGP" etc.
          currencyPosition,         // 'suffix' or 'prefix' or 'none'
          img,
          qty
        };

        this.cart.push(product);
        saveCart(this.cart);

        setButtonAdded(btn);
        renderProductInShopPage(product);
        updateAllButtons(this.cart);
      } catch (err) {
        console.error('addToCart error', err);
      }
    },

    removeFromCart(source) {
      try {
        const key = (typeof source === 'string') ? source : (source.dataset && (source.dataset.key || source.dataset.id) || productKeyFromBtn(source));
        const idx = findIndexByKey(this.cart, key);
        if (idx === -1) return;
        this.cart.splice(idx, 1);
        saveCart(this.cart);
        // remove from DOM shopPage
        const shop = getShopPage();
        const node = shop && shop.querySelector(`.cart-item[data-key="${escapeSelector(key)}"]`);
        if (node) node.remove();
        // reset any add buttons that match this product key
        Array.from(document.querySelectorAll('button[data-action="addToCart"], button[onclick]')).forEach(b => {
          try {
            if (productKeyFromBtn(b) === key) setButtonDefault(b);
          } catch(e){}
        });
        updateAllButtons(this.cart);
      } catch (err) {
        console.error('removeFromCart error', err);
      }
    },
    

    incrementQty(btnOrKey) {
      try {
        const key = (typeof btnOrKey === 'string') ? btnOrKey : (btnOrKey.dataset && (btnOrKey.dataset.key || btnOrKey.dataset.id));
        const idx = findIndexByKey(this.cart, key);
        if (idx === -1) return;
        this.cart[idx].qty = (this.cart[idx].qty || 1) + 1;
        saveCart(this.cart);
        updateCartItemDisplay(key, this.cart);
        updateAllButtons(this.cart);
      } catch (err) {
        console.error('incrementQty error', err);
      }
    },

    decrementQty(btnOrKey) {
      try {
        const key = (typeof btnOrKey === 'string') ? btnOrKey : (btnOrKey.dataset && (btnOrKey.dataset.key || btnOrKey.dataset.id));
        const idx = findIndexByKey(this.cart, key);
        if (idx === -1) return;
        this.cart[idx].qty = Math.max(1, (this.cart[idx].qty || 1) - 1);
        saveCart(this.cart);
        updateCartItemDisplay(key, this.cart);
        updateAllButtons(this.cart);
      } catch (err) {
        console.error('decrementQty error', err);
      }
    },

    getCart() {
      return this.cart;
    },

    clearCart() {
      this.cart = [];
      saveCart(this.cart);
      const shop = getShopPage();
      if (shop) shop.innerHTML = '';
      updateAllButtons(this.cart);
    }
  };

  // expose globally
  window.Actions = Actions;

  // initialize after DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Actions.init());
  } else {
    Actions.init();
  }

})();
