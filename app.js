const restaurants = [
  { id: 1, name: 'Sushi Nova', cuisine: 'Japanese • 25 min', price: 18.5, image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=60' },
  { id: 2, name: 'Napoli Fire', cuisine: 'Pizza • 20 min', price: 15.0, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=60' },
  { id: 3, name: 'Green Bowl', cuisine: 'Healthy • 18 min', price: 12.25, image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?auto=format&fit=crop&w=900&q=60' },
  { id: 4, name: 'Burger Theory', cuisine: 'Burgers • 22 min', price: 14.5, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=60' }
];

const orderStates = ['Placed', 'Preparing', 'On the Way', 'Delivered'];
let orderIndex = 1;
let cart = JSON.parse(localStorage.getItem('quickbite-cart') || '[]');

const restaurantGrid = document.getElementById('restaurantGrid');
const template = document.getElementById('restaurantTemplate');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const stepsEl = document.getElementById('trackingSteps');
const advanceOrderBtn = document.getElementById('advanceOrderBtn');
const notifyBtn = document.getElementById('notifyBtn');
const offlineStatus = document.getElementById('offlineStatus');
const notificationPreview = document.getElementById('notificationPreview');

function renderRestaurants() {
  restaurants.forEach((restaurant) => {
    const node = template.content.cloneNode(true);
    node.querySelector('img').src = restaurant.image;
    node.querySelector('img').alt = restaurant.name;
    node.querySelector('h3').textContent = restaurant.name;
    node.querySelector('.meta').textContent = restaurant.cuisine;
    node.querySelector('.price').textContent = `$${restaurant.price.toFixed(2)} avg meal`;
    node.querySelector('.add-btn').addEventListener('click', () => addToCart(restaurant));
    restaurantGrid.appendChild(node);
  });
}

function addToCart(item) {
  cart.push(item);
  persistCart();
  renderCart();
}

function persistCart() {
  localStorage.setItem('quickbite-cart', JSON.stringify(cart));
}

function renderCart() {
  cartItems.innerHTML = '';
  cart.forEach((item, idx) => {
    const li = document.createElement('li');
    li.className = 'cart-item';
    li.innerHTML = `<span>${item.name}</span><button data-idx="${idx}" class="ghost-btn">$${item.price.toFixed(2)} ✕</button>`;
    cartItems.appendChild(li);
  });

  cartItems.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      cart.splice(Number(event.currentTarget.dataset.idx), 1);
      persistCart();
      renderCart();
    });
  });

  const total = cart.reduce((acc, item) => acc + item.price, 0);
  cartCount.textContent = String(cart.length);
  cartTotal.textContent = `$${total.toFixed(2)}`;
}

function renderTracking() {
  stepsEl.innerHTML = '';
  orderStates.forEach((state, idx) => {
    const step = document.createElement('div');
    step.className = `step ${idx <= orderIndex ? 'active' : ''}`;
    step.innerHTML = `<div class="dot"></div><span>${state}</span>`;
    stepsEl.appendChild(step);
  });
}

advanceOrderBtn.addEventListener('click', () => {
  orderIndex = (orderIndex + 1) % orderStates.length;
  renderTracking();
  notificationPreview.querySelector('p').textContent = `Order status: ${orderStates[orderIndex]}`;
});

checkoutBtn.addEventListener('click', () => {
  if (!cart.length) return;
  cart = [];
  persistCart();
  renderCart();
  orderIndex = 0;
  renderTracking();
  notificationPreview.querySelector('p').textContent = 'Order placed successfully!';
});

notifyBtn.addEventListener('click', async () => {
  if (!('Notification' in window)) {
    notificationPreview.querySelector('p').textContent = 'Notifications are not supported in this browser.';
    return;
  }

  const permission = await Notification.requestPermission();
  notificationPreview.querySelector('p').textContent =
    permission === 'granted' ? 'Notifications enabled.' : 'Notifications permission denied.';
});

function updateOnlineStatus() {
  const online = navigator.onLine;
  offlineStatus.textContent = online ? 'Online' : 'Offline';
  offlineStatus.classList.toggle('online', online);
  offlineStatus.classList.toggle('offline', !online);
}

window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
}

let deferredPrompt;
const installBtn = document.getElementById('installBtn');
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredPrompt = event;
  installBtn.hidden = false;
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  deferredPrompt = null;
  installBtn.hidden = true;
});

renderRestaurants();
renderCart();
renderTracking();
updateOnlineStatus();
