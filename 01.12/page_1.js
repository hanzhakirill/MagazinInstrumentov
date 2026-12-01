document.addEventListener('DOMContentLoaded', () => {
    // --- 1. ФИЛЬТРАЦИЯ И ПОИСК ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('searchInput');
    const productCards = document.querySelectorAll('.product-card');

    let currentCategory = 'all';

    function filterProducts() {
        const searchText = searchInput.value.toLowerCase().trim();

        productCards.forEach(card => {
            const category = card.dataset.category;
            const title = card.querySelector('.product-title').textContent.toLowerCase();

            const matchesCategory = currentCategory === 'all' || category === currentCategory;
            const matchesSearch = title.includes(searchText);

            card.style.display = matchesCategory && matchesSearch ? 'flex' : 'none';
        });
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            filterProducts();
        });
    });

    searchInput?.addEventListener('input', filterProducts);

    // --- 2. КОРЗИНА ---
    // Загружаем сохранённую корзину из localStorage
    let cart = JSON.parse(localStorage.getItem('shop_cart')) || [];
    
    const cartModal = document.getElementById('cartModal');
    const openCartBtn = document.getElementById('openCartBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartCountEl = document.getElementById('cartCount');
    const cartTotalEl = document.getElementById('cartTotal');
    const toast = document.getElementById('toast');
    const orderForm = document.getElementById('orderForm');

    let toastTimer;

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
    }

    function saveCart() {
        localStorage.setItem('shop_cart', JSON.stringify(cart));
    }

    function updateCartUI() {
        saveCart();
        cartCountEl.textContent = cart.reduce((sum, item) => sum + item.qty, 0);

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">Корзина пока пуста</p>';
            cartTotalEl.textContent = '0 ₽';
            return;
        }

        let total = 0;
        cartItemsContainer.innerHTML = cart.map((item, index) => {
            const itemSum = item.price * item.qty;
            total += itemSum;
            return `
    <div class="cart-item">
        <div class="cart-item-info">
            <strong class="cart-item-title">${item.title}</strong>
            <small class="cart-item-price">${item.price.toLocaleString('ru-RU')} ₽ / шт.</small>
        </div>
        <div class="cart-item-actions">
            <div class="cart-qty-control">
                <button type="button" class="cart-qty-btn" data-action="dec" data-index="${index}">−</button>
                <span class="cart-qty-val">${item.qty}</span>
                <button type="button" class="cart-qty-btn" data-action="inc" data-index="${index}">+</button>
            </div>
            <strong class="cart-item-sum">${itemSum.toLocaleString('ru-RU')} ₽</strong>
            <button type="button" class="cart-item-remove" data-action="remove" data-index="${index}" title="Удалить">✕</button>
        </div>
    </div>
`;

        }).join('');

        cartTotalEl.textContent = total.toLocaleString('ru-RU') + ' ₽';
    }

    // Делегирование кликов внутри корзины (+, -, удалить)
    cartItemsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;

        const idx = Number(btn.dataset.index);
        const action = btn.dataset.action;

        if (action === 'inc') {
            cart[idx].qty += 1;
        } else if (action === 'dec') {
            cart[idx].qty > 1 ? (cart[idx].qty -= 1) : cart.splice(idx, 1);
        } else if (action === 'remove') {
            cart.splice(idx, 1);
        }

        updateCartUI();
    });

    // Открыть / закрыть модалку
    openCartBtn?.addEventListener('click', () => cartModal.classList.add('open'));
    closeCartBtn?.addEventListener('click', () => cartModal.classList.remove('open'));
    cartModal?.addEventListener('click', (e) => {
        if (e.target === cartModal) cartModal.classList.remove('open');
    });

    // Добавление товара
    document.querySelectorAll('.btn-buy').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            const title = card.querySelector('.product-title').textContent.trim();
            const priceText = card.querySelector('.product-price').textContent;
            const price = parseInt(priceText.replace(/\D/g, ''), 10) || 0;

            const existingItem = cart.find(item => item.title === title);
            if (existingItem) {
                existingItem.qty += 1;
            } else {
                cart.push({ title, price, qty: 1 });
            }

            updateCartUI();
            showToast(`«${title}» добавлен в корзину`);
        });
    });

    // Оформление заказа
    orderForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (cart.length === 0) {
            showToast('Сначала добавьте товары в корзину!');
            return;
        }
        cart = [];
        updateCartUI();
        orderForm.reset();
        cartModal.classList.remove('open');
        showToast('Спасибо! Заказ принят, менеджер скоро свяжется с вами.');
    });

    // Инициализация корзины при загрузке страницы
    updateCartUI();
});
