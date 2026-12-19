/* CITRA & CO. — SHOP PAGE */
(() => {
  const PRODUCTS = [
    { id: "amber-bud-vase", name: "Amber Bud Vase", category: "vases", price: 48, rating: 4.9, badge: "STUDIO PICK", image: "https://images.unsplash.com/photo-1674390521253-79caf82d0ceb?auto=format&fit=crop&w=900&q=85", desc: "Hand-glazed stoneware, 14cm. Perfect for a single stem or dried grass.", size: "14cm", material: "Stoneware" },
    { id: "chalk-moon-vase", name: "Chalk Moon Vase", category: "vases", price: 64, rating: 4.8, badge: "BESTSELLER", image: "https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=900&q=85", desc: "A round, chalky white vessel with a matte mineral glaze.", size: "22cm", material: "Stoneware" },
    { id: "peach-column-vase", name: "Peach Column Vase", category: "vases", price: 42, rating: 4.6, badge: "NEW", image: "https://images.unsplash.com/photo-1631125915902-d8abe9225ff2?auto=format&fit=crop&w=900&q=85", desc: "Tall and slender in soft peach clay.", size: "20cm", material: "Peach Clay" },
    { id: "citrus-bowl", name: "Citrus Fruit Bowl", category: "tableware", price: 36, rating: 4.7, badge: "FAVOURITE", image: "https://images.unsplash.com/photo-1612293905829-555c200ed7ed?auto=format&fit=crop&w=900&q=85", desc: "A simple handcrafted bowl for everyday table styling.", size: "28cm", material: "Ceramic" },
    { id: "stoneware-cup", name: "Stoneware Cup", category: "tableware", price: 24, rating: 4.7, badge: "", image: "https://images.unsplash.com/photo-1561890704-ece9173b7a24?auto=format&fit=crop&w=900&q=85", desc: "A handmade cup with a natural, tactile finish.", size: "300ml", material: "Stoneware" },
    { id: "citrus-tray", name: "Citrus Serving Tray", category: "tableware", price: 39, rating: 4.8, badge: "STUDIO PICK", image: "https://images.unsplash.com/photo-1793167396164-131d0810db38?auto=format&fit=crop&w=900&q=85", desc: "A warm-toned serving tray for little everyday rituals.", size: "32cm", material: "Ceramic" },
    { id: "linen-candle", name: "Linen Candle", category: "candles", price: 28, rating: 4.6, badge: "", image: "https://images.unsplash.com/photo-1669334388727-9a3437e12fa2?auto=format&fit=crop&w=900&q=85", desc: "A gentle, comforting scent for slow evenings.", size: "180g", material: "Soy Wax" },
    { id: "amber-candle", name: "Amber Glass Candle", category: "candles", price: 32, rating: 4.9, badge: "BESTSELLER", image: "https://images.unsplash.com/photo-1669334388727-9a3437e12fa2?auto=format&fit=crop&w=900&q=85", desc: "A warm candle in a timeless amber glass vessel.", size: "180g", material: "Soy Wax" },
    { id: "dried-orange", name: "Dried Orange Bundle", category: "botanicals", price: 18, rating: 4.7, badge: "NATURAL", image: "https://images.unsplash.com/photo-1771371000713-ee0dd2089f64?auto=format&fit=crop&w=900&q=85", desc: "Naturally dried citrus slices for a little seasonal colour.", size: "12 slices", material: "Dried Orange" },
    { id: "olive-stems", name: "Olive Stem Bundle", category: "botanicals", price: 22, rating: 4.8, badge: "", image: "https://images.unsplash.com/photo-1772146518546-315e5f80f706?auto=format&fit=crop&w=900&q=85", desc: "Soft green stems to bring a calm botanical touch indoors.", size: "38cm", material: "Preserved Olive" },
    { id: "morning-set", name: "Morning Set", category: "sets", price: 72, rating: 4.9, badge: "GIFT IDEA", image: "https://images.unsplash.com/photo-1793167396164-131d0810db38?auto=format&fit=crop&w=900&q=85", desc: "A thoughtful set made for slow and beautiful mornings.", size: "3-piece set", material: "Mixed Studio" },
    { id: "gift-set", name: "Slow Sunday Gift Set", category: "sets", price: 85, rating: 4.9, badge: "GIFT IDEA", image: "https://images.unsplash.com/photo-1631125915902-d8abe9225ff2?auto=format&fit=crop&w=900&q=85", desc: "A considered collection for someone special.", size: "4-piece set", material: "Mixed Studio" }
  ];
  window.CitraProducts = PRODUCTS;
  const $ = (s) => document.querySelector(s);
  const grid = $("#productGrid");
  if (!grid) return;
  const storageRead = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const state = { category: "all", search: "", sort: "featured", maxPrice: 100, wishlistOnly: false };
  const validCats = ["vases", "tableware", "candles", "botanicals", "sets"];
  const requested = new URLSearchParams(location.search).get("cat");
  if (validCats.includes(requested)) state.category = requested;
  function render() {
    const wishlist = storageRead("citraCoWishlist", []);
    const query = state.search.trim().toLowerCase();
    const items = PRODUCTS.filter(p => (state.category === "all" || p.category === state.category) && p.price <= state.maxPrice && (!state.wishlistOnly || wishlist.includes(p.id)) && `${p.name} ${p.category} ${p.desc}`.toLowerCase().includes(query));
    if (state.sort === "price-low") items.sort((a,b) => a.price-b.price);
    if (state.sort === "price-high") items.sort((a,b) => b.price-a.price);
    if (state.sort === "name") items.sort((a,b) => a.name.localeCompare(b.name));
    $("#resultCount").textContent = `${items.length} OF ${PRODUCTS.length} PIECES`;
    $("#wishlistCount").textContent = wishlist.length;
    $("#priceValue").textContent = `$${state.maxPrice}`;
    $("#categoryButtons").querySelectorAll("[data-category]").forEach(b => b.classList.toggle("active", b.dataset.category === state.category));
    grid.innerHTML = items.length ? items.map(p => `<article class="product-card"><div class="product-image-wrap"><img class="product-photo" src="${p.image}" alt="${escapeHTML(p.name)}" loading="lazy" onerror="this.onerror=null;this.src='images/products/${p.id}.jpg'">${p.badge ? `<span class="product-badge">${escapeHTML(p.badge)}</span>` : ""}<button class="wishlist-button ${wishlist.includes(p.id) ? "is-wished" : ""}" data-wish="${p.id}" aria-label="Toggle ${escapeHTML(p.name)} wishlist">${wishlist.includes(p.id) ? "♥" : "♡"}</button></div><div class="product-info"><div class="product-meta"><span>${p.category.toUpperCase()}</span><span>★ ${p.rating}</span></div><h3>${escapeHTML(p.name)}</h3><p class="product-description">${escapeHTML(p.desc)}</p><div class="product-bottom"><strong class="product-price">$${p.price.toFixed(2)}</strong><div class="product-actions"><button class="view-button" data-view="${p.id}">VIEW</button><button class="add-button" data-add="${p.id}">ADD TO BAG</button></div></div></div></article>`).join("") : `<p class="empty-products">No products found. Try changing your filters.</p>`;
  }
  $("#categoryButtons").addEventListener("click", e => { const b=e.target.closest("[data-category]"); if(b){state.category=b.dataset.category;render();} });
  $("#searchInput").addEventListener("input", e => {state.search=e.target.value;render();});
  $("#sortFilter").addEventListener("change", e => {state.sort=e.target.value;render();});
  $("#priceRange").addEventListener("input", e => {state.maxPrice=Number(e.target.value);render();});
  $("#wishlistOnly").addEventListener("change", e => {state.wishlistOnly=e.target.checked;render();});
  grid.addEventListener("click", e => {
    const wish=e.target.closest("[data-wish]"), add=e.target.closest("[data-add]"), view=e.target.closest("[data-view]");
    if(wish){const list=storageRead("citraCoWishlist",[]);const next=list.includes(wish.dataset.wish)?list.filter(id=>id!==wish.dataset.wish):[...list,wish.dataset.wish];localStorage.setItem("citraCoWishlist",JSON.stringify(next));render();}
    if(add) window.CitraCo?.addToBag(add.dataset.add);
    if(view) openQuickView(view.dataset.view);
  });
  function openQuickView(id){const p=PRODUCTS.find(item=>item.id===id), overlay=$("#quickViewOverlay"), content=$("#quickViewContent");if(!p||!overlay||!content)return;content.innerHTML=`<img src="${p.image}" alt="${escapeHTML(p.name)}" onerror="this.onerror=null;this.src='images/products/${p.id}.jpg'"><div class="quick-view-details"><span class="eyebrow">${p.category.toUpperCase()} · ★ ${p.rating}</span><h2>${escapeHTML(p.name)}</h2><p>${escapeHTML(p.desc)}</p><p>SIZE: ${p.size}<br>MATERIAL: ${p.material}</p><strong>$${p.price.toFixed(2)}</strong><button class="add-button" data-quick-add="${p.id}">ADD TO BAG</button></div>`;overlay.classList.add("open");overlay.setAttribute("aria-hidden","false");}
  function closeQuickView(){const overlay=$("#quickViewOverlay");overlay?.classList.remove("open");overlay?.setAttribute("aria-hidden","true");}
  $("#closeQuickView")?.addEventListener("click",closeQuickView);
  $("#quickViewOverlay")?.addEventListener("click",e=>{if(e.target.id==="quickViewOverlay")closeQuickView();});
  $("#quickViewContent")?.addEventListener("click",e=>{const b=e.target.closest("[data-quick-add]");if(b){window.CitraCo?.addToBag(b.dataset.quickAdd);closeQuickView();}});
  $("#clearFilters")?.addEventListener("click",()=>{state.category="all";state.search="";state.sort="featured";state.maxPrice=100;state.wishlistOnly=false;$("#searchInput").value="";$("#sortFilter").value="featured";$("#priceRange").value="100";$("#wishlistOnly").checked=false;render();});
  render();
})();
