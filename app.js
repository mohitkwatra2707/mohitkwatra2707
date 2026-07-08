/* ============================================================
   QuickBite — food delivery front-end
   Pure vanilla JS. Cart is persisted in localStorage.
   ============================================================ */

// ---------- MENU DATA ----------
const CATEGORIES = [
  { id: "all",     label: "All",         emoji: "🍽️" },
  { id: "burgers", label: "Burgers",     emoji: "🍔" },
  { id: "pizza",   label: "Pizza",       emoji: "🍕" },
  { id: "sushi",   label: "Sushi",       emoji: "🍣" },
  { id: "asian",   label: "Asian",       emoji: "🍜" },
  { id: "healthy", label: "Healthy",     emoji: "🥗" },
  { id: "dessert", label: "Desserts",    emoji: "🍰" },
  { id: "drinks",  label: "Drinks",      emoji: "🥤" },
];

const DISHES = [
  { id: 1,  name: "Classic Cheeseburger", restaurant: "Burger Barn",    cat: "burgers", price: 9.99,  rating: 4.7, emoji: "🍔", bg: "#ffe8d6", badge: "Bestseller", desc: "Juicy beef patty, melted cheddar, lettuce & house sauce." },
  { id: 2,  name: "Double Bacon Burger",  restaurant: "Burger Barn",    cat: "burgers", price: 12.49, rating: 4.8, emoji: "🍔", bg: "#ffe0cc", desc: "Two patties, crispy bacon, caramelised onions." },
  { id: 3,  name: "Margherita Pizza",     restaurant: "Napoli Kitchen", cat: "pizza",   price: 11.50, rating: 4.6, emoji: "🍕", bg: "#ffe9d1", badge: "Popular", desc: "San Marzano tomato, fresh mozzarella, basil." },
  { id: 4,  name: "Pepperoni Pizza",      restaurant: "Napoli Kitchen", cat: "pizza",   price: 13.20, rating: 4.9, emoji: "🍕", bg: "#ffe3d1", desc: "Loaded with spicy pepperoni & extra cheese." },
  { id: 5,  name: "Salmon Nigiri Set",    restaurant: "Sakura Sushi",   cat: "sushi",   price: 15.90, rating: 4.8, emoji: "🍣", bg: "#e6f3ff", badge: "Fresh", desc: "8 pieces of premium salmon nigiri, wasabi & ginger." },
  { id: 6,  name: "California Roll",       restaurant: "Sakura Sushi",   cat: "sushi",   price: 10.75, rating: 4.5, emoji: "🍣", bg: "#e6f7f0", desc: "Crab, avocado & cucumber, sesame coated." },
  { id: 7,  name: "Chicken Ramen",        restaurant: "Noodle House",   cat: "asian",   price: 12.00, rating: 4.7, emoji: "🍜", bg: "#fff0d6", badge: "Warm", desc: "Rich broth, soft egg, noodles & tender chicken." },
  { id: 8,  name: "Pad Thai",             restaurant: "Bangkok Street", cat: "asian",   price: 11.25, rating: 4.6, emoji: "🍝", bg: "#ffeccb", desc: "Stir-fried rice noodles, peanuts, lime & shrimp." },
  { id: 9,  name: "Greek Salad Bowl",     restaurant: "Fresh & Green",  cat: "healthy", price: 8.90,  rating: 4.4, emoji: "🥗", bg: "#e9f7dd", badge: "Vegan", desc: "Crisp greens, feta, olives, cherry tomatoes." },
  { id: 10, name: "Avocado Toast",        restaurant: "Fresh & Green",  cat: "healthy", price: 7.50,  rating: 4.3, emoji: "🥑", bg: "#e5f5d5", desc: "Sourdough, smashed avocado, chilli flakes." },
  { id: 11, name: "Chocolate Lava Cake",  restaurant: "Sweet Tooth",    cat: "dessert", price: 6.75,  rating: 4.9, emoji: "🍰", bg: "#f3e0d8", badge: "Indulgent", desc: "Warm molten centre, vanilla ice cream." },
  { id: 12, name: "Strawberry Cheesecake",restaurant: "Sweet Tooth",    cat: "dessert", price: 6.20,  rating: 4.7, emoji: "🍰", bg: "#ffe1ea", desc: "Creamy New York style with strawberry glaze." },
  { id: 13, name: "Fresh Orange Juice",   restaurant: "Juice Bar",      cat: "drinks",  price: 4.50,  rating: 4.5, emoji: "🥤", bg: "#ffeecb", desc: "Cold-pressed, 100% pure oranges." },
  { id: 14, name: "Iced Caramel Latte",   restaurant: "Bean There",     cat: "drinks",  price: 5.25,  rating: 4.6, emoji: "🧋", bg: "#efe2d5", desc: "Espresso, milk & caramel over ice." },
  { id: 15, name: "Veggie Burger",        restaurant: "Fresh & Green",  cat: "burgers", price: 10.20, rating: 4.4, emoji: "🍔", bg: "#eaf6da", badge: "Vegan", desc: "Plant-based patty, avocado & vegan mayo." },
  { id: 16, name: "Spicy Tuna Roll",      restaurant: "Sakura Sushi",   cat: "sushi",   price: 12.40, rating: 4.7, emoji: "🍣", bg: "#ffe6e0", desc: "Fresh tuna, spicy mayo & scallions." },
];

