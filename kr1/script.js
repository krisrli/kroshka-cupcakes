"use strict";
const products = [
  { id: "berry", name: "Малиновое облако", price: 240 },
  { id: "choco", name: "Шоколадная любовь", price: 260 },
  { id: "vanilla", name: "Ванильная нежность", price: 220 },
  { id: "pistachio", name: "Фисташковый поцелуй", price: 290 },
  { id: "cherry", name: "Вишнёвый бархат", price: 270 },
  { id: "caramel", name: "Солёная карамель", price: 250 },
];
const rub = (n) => new Intl.NumberFormat("ru-RU").format(n) + " ₽";
let cart = {};
try {
  const data = JSON.parse(localStorage.getItem("kroshka-cart") || "{}");
  for (const p of products) {
    if (Number.isInteger(data[p.id]) && data[p.id] > 0)
      cart[p.id] = Math.min(data[p.id], 100);
  }
} catch {}
const totalCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const saveCart = () => {
  try {
    localStorage.setItem("kroshka-cart", JSON.stringify(cart));
  } catch {}
  renderCart();
  renderOrder();
};
let toastTimer;
function toast(message) {
  const el = document.querySelector(".toast");
  el.textContent = message;
  el.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("visible"), 2400);
}
function renderCart() {
  document
    .querySelectorAll("[data-cart-count]")
    .forEach((x) => (x.textContent = totalCount()));
  const list = document.getElementById("cart-items");
  if (!list) return;
  list.replaceChildren();
  for (const p of products) {
    if (!cart[p.id]) continue;
    const el = document.createElement("div");
    el.className = "cart-item";
    el.innerHTML = `<img src="images/${p.id}.svg" alt=""><div><p>${p.name}</p><div class="cart-controls"><button data-delta="-1" data-id="${p.id}" aria-label="Убрать один: ${p.name}">−</button><span>${cart[p.id]}</span><button data-delta="1" data-id="${p.id}" aria-label="Добавить один: ${p.name}">+</button><button data-remove="${p.id}" aria-label="Удалить: ${p.name}">×</button></div></div><span class="cart-price">${rub(p.price * cart[p.id])}</span>`;
    list.append(el);
  }
  if (!totalCount())
    list.innerHTML =
      '<p>Пока пусто. Самое время выбрать любимый вкус.</p><a class="text-link" href="catalog.html">Посмотреть капкейки</a>';
  document.getElementById("cart-total").textContent = totalCount()
    ? "Итого: " +
      rub(products.reduce((sum, p) => sum + p.price * (cart[p.id] || 0), 0))
    : "";
  document.getElementById("checkout-link").hidden = !totalCount();
}
document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  if (add) {
    const id = add.dataset.add;
    cart[id] = Math.min((cart[id] || 0) + 1, 100);
    saveCart();
    toast("Капкейк в вашей коробочке");
  }
  const delta = e.target.closest("[data-delta]");
  if (delta) {
    const id = delta.dataset.id;
    cart[id] = Math.max(
      0,
      Math.min(100, (cart[id] || 0) + Number(delta.dataset.delta)),
    );
    if (!cart[id]) delete cart[id];
    saveCart();
  }
  const remove = e.target.closest("[data-remove]");
  if (remove) {
    delete cart[remove.dataset.remove];
    saveCart();
  }
  if (e.target.closest("[data-open-cart]"))
    document.getElementById("cart-dialog").showModal();
  if (e.target.closest("[data-close-cart]"))
    document.getElementById("cart-dialog").close();
});
const dialog = document.getElementById("cart-dialog");
dialog?.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  }
});
let activeFilter = "Все вкусы";
document.querySelectorAll("[data-filter]").forEach((b) =>
  b.addEventListener("click", () => {
    activeFilter = b.dataset.filter;
    document
      .querySelectorAll("[data-filter]")
      .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    filterProducts();
  }),
);
function filterProducts() {
  const cards = [...document.querySelectorAll("#catalog-grid .product")];
  for (const el of cards)
    el.hidden =
      activeFilter !== "Все вкусы" && el.dataset.category !== activeFilter;
  const mode = document.getElementById("sort")?.value;
  cards.sort((a, b) =>
    mode === "asc"
      ? Number(a.dataset.price) - Number(b.dataset.price)
      : mode === "desc"
        ? Number(b.dataset.price) - Number(a.dataset.price)
        : products.findIndex(
            (p) => p.id === a.querySelector("[data-add]").dataset.add,
          ) -
          products.findIndex(
            (p) => p.id === b.querySelector("[data-add]").dataset.add,
          ),
  );
  cards.forEach((el) => document.getElementById("catalog-grid").append(el));
  document.getElementById("product-count").textContent =
    "Показано вкусов: " + cards.filter((el) => !el.hidden).length;
}
document.getElementById("sort")?.addEventListener("change", filterProducts);
const today = new Date();
const dateString = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");
document.querySelectorAll("[data-today]").forEach((el) => {
  el.value = dateString;
  if (el.name === "celebration_date") el.min = dateString;
});
const orderForm = document.getElementById("order-form");
let useCart = true;
if (orderForm) {
  const preset = Number(new URLSearchParams(location.search).get("set"));
  if ([2, 4, 6].includes(preset)) {
    document.getElementById("order-quantity").value = preset;
    document.getElementById("order-flavor").value = "vanilla";
    useCart = false;
  }
  orderForm.addEventListener("input", renderOrder);
  orderForm.addEventListener("change", renderOrder);
  document.getElementById("use-form-set").addEventListener("click", () => {
    useCart = false;
    renderOrder();
    toast("Набор рассчитан по полям формы");
  });
  orderForm.addEventListener("submit", () => {
    const selected = getOrderItems();
    document.getElementById("cart-field").value = JSON.stringify(
      selected.map(({ p, n }) => ({ flavor: p.name, quantity: n })),
    );
  });
}
function getOrderItems() {
  if (!orderForm) return [];
  if (useCart && totalCount())
    return products
      .filter((p) => cart[p.id])
      .map((p) => ({ p, n: cart[p.id] }));
  const p = products.find(
    (p) => p.id === document.getElementById("order-flavor").value,
  );
  const raw = Number(document.getElementById("order-quantity").value);
  const n = Number.isInteger(raw) && raw >= 1 && raw <= 100 ? raw : 0;
  return [{ p, n }];
}
function renderOrder() {
  if (!orderForm) return;
  const items = getOrderItems();
  let sum = items.reduce((a, { p, n }) => a + p.price * n, 0);
  const gift = document.getElementById("gift-wrap").checked;
  const delivery =
    orderForm.querySelector("[name=delivery]:checked").value === "courier";
  document.getElementById("order-lines").innerHTML =
    items
      .map(
        ({ p, n }) =>
          `<div class="order-line"><span>${p.name} × ${n}</span><strong>${rub(p.price * n)}</strong></div>`,
      )
      .join("") +
    (gift
      ? '<div class="order-line"><span>Подарочная лента</span><strong>150 ₽</strong></div>'
      : "") +
    (delivery
      ? '<div class="order-line"><span>Курьер</span><strong>350 ₽</strong></div>'
      : "");
  sum += (gift ? 150 : 0) + (delivery ? 350 : 0);
  document.getElementById("order-total").textContent = "Итого: " + rub(sum);
  document.getElementById("total-field").value = sum;
  document.getElementById("order-flavor").disabled =
    useCart && totalCount() > 0;
  document.getElementById("order-quantity").disabled =
    useCart && totalCount() > 0;
}
document.getElementById("read-dom")?.addEventListener("click", () => {
  document.getElementById("dom-output").textContent = [
    "passport-surname",
    "passport-name",
    "passport-year",
  ]
    .map((id) => document.getElementById(id).innerText)
    .join("\n");
});
let latin = false;
document.getElementById("toggle-latin")?.addEventListener("click", (e) => {
  latin = !latin;
  const data = latin
    ? ["Rumyantseva", "Kristina", "MMVII"]
    : ["Румянцева", "Кристина", "2007"];
  ["passport-surname", "passport-name", "passport-year"].forEach(
    (id, i) => (document.getElementById(id).textContent = data[i]),
  );
  document.getElementById("dom-output").textContent = data.join(" · ");
  e.target.textContent = latin ? "Вернуть кириллицу" : "Перевести на латиницу";
});
function rectangleFits(a, b, c, d) {
  if (![a, b, c, d].every((v) => Number.isFinite(v) && v > 0)) return null;
  return (a <= c && b <= d) || (b <= c && a <= d);
}
const algorithmForm = document.getElementById("algorithm-form");
function calculate() {
  const values = ["a", "b", "c", "d"].map((s) => {
    const el = document.getElementById("side-" + s);
    return el.value.trim() === "" ? NaN : Number(el.value);
  });
  const fits = rectangleFits(...values);
  const result =
    fits === null
      ? "Введите четыре положительных конечных числа."
      : fits
        ? "Да, прямоугольник помещается" +
          (values[0] <= values[2] && values[1] <= values[3]
            ? " без поворота."
            : " с поворотом на 90°.")
        : "Нет, прямоугольник не помещается.";
  document.getElementById("algorithm-result").textContent = result;
  document.getElementById("algorithm-hidden").value =
    fits === null ? "" : result;
  document.getElementById("send-algorithm").disabled = fits === null;
  return fits !== null;
}
document.getElementById("calculate")?.addEventListener("click", calculate);
algorithmForm?.addEventListener("input", () => {
  document.getElementById("send-algorithm").disabled = true;
  document.getElementById("algorithm-hidden").value = "";
  document.getElementById("algorithm-result").textContent =
    "Размеры изменились. Выполните расчёт ещё раз.";
});
algorithmForm?.addEventListener("submit", (e) => {
  if (!calculate()) e.preventDefault();
});
if (document.getElementById("large-photo")) {
  const id = new URLSearchParams(location.search).get("flavor");
  const p = products.find((p) => p.id === id) || products[0];
  document.getElementById("photo-title").textContent = p.name;
  document.getElementById("large-photo").src = "images/" + p.id + ".svg";
  document.getElementById("large-photo").alt =
    "Иллюстрация капкейка «" + p.name + "»";
  document.getElementById("photo-description").textContent =
    p.name + " · " + rub(p.price) + " · Иллюстрация капкейка";
}
renderCart();
renderOrder();
