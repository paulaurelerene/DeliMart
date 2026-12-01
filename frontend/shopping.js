const shoppingKeys = {
    token: 'delimart_token',
    catalog: 'delimart_catalog',
    cart: 'delimart_local_cart'
};

function readShoppingData(key, fallback) {
    try {
        return JSON.parse(sessionStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

function startShoppingSession(token) {
    sessionStorage.removeItem(shoppingKeys.catalog);
    sessionStorage.removeItem(shoppingKeys.cart);
    sessionStorage.setItem(shoppingKeys.token, token);
}

function clearShoppingSession() {
    Object.values(shoppingKeys).forEach(key => sessionStorage.removeItem(key));
}

function stockLimit(product) {
    return Math.max(0, Math.floor(Number(product.Quantity) || 0));
}

function readLocalCart() {
    return readShoppingData(shoppingKeys.cart, {});
}

function cartQuantity(product) {
    return Math.max(0, Math.floor(Number(readLocalCart()[product.ProductID]) || 0));
}

function setLocalQuantity(product, quantity) {
    if (!sessionStorage.getItem(shoppingKeys.token)) return;
    const cart = readLocalCart();
    const amount = Math.max(0, Math.min(stockLimit(product), Math.floor(quantity) || 0));
    if (amount === 0) delete cart[product.ProductID];
    else cart[product.ProductID] = amount;
    sessionStorage.setItem(shoppingKeys.cart, JSON.stringify(cart));
}

async function loadShoppingCatalog() {
    const signedIn = Boolean(sessionStorage.getItem(shoppingKeys.token));
    const cached = readShoppingData(shoppingKeys.catalog, null);
    if (signedIn && Array.isArray(cached)) return cached;

    const products = await productfetch();
    if (signedIn) {
        sessionStorage.setItem(shoppingKeys.catalog, JSON.stringify(products));
        const previous = readLocalCart();
        const updated = {};
        products.forEach(product => {
            const quantity = Math.min(cartQuantity(product), stockLimit(product));
            if (quantity > 0) updated[product.ProductID] = quantity;
        });
        sessionStorage.setItem(shoppingKeys.cart, JSON.stringify(updated));
        if (Object.keys(previous).some(id => previous[id] !== updated[id])) {
            alert('Inventory changed. Cart quantities were adjusted to available stock.');
        }
    }
    return products;
}

function createLocalAddButton(product) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'add-to-cart';
    function refresh() {
        const stock = stockLimit(product);
        const quantity = cartQuantity(product);
        button.disabled = stock === 0 || quantity >= stock;
        button.textContent = stock === 0 ? 'Out of Stock'
            : quantity >= stock ? 'Maximum Quantity Reached'
            : quantity ? `Add to Cart (${quantity} added)` : 'Add to Cart';
    }
    button.addEventListener('click', () => {
        if (!sessionStorage.getItem(shoppingKeys.token)) {
            window.location.href = 'account.html';
            return;
        }
        setLocalQuantity(product, cartQuantity(product) + 1);
        refresh();
    });
    refresh();
    return button;
}

function cartMoney(cents) {
    return `$${(cents / 100).toFixed(2)}`;
}

function productCents(product) {
    return Math.round(Number(product.Price) * 100);
}

function cartElement(tag, className, content = '') {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = content;
    return element;
}

function localCartButton(text, className, action, disabled = false) {
    const button = cartElement('button', className, text);
    button.type = 'button';
    button.disabled = disabled;
    button.addEventListener('click', action);
    return button;
}

function initializeLocalCart() {
    const list = document.getElementById('cart-items');
    if (!list) return;
    const status = document.getElementById('cart-status');
    const signin = document.getElementById('cart-signin');
    const checkout = document.getElementById('checkout-button');
    const form = document.getElementById('checkout-form');
    const address = document.getElementById('shipping-address');
    const message = document.getElementById('checkout-status');
    let products = [];
    let reviewing = false;
    let submitting = false;
    let uncertain = sessionStorage.getItem('delimart_order_uncertain') === sessionStorage.getItem(shoppingKeys.token) && Boolean(sessionStorage.getItem(shoppingKeys.token));
    if (uncertain) message.textContent = 'A prior order could not be confirmed. Verify the order in the database before retrying.';

    function selectedProducts() {
        return products.filter(product => cartQuantity(product) > 0);
    }

    function render() {
        list.replaceChildren();
        const signedIn = Boolean(sessionStorage.getItem(shoppingKeys.token));
        signin.hidden = signedIn;
        const selected = signedIn ? selectedProducts() : [];
        let count = 0;
        let cents = 0;
        selected.forEach(product => {
            const quantity = cartQuantity(product);
            const subtotal = productCents(product) * quantity;
            count += quantity;
            cents += subtotal;
            const row = cartElement('article', 'cart-item');
            const image = cartElement('div', 'cart-item-image');
            image.append(createProductImage(product));
            const details = cartElement('div', 'cart-item-details');
            const name = cartElement('h3', '', product.ProductName);
            const price = cartElement('p', '', `${cartMoney(productCents(product))} / ${product.Unit || 'item'}`);
            const stock = cartElement('p', 'cart-stock', `${stockLimit(product)} available`);
            const controls = cartElement('div', 'quantity-controls');
            const change = amount => {
                setLocalQuantity(product, amount);
                reviewing = false;
                message.textContent = '';
                render();
            };
            const minus = localCartButton('−', 'quantity-button', () => change(quantity - 1), submitting || uncertain || quantity <= 1);
            minus.setAttribute('aria-label', `Decrease ${product.ProductName} quantity`);
            const plus = localCartButton('+', 'quantity-button', () => change(quantity + 1), submitting || uncertain || quantity >= stockLimit(product));
            plus.setAttribute('aria-label', `Increase ${product.ProductName} quantity`);
            controls.append(minus, cartElement('span', '', String(quantity)), plus);
            details.append(name, price, stock, controls);
            const actions = cartElement('div', 'cart-item-actions');
            actions.append(cartElement('strong', 'cart-item-total', cartMoney(subtotal)),
                localCartButton('Remove', 'remove-button', () => change(0), submitting || uncertain));
            row.append(image, details, actions);
            list.append(row);
        });
        document.getElementById('cart-count').textContent = count;
        document.getElementById('cart-subtotal').textContent = cartMoney(cents);
        document.getElementById('cart-total').textContent = cartMoney(cents);
        status.textContent = !signedIn ? 'Sign in to view the shopping cart.'
            : count === 0 ? 'The shopping cart is empty.' : '';
        form.hidden = !reviewing || count === 0;
        address.disabled = submitting || uncertain;
        checkout.textContent = submitting ? 'Submitting Order...' : reviewing ? 'Place Order' : 'Review Checkout';
        checkout.disabled = !signedIn || count === 0 || submitting || uncertain;
    }

    async function checkoutAction(event) {
        event.preventDefault();
        if (submitting || uncertain || !selectedProducts().length) return;
        if (!reviewing) {
            reviewing = true;
            render();
            address.focus();
            return;
        }
        if (!form.reportValidity()) return;
        if (!address.value.trim()) { message.textContent = 'Enter a shipping address.'; return; }
        submitting = true;
        message.textContent = '';
        render();
        try {
            const response = await fetch('https://deli-mart-api.onrender.com/api/orders/client-cart', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${sessionStorage.getItem(shoppingKeys.token)}`
                },
                body: JSON.stringify({
                    ShippingAddress: address.value.trim(),
                    items: selectedProducts().map(product => ({
                        ProductID: Number(product.ProductID),
                        Quantity: cartQuantity(product),
                        PriceCents: productCents(product)
                    }))
                })
            });
            const result = await response.json();
            if (response.status === 401) {
                clearShoppingSession();
                reviewing = false;
                message.textContent = 'Session expired. Please sign in again.';
            } else if (response.status === 409) {
                sessionStorage.removeItem(shoppingKeys.catalog);
                reviewing = false;
                message.textContent = `${result.error} Refreshing inventory. Review the updated cart before ordering.`;
                try { products = await loadShoppingCatalog(); }
                catch { uncertain = true; message.textContent = 'Inventory refresh failed. Reload the page before ordering.'; }
            } else if (response.status >= 500) {
                uncertain = true;
                sessionStorage.setItem('delimart_order_uncertain', sessionStorage.getItem(shoppingKeys.token));
                message.textContent = 'Order status could not be confirmed. Check order history before trying again.';
            } else if (!response.ok) {
                message.textContent = result.error || 'Order rejected.';
            } else if (response.status === 201 && result.OrderID) {
                sessionStorage.removeItem(shoppingKeys.cart);
                sessionStorage.removeItem(shoppingKeys.catalog);
                sessionStorage.removeItem('delimart_order_uncertain');
                reviewing = false;
                form.reset();
                message.textContent = `Order #${result.OrderID} placed. Total: $${Number(result.TotalAmount).toFixed(2)}. No payment collected.`;
            } else {
                throw new Error('Unexpected order response');
            }
        } catch {
            uncertain = true;
            sessionStorage.setItem('delimart_order_uncertain', sessionStorage.getItem(shoppingKeys.token));
            message.textContent = 'Order status could not be confirmed. Check order history before trying again.';
        } finally {
            submitting = false;
            render();
        }
    }
    checkout.addEventListener('click', checkoutAction);
    form.addEventListener('submit', checkoutAction);
    if (!sessionStorage.getItem(shoppingKeys.token)) {
        render();
        return;
    }
    loadShoppingCatalog().then(catalog => {
        products = catalog;
        render();
    }).catch(() => {
        status.textContent = 'Unable to load inventory. Refresh the page to try again.';
    });
}

document.addEventListener('DOMContentLoaded', initializeLocalCart);

window.addEventListener('pageshow', event => {
    if (event.persisted) window.location.reload();
});