const DELIVERY_FEE = 2.99;
const STORAGE_KEY = "quickbite_cart_v1";

// ---------- STATE ----------
let cart = loadCart();          // { [dishId]: quantity }
let activeCategory = "all";
let searchTerm = "";

// ---------- DOM ----------
const $ = (sel) => document.querySelector(sel);
const menuGrid   = $("#menuGrid");
const categoriesEl = $("#categories");
const cartItemsEl = $("#cartItems");
const money = (n) => "$" + n.toFixed(2);

// ---------- INIT ----------
document.addEventListener("DOMContentLoaded", () => {
  renderCategories();
  renderMenu();
  renderCart();
  wireEvents();
});

// ---------- CATEGORIES ----------
function renderCategories() {
  categoriesEl.innerHTML = CATEGORIES.map(c => `
    <button class="cat-chip ${c.id === activeCategory ? "active" : ""}" data-cat="${c.id}">
      <span>${c.emoji}</span>${c.label}
    </button>`).join("");
}

// ---------- MENU ----------
function filteredDishes() {
  const term = searchTerm.trim().toLowerCase();
  return DISHES.filter(d => {
    const matchCat = activeCategory === "all" || d.cat === activeCategory;
    const matchTerm = !term ||
      d.name.toLowerCase().includes(term) ||
      d.restaurant.toLowerCase().includes(term);
    return matchCat && matchTerm;
  });
}

function renderMenu() {
  const dishes = filteredDishes();
  $("#resultCount").textContent = `${dishes.length} dish${dishes.length === 1 ? "" : "es"}`;
  $("#emptyState").hidden = dishes.length !== 0;

  menuGrid.innerHTML = dishes.map(d => `
    <article class="dish-card">
      <div class="dish-thumb" style="background:${d.bg}">
        ${d.badge ? `<span class="dish-badge">${d.badge}</span>` : ""}
        <span class="dish-rating">⭐ ${d.rating}</span>
        <span>${d.emoji}</span>
      </div>
      <div class="dish-body">
        <div class="dish-name">${d.name}</div>
        <div class="dish-rest">🏪 ${d.restaurant}</div>
        <div class="dish-desc">${d.desc}</div>
        <div class="dish-foot">
          <span class="dish-price">${money(d.price)}</span>
          <button class="add-btn" data-add="${d.id}">＋ Add</button>
        </div>
      </div>
    </article>`).join("");
}

// ---------- CART LOGIC ----------
function loadCart() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
  catch { return {}; }
}
function saveCart() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch {}
}
function dishById(id) { return DISHES.find(d => d.id === Number(id)); }

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
  const d = dishById(id);
  showToast(`Added ${d.name} to cart 🛒`);
  bumpCartBtn();
}
function changeQty(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}
function removeFromCart(id) {
  delete cart[id];
  saveCart();
  renderCart();
}
function cartEntries() {
  return Object.keys(cart).map(id => ({ dish: dishById(id), qty: cart[id] })).filter(e => e.dish);
}
function cartCount() { return Object.values(cart).reduce((a, b) => a + b, 0); }
function cartSubtotal() { return cartEntries().reduce((sum, e) => sum + e.dish.price * e.qty, 0); }

