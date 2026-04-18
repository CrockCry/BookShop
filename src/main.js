import books from './data/books.json';

// --- STATE MANAGEMENT ---
let cart = JSON.parse(localStorage.getItem('bookshop-cart')) || [];

function saveCart() {
    localStorage.setItem('bookshop-cart', JSON.stringify(cart));
    updateCartUI();
}

// --- CART ACTIONS ---
function addToCart(productId) {
    const book = books.find(b => b.id == productId);
    if (!book) return;

    const existingItem = cart.find(item => item.id == productId);
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ ...book, qty: 1 });
    }
    
    saveCart();
    openCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id != productId);
    saveCart();
}

function updateQuantity(productId, delta) {
    const item = cart.find(item => item.id == productId);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
        }
    }
}

// --- UI UPDATES ---
function updateCartUI() {
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartCountHeader = document.getElementById('cart-count-header');
    const cartCountDrawer = document.getElementById('cart-count-drawer');
    const cartSubtotal = document.getElementById('cart-subtotal');

    if (!cartItemsContainer) return;

    // Counts
    const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
    if (cartCountHeader) cartCountHeader.innerText = totalQty;
    if (cartCountDrawer) cartCountDrawer.innerText = totalQty;

    // Items
    cartItemsContainer.innerHTML = '';
    let subtotal = 0;

    cart.forEach(item => {
        const itemPriceNum = parseFloat(item.price.replace('R$ ', '').replace(',', '.'));
        subtotal += itemPriceNum * item.qty;

        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <img src="${item.image}" alt="${item.title}" class="cart-item-img">
            <div class="cart-item-info">
                <h4 class="cart-item-title">${item.title}</h4>
                <p class="cart-item-price">${item.price}</p>
                <div class="cart-item-qty">
                    <button class="qty-btn" data-id="${item.id}" data-delta="-1">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
                </div>
            </div>
        `;
        cartItemsContainer.appendChild(itemEl);
    });

    if (cartSubtotal) cartSubtotal.innerText = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;

    // Re-attach listeners for qty buttons
    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.onclick = () => updateQuantity(btn.dataset.id, parseInt(btn.dataset.delta));
    });
}

function openCart() {
    document.getElementById('cart-drawer')?.classList.add('active');
    document.getElementById('cart-overlay')?.classList.add('active');
}

function closeCart() {
    document.getElementById('cart-drawer')?.classList.remove('active');
    document.getElementById('cart-overlay')?.classList.remove('active');
}

// --- SHARED RENDERING ---
function renderToGrid(gridId, bookList) {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    
    grid.innerHTML = '';
    bookList.forEach(book => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.onclick = () => window.location.href = `/produto.html?id=${book.id}`;
        card.innerHTML = `
            <div class="product-image-container">
                <img src="${book.image}" alt="${book.title}" loading="lazy">
            </div>
            <div class="product-info">
                <p class="product-category">${book.category}</p>
                <h3 class="product-title">${book.title}</h3>
                <p class="product-price">${book.price}</p>
            </div>
        `;
        grid.appendChild(card);
    });
}

// --- PAGE SPECIFIC INITIALIZATION ---

// 1. PRODUCT DETAIL PAGE
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

if (productId && document.body.classList.contains('product-page')) {
    const book = books.find(b => b.id == productId);
    if (book) {
        document.title = `${book.title} | BookShop`;
        document.getElementById('main-product-image').src = book.image;
        document.getElementById('interior-product-image').src = book.interior;
        document.getElementById('p-category').innerText = book.category;
        document.getElementById('p-title').innerText = book.title;
        document.getElementById('p-price').innerText = book.price;
        document.getElementById('p-desc').innerText = book.description;

        const specsList = document.getElementById('p-specs-list');
        for (const [key, val] of Object.entries(book.specs)) {
            const li = document.createElement('li');
            li.innerHTML = `<span>${key}</span><span>${val}</span>`;
            specsList.appendChild(li);
        }

        document.getElementById('add-btn').onclick = () => addToCart(book.id);
    }
}

// 2. HOME PAGE
if (document.getElementById('featured-grid')) {
    const featured = books.filter(b => b.featured).slice(0, 6);
    const newArrivals = [...books].reverse().slice(0, 6);
    renderToGrid('featured-grid', featured);
    renderToGrid('new-arrivals-grid', newArrivals);
}

// 3. COLLECTIONS PAGE
const collectionGrid = document.getElementById('book-grid');
if (collectionGrid) {
    const filterBtns = document.querySelectorAll('.filter-btn[data-category]');
    const sortSelect = document.getElementById('sort-select');
    let currentCategory = 'all';

    function filterAndSort() {
        let result = [...books];
        if (currentCategory !== 'all') {
            result = result.filter(book => book.category === currentCategory);
        }
        const sortVal = sortSelect.value;
        if (sortVal === 'price-asc') {
            result.sort((a, b) => parseFloat(a.price.replace('R$ ', '').replace(',', '.')) - parseFloat(b.price.replace('R$ ', '').replace(',', '.')));
        } else if (sortVal === 'price-desc') {
            result.sort((a, b) => parseFloat(b.price.replace('R$ ', '').replace(',', '.')) - parseFloat(a.price.replace('R$ ', '').replace(',', '.')));
        }
        renderToGrid('book-grid', result);
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            filterAndSort();
        });
    });

    sortSelect?.addEventListener('change', filterAndSort);
    renderToGrid('book-grid', books);
}

// --- GLOBAL EVENT LISTENERS ---
document.getElementById('cart-trigger')?.addEventListener('click', openCart);
document.getElementById('close-cart')?.addEventListener('click', closeCart);
document.getElementById('cart-overlay')?.addEventListener('click', closeCart);

// Initial Cart UI Sync
updateCartUI();

console.log('BookShop Initialized');
