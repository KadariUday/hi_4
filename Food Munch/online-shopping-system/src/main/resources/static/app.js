const state = {
  products: [],
  category: "All",
  search: "",
  cart: readCart()
};
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("goodsGatherCart") || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).filter(([id, quantity]) =>
      /^\d+$/.test(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= 50
    ));
  } catch (error) {
    console.warn("Saved bag could not be read; starting with an empty bag.", error);
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem("goodsGatherCart", JSON.stringify(state.cart));
  } catch (error) {
    console.warn("Bag changes will not persist in this browser.", error);
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function categories() {
  return ["All", ...new Set(state.products.map((product) => product.category))];
}

function renderCategories() {
  document.getElementById("categoryTabs").innerHTML = categories().map((category) => `
    <button class="category-tab${state.category === category ? " active" : ""}" type="button"
      data-category="${escapeHtml(category)}" aria-pressed="${state.category === category}">${escapeHtml(category)}</button>
  `).join("");
}

function filteredProducts() {
  const search = state.search.toLowerCase();
  return state.products.filter((product) =>
    (state.category === "All" || product.category === state.category) &&
    `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(search)
  );
}

function renderProducts() {
  const products = filteredProducts();
  document.getElementById("catalogStatus").textContent = `${products.length} ${products.length === 1 ? "good thing" : "good things"} to discover`;
  document.getElementById("emptyState").classList.toggle("d-none", products.length > 0);
  document.getElementById("productGrid").innerHTML = products.map((product, index) => {
    const stockText = product.stock === 0 ? "Out of stock" : product.stock <= 5 ? `Only ${product.stock} left` : "Ready to ship";
    return `
      <div class="col-6 col-lg-3">
        <article class="product-card">
          <div class="product-photo">
            <img src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(product.name)}" loading="${index < 4 ? "eager" : "lazy"}">
            ${index === 0 ? '<span class="product-tag">Shop favorite</span>' : ""}
          </div>
          <div class="product-info">
            <div class="product-title-line"><h3>${escapeHtml(product.name)}</h3><span class="product-price">${currency.format(product.price)}</span></div>
            <p class="product-description">${escapeHtml(product.description)}</p>
            <div class="product-actions"><span class="stock-note${product.stock > 0 && product.stock <= 5 ? " low" : ""}">${stockText}</span>
              <button class="add-button" type="button" data-add="${product.id}" ${product.stock < 1 ? "disabled" : ""} aria-label="Add ${escapeHtml(product.name)} to bag">＋ Add</button>
            </div>
          </div>
        </article>
      </div>`;
  }).join("");
}

function cartProducts() {
  return state.products.filter((product) => Number(state.cart[product.id]) > 0);
}

function renderCart() {
  const entries = cartProducts();
  const count = Object.values(state.cart).reduce((total, quantity) => total + quantity, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("panelCartCount").textContent = count;
  document.getElementById("cartEmpty").classList.toggle("d-none", entries.length > 0);
  document.getElementById("cartBottom").classList.toggle("d-none", entries.length === 0);
  document.getElementById("cartLines").innerHTML = entries.map((product) => `
    <div class="cart-line">
      <img src="${escapeHtml(product.imageUrl)}" alt="">
      <div><h3>${escapeHtml(product.name)}</h3><strong>${currency.format(product.price * state.cart[product.id])}</strong>
        <div class="quantity-control" aria-label="${escapeHtml(product.name)} quantity">
          <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Remove one">−</button>
          <span>${state.cart[product.id]}</span>
          <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Add one">+</button>
        </div>
      </div>
      <button class="remove-button" type="button" data-remove="${product.id}" aria-label="Remove ${escapeHtml(product.name)} from bag">×</button>
    </div>`).join("");
  const subtotal = entries.reduce((total, product) => total + product.price * state.cart[product.id], 0);
  document.getElementById("cartSubtotal").textContent = currency.format(subtotal);
  document.getElementById("checkoutTotal").textContent = currency.format(subtotal);
  saveCart();
}

function showToast(message) {
  document.getElementById("toastText").textContent = message;
  bootstrap.Toast.getOrCreateInstance(document.getElementById("appToast"), { delay: 2500 }).show();
}

async function loadProducts() {
  const grid = document.getElementById("productGrid");
  grid.innerHTML = '<div class="col-12 py-5 text-center text-secondary">Finding the good things…</div>';
  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error(`Catalog request failed (${response.status}).`);
    state.products = await response.json();
    const validIds = new Set(state.products.map((product) => String(product.id)));
    state.cart = Object.fromEntries(Object.entries(state.cart).filter(([id]) => validIds.has(id)));
    renderCategories();
    renderProducts();
    renderCart();
  } catch (error) {
    console.error("Could not load products.", error);
    grid.innerHTML = `<div class="col-12 py-5 text-center text-secondary">We couldn't load the shop. Check that the server and database are running, then <button class="underlined-link" id="retryProducts" type="button">try again</button>.</div>`;
    document.getElementById("retryProducts").addEventListener("click", loadProducts);
  }
}

