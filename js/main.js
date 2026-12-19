/* CITRA & CO. — SHARED WEBSITE FUNCTIONS */
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  const BAG_KEY = "citraCoBag";
  const safeRead = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const readBag = () => {
    try { return JSON.parse(localStorage.getItem(BAG_KEY)) || []; }
    catch { return []; }
  };

  function toast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(window.citraToastTimer);
    window.citraToastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function renderBag() {
    const bag = readBag();
    const count = bag.reduce((total, item) => total + item.quantity, 0);

    $$("[data-bag-count]").forEach(el => el.textContent = count);

    const list = $("#bagItems");
    const subtotalEl = $("#bagSubtotal");

    if (list) {
      list.innerHTML = bag.length ? bag.map(item => `
        <div class="bag-line">
          <img src="${item.image || ""}" alt="" class="bag-line-image">
          <div class="bag-line-info">
            <strong>${item.name}</strong>
            <span>$${Number(item.price).toFixed(2)}</span>
            <div class="quantity-control">
              <button data-qty="-1" data-id="${item.id}">−</button>
              <span>${item.quantity}</span>
              <button data-qty="1" data-id="${item.id}">+</button>
            </div>
          </div>
          <button class="remove-item" data-remove="${item.id}">Remove</button>
        </div>`).join("") : "<p>Your bag is empty. Find something lovely.</p>";
    }

    const subtotal = bag.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (subtotalEl) subtotalEl.textContent = "$" + subtotal.toFixed(2);

    const shipping = $("#shippingMessage");
    if (shipping) {
      shipping.textContent = subtotal >= 80
        ? "You have unlocked free shipping!"
        : `You are $${(80 - subtotal).toFixed(2)} away from free shipping.`;
    }
    const progress = $("#shippingProgress");
    if (progress) progress.style.width = `${Math.min(100, (subtotal / 80) * 100)}%`;
  }

  const api = {
    addToBag(productId, quantity = 1) {
      const product = window.CitraProducts?.find(p => p.id === productId);
      if (!product) return;

      const bag = readBag();
      const existing = bag.find(item => item.id === productId);

      if (existing) existing.quantity += quantity;
      else bag.push({ ...product, quantity });

      localStorage.setItem(BAG_KEY, JSON.stringify(bag));
      renderBag();
      toast(`${product.name} added to your bag.`);
    },
    getWishlist() { return safeRead("citraCoWishlist", []); },
    toggleWishlist(productId) {
      const wishlist = safeRead("citraCoWishlist", []);
      const updated = wishlist.includes(productId)
        ? wishlist.filter(id => id !== productId)
        : [...wishlist, productId];
      localStorage.setItem("citraCoWishlist", JSON.stringify(updated));
      return updated;
    },
    renderBag,
    toast
  };

  window.CitraCo = api;

  const homeProducts = [
    { id: "amber-bud-vase", name: "Amber Bud Vase", category: "vases", price: 48, image: "images/products/amber-bud-vase.jpg" },
    { id: "citrus-bowl", name: "Citrus Fruit Bowl", category: "tableware", price: 36, image: "images/products/citrus-bowl.jpg" },
    { id: "morning-set", name: "Morning Set", category: "sets", price: 72, image: "images/products/morning-set.jpg" }
  ];
  if (!window.CitraProducts) window.CitraProducts = homeProducts;
  const productById = id => window.CitraProducts.find(product => product.id === id) || homeProducts.find(product => product.id === id);
  document.addEventListener("click", event => {
    const addButton = event.target.closest("[data-add-product]");
    if (!addButton) return;
    const product = productById(addButton.dataset.addProduct);
    if (!product) return;
    const bag = readBag();
    const existing = bag.find(item => item.id === product.id);
    if (existing) existing.quantity += 1;
    else bag.push({ ...product, quantity: 1 });
    localStorage.setItem(BAG_KEY, JSON.stringify(bag));
    renderBag();
    toast(`${product.name} added to your bag.`);
  });

  const finishes = $$('[data-finish]');
  finishes.forEach(button => button.addEventListener("click", () => {
    finishes.forEach(item => item.classList.toggle("selected", item === button));
    const label = $("#finishLabel");
    if (label) label.textContent = button.dataset.finish;
    const art = $("#heroArt");
    if (art) art.style.setProperty("--hero-finish", button.dataset.color);
  }));

  const collections = [
    { title: "SMALL RITUALS", description: "Tableware, candles and little details for slow mornings.", category: "tableware" },
    { title: "QUIET BOTANICALS", description: "Dried stems and natural details for a softer room.", category: "botanicals" },
    { title: "GLOW AND SCENT", description: "Warm candles and thoughtful pieces for gentle evenings.", category: "candles" }
  ];
  $$("[data-collection]").forEach(button => button.addEventListener("click", () => {
    const collection = collections[Number(button.dataset.collection)];
    if (!collection) return;
    $("#collectionTitle").textContent = collection.title;
    $("#collectionDescription").textContent = collection.description;
    $("#collectionLink").href = `shop.html?cat=${collection.category}`;
    $$("[data-collection]").forEach(dot => dot.classList.toggle("active", dot === button));
  }));

  const testimonials = [
    { text: "Beautifully wrapped, and the dried orange peel in the box smelled amazing. A gift that felt like a hug.", author: "— MIRA P., SALE" },
    { text: "The little vase is even lovelier in person. It makes my morning table feel special.", author: "— ANU K., KANDY" },
    { text: "Thoughtful packaging, beautiful glaze and a lovely note from the studio.", author: "— LEAH R., COLOMBO" }
  ];
  let quoteIndex = 0;
  function showQuote(step) {
    quoteIndex = (quoteIndex + step + testimonials.length) % testimonials.length;
    $("#quoteText").textContent = testimonials[quoteIndex].text;
    $("#quoteAuthor").textContent = testimonials[quoteIndex].author;
  }
  $("#quotePrev")?.addEventListener("click", () => showQuote(-1));
  $("#quoteNext")?.addEventListener("click", () => showQuote(1));

  $("#readMore")?.addEventListener("click", event => {
    const tips = $("#journalTips");
    tips.hidden = !tips.hidden;
    event.currentTarget.textContent = tips.hidden ? "READ MORE" : "READ LESS";
  });

  function openBag() {
    $("#bagDrawer")?.classList.add("open");
    $("#bagOverlay")?.classList.add("open", "visible");
    $("#bagDrawer")?.setAttribute("aria-hidden", "false");
  }

  function closeBag() {
    $("#bagDrawer")?.classList.remove("open");
    $("#bagOverlay")?.classList.remove("open", "visible");
    $("#bagDrawer")?.setAttribute("aria-hidden", "true");
  }

  $$("[data-open-bag]").forEach(button => button.addEventListener("click", openBag));
  $("#closeBag")?.addEventListener("click", closeBag);
  $("#bagOverlay")?.addEventListener("click", closeBag);

  $("#bagItems")?.addEventListener("click", event => {
    const qtyButton = event.target.closest("[data-qty]");
    const removeButton = event.target.closest("[data-remove]");
    const bag = readBag();

    if (qtyButton) {
      const item = bag.find(p => p.id === qtyButton.dataset.id);
      if (item) {
        item.quantity += Number(qtyButton.dataset.qty);
        const updated = bag.filter(p => p.quantity > 0);
        localStorage.setItem(BAG_KEY, JSON.stringify(updated));
        renderBag();
      }
    }

    if (removeButton) {
      const updated = bag.filter(p => p.id !== removeButton.dataset.remove);
      localStorage.setItem(BAG_KEY, JSON.stringify(updated));
      renderBag();
    }
  });

  $("#menuToggle")?.addEventListener("click", () => {
    const nav = $("#mainNav");
    const opened = nav?.classList.toggle("open");
    $("#menuToggle").setAttribute("aria-expanded", String(Boolean(opened)));
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeBag();
  });

  const newsletter = $("#newsletterForm");
  newsletter?.addEventListener("submit", event => {
    event.preventDefault();
    const emailInput = $("#newsletterEmail");
    const message = $("#newsletterMessage");
    const email = emailInput.value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (message) message.textContent = "Please enter a valid email address.";
      return;
    }

    const saved = JSON.parse(localStorage.getItem("citraCoSubscribers") || "[]");
    if (!saved.includes(email)) saved.push(email);
    localStorage.setItem("citraCoSubscribers", JSON.stringify(saved));

    if (message) message.textContent = "Thank you for subscribing!";
    emailInput.value = "";
  });

  $$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
  $("#backToTop")?.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );

  renderBag();
})();