function renderCart() {
  const entries = cartEntries();
  const count = cartCount();

  $("#cartCount").textContent = count;
  $("#cartCount").style.display = count ? "grid" : "none";

  const isEmpty = entries.length === 0;
  $("#cartEmpty").hidden = !isEmpty;
  $("#cartFooter").hidden = isEmpty;
  cartItemsEl.style.display = isEmpty ? "none" : "block";

  cartItemsEl.innerHTML = entries.map(({ dish, qty }) => `
    <div class="cart-row">
      <div class="cart-row-thumb" style="background:${dish.bg}">${dish.emoji}</div>
      <div class="cart-row-info">
        <div class="cart-row-name">${dish.name}</div>
        <div class="cart-row-price">${money(dish.price)} each</div>
        <button class="cart-row-remove" data-remove="${dish.id}">Remove</button>
      </div>
      <div class="qty">
        <button data-dec="${dish.id}" aria-label="Decrease">−</button>
        <span>${qty}</span>
        <button data-inc="${dish.id}" aria-label="Increase">＋</button>
      </div>
    </div>`).join("");

  const subtotal = cartSubtotal();
  $("#subtotal").textContent = money(subtotal);
  $("#deliveryFee").textContent = money(DELIVERY_FEE);
  $("#total").textContent = money(subtotal + DELIVERY_FEE);
  $("#modalTotal").textContent = money(subtotal + DELIVERY_FEE);
}

// ---------- DRAWER ----------
function openCart() {
  $("#cartDrawer").classList.add("open");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
  $("#drawerOverlay").hidden = false;
}
function closeCart() {
  $("#cartDrawer").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  $("#drawerOverlay").hidden = true;
}

// ---------- CHECKOUT ----------
function openCheckout() {
  if (cartCount() === 0) { showToast("Your cart is empty 🛒"); return; }
  closeCart();
  $("#checkoutStep").hidden = false;
  $("#successStep").hidden = true;
  $("#checkoutModal").hidden = false;
}
function closeCheckout() { $("#checkoutModal").hidden = true; }

function handleCheckoutSubmit(e) {
  e.preventDefault();
  const form = e.target;
  let valid = true;
  form.querySelectorAll("input[required]").forEach(input => {
    const ok = input.value.trim() !== "";
    input.classList.toggle("invalid", !ok);
    if (!ok) valid = false;
  });
  if (!valid) { showToast("Please fill in all required fields"); return; }

  const name = form.name.value.trim();
  $("#successName").textContent = name.split(" ")[0] || "friend";

  // "Place" the order
  cart = {};
  saveCart();
  renderCart();

  $("#checkoutStep").hidden = true;
  $("#successStep").hidden = false;
  form.reset();
}

// ---------- HELPERS ----------
let toastTimer;
function showToast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  requestAnimationFrame(() => t.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => (t.hidden = true), 250);
  }, 2200);
}
function bumpCartBtn() {
  const btn = $("#cartToggle");
  btn.style.transform = "scale(1.2)";
  setTimeout(() => (btn.style.transform = ""), 160);
}

// ---------- EVENT WIRING (delegation) ----------
function wireEvents() {
  // categories
  categoriesEl.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-cat]");
    if (!chip) return;
    activeCategory = chip.dataset.cat;
    renderCategories();
    renderMenu();
  });

  // menu add buttons
  menuGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (btn) addToCart(btn.dataset.add);
  });

  // cart item controls
  cartItemsEl.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]");
    const dec = e.target.closest("[data-dec]");
    const rem = e.target.closest("[data-remove]");
    if (inc) changeQty(inc.dataset.inc, +1);
    if (dec) changeQty(dec.dataset.dec, -1);
    if (rem) removeFromCart(rem.dataset.remove);
  });

  // search
  $("#searchInput").addEventListener("input", (e) => {
    searchTerm = e.target.value;
    renderMenu();
  });

  // drawer open/close
  $("#cartToggle").addEventListener("click", openCart);
  $("#cartClose").addEventListener("click", closeCart);
  $("#drawerOverlay").addEventListener("click", closeCart);

  // checkout
  $("#checkoutBtn").addEventListener("click", openCheckout);
  $("#checkoutClose").addEventListener("click", closeCheckout);
  $("#checkoutModal").addEventListener("click", (e) => {
    if (e.target.id === "checkoutModal") closeCheckout();
  });
  $("#checkoutForm").addEventListener("submit", handleCheckoutSubmit);
  $("#successClose").addEventListener("click", closeCheckout);

  // escape closes overlays
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeCart(); closeCheckout(); }
  });
}