document.getElementById("categoryTabs").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  renderCategories();
  renderProducts();
});

document.getElementById("productSearch").addEventListener("input", (event) => {
  state.search = event.target.value.trim();
  renderProducts();
});

document.getElementById("productGrid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const id = button.dataset.add;
  const product = state.products.find((item) => String(item.id) === id);
  if (!product || product.stock <= (state.cart[id] || 0)) {
    showToast("That item is currently unavailable.");
    return;
  }
  state.cart[id] = Math.min(50, (state.cart[id] || 0) + 1);
  renderCart();
  showToast(`${product.name} added to your bag.`);
});

document.getElementById("cartLines").addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  if (quantityButton) {
    const id = quantityButton.dataset.quantity;
    const product = state.products.find((item) => String(item.id) === id);
    const next = (state.cart[id] || 0) + Number(quantityButton.dataset.change);
    if (next <= 0) delete state.cart[id];
    else if (product && next <= product.stock && next <= 50) state.cart[id] = next;
    else showToast(`Only ${product?.stock ?? 0} available.`);
    renderCart();
    return;
  }
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    delete state.cart[removeButton.dataset.remove];
    renderCart();
  }
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  document.getElementById("checkoutTotal").textContent = document.getElementById("cartSubtotal").textContent;
  bootstrap.Offcanvas.getInstance(document.getElementById("cartPanel"))?.hide();
  bootstrap.Modal.getOrCreateInstance(document.getElementById("checkoutModal")).show();
});

document.getElementById("checkoutForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.checkValidity()) {
    form.classList.add("was-validated");
    form.querySelector(":invalid")?.focus();
    return;
  }
  const submitButton = document.getElementById("submitOrder");
  submitButton.disabled = true;
  submitButton.textContent = "Placing your order…";
  const payload = {
    customerName: document.getElementById("customerName").value.trim(),
    email: document.getElementById("customerEmail").value.trim(),
    shippingAddress: document.getElementById("shippingAddress").value.trim(),
    items: cartProducts().map((product) => ({ productId: product.id, quantity: state.cart[product.id] }))
  };
  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "We couldn't place that order.");
    state.cart = {};
    renderCart();
    renderProducts();
    form.classList.add("d-none");
    document.getElementById("confirmationText").textContent =
      `Order #${result.id} is in. A confirmation for ${currency.format(result.total)} will be on its way to ${result.email}.`;
    const confirmation = document.getElementById("orderConfirmation");
    confirmation.classList.remove("d-none");
    confirmation.focus();
    showToast(`Order #${result.id} placed.`);
  } catch (error) {
    showToast(error.message);
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Place my order <span aria-hidden="true">→</span>';
  }
});

document.getElementById("checkoutModal").addEventListener("hidden.bs.modal", () => {
  const form = document.getElementById("checkoutForm");
  form.reset();
  form.classList.remove("was-validated", "d-none");
  document.getElementById("orderConfirmation").classList.add("d-none");
});

document.getElementById("newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  document.getElementById("newsletterStatus").textContent = "Thanks for stopping by. Newsletter signup isn't connected in this demo.";
  event.currentTarget.reset();
});

document.getElementById("year").textContent = new Date().getFullYear();
loadProducts();
