const menuItems = [
  { id: "garden-bowl", name: "The Garden Bowl", category: "Mains", price: 13.5, rating: "4.9", tag: "Guest favorite", description: "Roasted seasonal veggies, herby grains, creamy green tahini.", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80", alt: "Colorful garden bowl with fresh greens" },
  { id: "crispy-chicken", name: "Crispy Chicken Club", category: "Mains", price: 15, rating: "4.8", tag: "House special", description: "Buttermilk chicken, crunchy slaw, pickles, and lemon mayo.", image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=800&q=80", alt: "Crispy chicken sandwich with fresh toppings" },
  { id: "tomato-burrata", name: "Tomato & Burrata", category: "Starters", price: 11.5, rating: "4.9", tag: "Seasonal", description: "Juicy heirloom tomatoes, soft burrata, basil, toasted sourdough.", image: "https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=800&q=80", alt: "Fresh tomato and burrata salad" },
  { id: "truffle-fries", name: "Parmesan Truffle Fries", category: "Sides", price: 7, rating: "4.7", tag: "A little extra", description: "Golden fries, shaved parmesan, truffle, and fresh herbs.", image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80", alt: "Golden crispy fries served with herbs" },
  { id: "mushroom-toast", name: "Wild Mushroom Toast", category: "Starters", price: 10, rating: "4.8", tag: "Veggie favorite", description: "Garlicky mushrooms, whipped ricotta, thyme on grilled country bread.", image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80", alt: "Rustic mushroom toast" },
  { id: "lemon-pasta", name: "Lemon Garden Pasta", category: "Mains", price: 16, rating: "5.0", tag: "Made fresh", description: "Silky lemon cream, parmesan, cracked pepper, garden greens.", image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80", alt: "Fresh pasta with greens and parmesan" },
  { id: "berry-cake", name: "Berry Cloud Cake", category: "Sweets", price: 8, rating: "4.9", tag: "Worth saving room", description: "Vanilla sponge, whipped mascarpone, berries from the market.", image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=800&q=80", alt: "Berry layer cake topped with fresh fruit" },
  { id: "peach-lemonade", name: "Peachy Keen Lemonade", category: "Drinks", price: 5, rating: "4.8", tag: "House-made", description: "Fresh lemon, ripe peach, a splash of sparkle, lots of ice.", image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=80", alt: "Refreshing peach lemonade with citrus" }
];

const categories = ["All", ...new Set(menuItems.map((item) => item.category))];
let activeCategory = "All";
let cart = loadCart();
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("foodMunchCart") || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).filter(([id, quantity]) =>
      menuItems.some((item) => item.id === id) && Number.isInteger(quantity) && quantity > 0 && quantity < 100
    ));
  } catch (error) {
    console.warn("Saved cart could not be read; starting with an empty cart.", error);
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem("foodMunchCart", JSON.stringify(cart));
  } catch (error) {
    console.warn("Cart changes will not persist in this browser.", error);
  }
}

function renderCategories() {
  const container = document.getElementById("categoryFilters");
  container.innerHTML = categories.map((category) => `
    <button class="category-button${activeCategory === category ? " active" : ""}" type="button"
      aria-pressed="${activeCategory === category}" data-category="${category}">${category}</button>
  `).join("");
}

function renderMenu() {
  const query = document.getElementById("menuSearch").value.trim().toLowerCase();
  const results = menuItems.filter((item) =>
    (activeCategory === "All" || item.category === activeCategory) &&
    `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(query)
  );
  const grid = document.getElementById("menuGrid");
  grid.innerHTML = results.map((item) => `
    <div class="col-sm-6 col-lg-3">
      <article class="menu-card">
        <div class="menu-card-image">
          <img src="${item.image}" alt="${item.alt}" loading="lazy">
          <span class="menu-label">${item.tag}</span>
        </div>
        <div class="menu-card-content">
          <div class="menu-card-title-row"><h3>${item.name}</h3><span class="menu-price">${money.format(item.price)}</span></div>
          <p>${item.description}</p>
          <div class="menu-card-bottom"><span class="menu-rating" aria-label="${item.rating} out of 5 stars">★ ${item.rating} <span>· ${item.category}</span></span>
            <button class="add-button" type="button" data-add="${item.id}" aria-label="Add ${item.name} to your order"><span aria-hidden="true">＋</span> Add</button>
          </div>
        </div>
      </article>
    </div>
  `).join("");
  document.getElementById("emptyMenu").classList.toggle("d-none", results.length > 0);
}

function updateCart() {
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  document.getElementById("navCartCount").textContent = count;
  document.getElementById("panelCartCount").textContent = count;
  const cartItems = document.getElementById("cartItems");
  const entries = menuItems.filter((item) => cart[item.id]);
  cartItems.innerHTML = entries.map((item) => `
    <div class="cart-line">
      <img src="${item.image}" alt="">
      <div>
        <h3>${item.name}</h3><span class="cart-line-price">${money.format(item.price * cart[item.id])}</span>
        <div class="quantity-control" aria-label="${item.name} quantity">
          <button type="button" data-quantity="${item.id}" data-change="-1" aria-label="Remove one ${item.name}">−</button>
          <span>${cart[item.id]}</span>
          <button type="button" data-quantity="${item.id}" data-change="1" aria-label="Add one ${item.name}">+</button>
        </div>
      </div>
      <button type="button" class="remove-item" data-remove="${item.id}" aria-label="Remove ${item.name} from your order">×</button>
    </div>
  `).join("");
  const isEmpty = entries.length === 0;
  document.getElementById("cartEmpty").classList.toggle("d-none", !isEmpty);
  document.getElementById("cartSummary").classList.toggle("d-none", isEmpty);
  const subtotal = entries.reduce((sum, item) => sum + item.price * cart[item.id], 0);
  document.getElementById("cartSubtotal").textContent = money.format(subtotal);
  saveCart();
}

function showToast(itemName) {
  document.getElementById("toastMessage").textContent = `${itemName} added to your order`;
  bootstrap.Toast.getOrCreateInstance(document.getElementById("orderToast"), { delay: 2200 }).show();
}

document.getElementById("categoryFilters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderCategories();
  renderMenu();
});

document.getElementById("menuSearch").addEventListener("input", renderMenu);

document.getElementById("menuGrid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const item = menuItems.find((menuItem) => menuItem.id === button.dataset.add);
  if (!item) return;
  cart[item.id] = (cart[item.id] || 0) + 1;
  updateCart();
  showToast(item.name);
});

document.getElementById("cartItems").addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  if (quantityButton) {
    const id = quantityButton.dataset.quantity;
    cart[id] = (cart[id] || 0) + Number(quantityButton.dataset.change);
    if (cart[id] <= 0) delete cart[id];
    updateCart();
    return;
  }
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    delete cart[removeButton.dataset.remove];
    updateCart();
  }
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  const toast = document.getElementById("orderToast");
  document.getElementById("toastMessage").textContent = "Thanks! Online checkout isn't available in this demo.";
  bootstrap.Toast.getOrCreateInstance(toast, { delay: 3500 }).show();
});

const themeToggle = document.getElementById("themeToggle");
function setTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark-theme", isDark);
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  themeToggle.querySelector(".theme-icon").textContent = isDark ? "☀" : "☾";
  document.querySelector('meta[name="theme-color"]').setAttribute("content", isDark ? "#18221d" : "#fffaf4");
}
let savedTheme = "light";
try {
  savedTheme = localStorage.getItem("foodMunchTheme") || "light";
} catch (error) {
  console.warn("Theme preference could not be read.", error);
}
setTheme(savedTheme === "dark" ? "dark" : "light");
themeToggle.addEventListener("click", () => {
  const theme = document.body.classList.contains("dark-theme") ? "light" : "dark";
  setTheme(theme);
  try {
    localStorage.setItem("foodMunchTheme", theme);
  } catch (error) {
    console.warn("Theme preference will not persist in this browser.", error);
  }
});

const bookingDate = document.getElementById("bookingDate");
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
bookingDate.min = localToday;

document.getElementById("reservationForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const guestName = document.getElementById("guestName");
  guestName.setCustomValidity(guestName.value.trim().length < 2 ? "Please enter your name (at least 2 characters)." : "");
  bookingDate.setCustomValidity(bookingDate.value && bookingDate.value < localToday ? "Choose today or a future date." : "");
  if (!form.checkValidity()) {
    form.classList.add("was-validated");
    const firstInvalid = form.querySelector(":invalid");
    if (firstInvalid) firstInvalid.focus();
    return;
  }
  const formData = new FormData(form);
  const name = guestName.value.trim();
  document.getElementById("confirmationDetails").textContent =
    `Thanks, ${name}! Your table for ${formData.get("guests")} on ${new Date(`${formData.get("date")}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })} at ${formData.get("time")} is requested.`;
  form.classList.add("d-none");
  document.querySelector(".form-intro").classList.add("d-none");
  const confirmation = document.getElementById("reservationConfirmation");
  confirmation.classList.remove("d-none");
  confirmation.focus();
});

document.getElementById("newReservation").addEventListener("click", () => {
  const form = document.getElementById("reservationForm");
  form.reset();
  form.classList.remove("was-validated", "d-none");
  document.querySelector(".form-intro").classList.remove("d-none");
  document.getElementById("reservationConfirmation").classList.add("d-none");
  document.getElementById("guestName").focus();
});

document.getElementById("currentYear").textContent = new Date().getFullYear();
renderCategories();
renderMenu();
updateCart();
