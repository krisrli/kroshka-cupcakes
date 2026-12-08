"use strict";

const money = (value) => new Intl.NumberFormat("ru-RU").format(value) + " ₽";

function showProducts(container, products) {
  for (const product of products) {
    const column = document.createElement("article");
    column.className = "col";
    const card = document.createElement("div");
    card.className = "card h-100";
    const photo = document.createElement("img");
    photo.className = "card-img-top product-image";
    photo.src = product.image;
    photo.alt = "Капкейк «" + product.name + "»";
    photo.width = 600;
    photo.height = 500;
    photo.loading = "lazy";
    const body = document.createElement("div");
    body.className = "card-body d-flex flex-column align-items-start";
    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = product.name;
    const description = document.createElement("p");
    description.className = "card-text";
    description.textContent = product.desc;
    const price = document.createElement("p");
    price.className = "product-price mt-auto";
    price.textContent = money(product.price);
    const link = document.createElement("a");
    link.className = "btn btn-outline-primary";
    link.href = "order.html?product=" + encodeURIComponent(product.id);
    link.textContent = "В коробочку";
    body.append(title, description, price, link);
    card.append(photo, body);
    column.append(card);
    container.append(column);
  }
}

function setupOrder(products) {
  const form = document.getElementById("order-form");
  const productField = document.getElementById("product");
  const quantityField = document.getElementById("quantity");
  const total = document.getElementById("order-total");
  const totalField = document.getElementById("order-total-field");
  const send = form.querySelector("[type=submit]");
  const parameters = new URLSearchParams(window.location.search);
  const selectedProduct = parameters.get("product");
  if (products.some((product) => product.id === selectedProduct)) {
    productField.value = selectedProduct;
  }
  const selectedQuantity = Number(parameters.get("quantity"));
  if (
    Number.isInteger(selectedQuantity) &&
    selectedQuantity >= 1 &&
    selectedQuantity <= 100
  ) {
    quantityField.value = selectedQuantity;
  }

  function updatePrice() {
    const product = products.find((item) => item.id === productField.value);
    const quantity = Number(quantityField.value);
    if (
      !product ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    ) {
      total.textContent = "Укажите целое количество от 1 до 100.";
      totalField.value = "";
      send.disabled = true;
      return;
    }
    const delivery = form.elements.delivery.value === "courier" ? 350 : 0;
    const ribbon = document.getElementById("gift-wrap").checked ? 150 : 0;
    const sum = product.price * quantity + delivery + ribbon;
    total.textContent = "Итого: " + money(sum);
    totalField.value = sum;
    send.disabled = false;
  }

  form.addEventListener("input", updatePrice);
  form.addEventListener("change", updatePrice);
  form.addEventListener("reset", () => requestAnimationFrame(updatePrice));
  form.addEventListener("submit", updatePrice);
  updatePrice();
}

async function loadProducts() {
  const catalog = document.getElementById("classic-products");
  const order = document.getElementById("order-form");
  if (!catalog && !order) return;
  if (order) order.querySelector("[type=submit]").disabled = true;
  try {
    const response = await fetch("data/products.json");
    if (!response.ok) throw new Error("Не удалось прочитать каталог");
    const products = await response.json();
    if (catalog) {
      showProducts(
        catalog,
        products.filter((product) => product.category === "classics"),
      );
      showProducts(
        document.getElementById("special-products"),
        products.filter((product) => product.category === "special"),
      );
      document.getElementById("catalog-status").textContent =
        "В коллекции: " + products.length + " вкусов";
    }
    if (order) setupOrder(products);
  } catch {
    const message =
      "Не удалось загрузить каталог. Обновите страницу и попробуйте ещё раз.";
    const status =
      document.getElementById("catalog-status") ||
      document.getElementById("order-total");
    status.textContent = message;
  }
}

loadProducts();
