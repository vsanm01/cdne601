/**
 * Shopping Cart Manager v1.0.0
 * A standalone CDN script for managing shopping cart functionality
 * Matches ecomcdn.txt theme styling
 * 
 * Usage:
 * <script src="shopping-cart-manager.js"></script>
 * <script>
 *   ShoppingCartManager.init({
 *     cartIconId: 'cart-icon',
 *     onCheckout: function(cart) { }
 *   });
 * </script>
 */

(function(window, document) {
    'use strict';

    const ShoppingCartManager = {
        version: '1.0.0',
        cart: [],
        config: {
            cartIconId: 'cart-icon',
            cartCountId: 'cart-count',
            modalId: 'cart-modal',
            notificationId: 'cart-notification',
            currency: '₹',
            onCheckout: null,
            onCartUpdate: null,
            storageKey: 'shopping_cart',
            useStorage: false
        },

        /**
         * Initialize the cart manager
         */
        init: function(options) {
            this.config = Object.assign({}, this.config, options);
            this.injectStyles();
            this.createCartModal();
            this.createNotification();
            this.setupEventListeners();
            
            // Load cart from storage if enabled
            if (this.config.useStorage) {
                this.loadFromStorage();
            }
            
            this.updateCartCount();
            return this;
        },

        /**
         * Inject required CSS styles
         */
        injectStyles: function() {
            if (document.getElementById('shopping-cart-manager-styles')) return;

            const styles = `
/* Shopping Cart Manager Styles - Matching ecomcdn.txt theme */
.cart-icon {
    position: relative;
    cursor: pointer;
}

.cart-count {
    position: absolute;
    top: -5px;
    right: -5px;
    background: #28a745;
    color: white;
    border-radius: 50%;
    width: 20px;
    height: 20px;
    font-size: 11px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.3s ease;
}

.cart-count.bounce {
    animation: cartBounce 0.5s ease;
}

@keyframes cartBounce {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.3); }
}

/* Cart Notification */
.cart-notification {
    position: fixed;
    top: 100px;
    right: 20px;
    color: #28a745;
    padding: 12px 20px;
    border-radius: 8px;
    z-index: 2000;
    transform: translateX(350px);
    transition: transform 0.3s ease;
    font-weight: 600;
    font-size: 16px;
    background: transparent;
    border: none;
    pointer-events: none;
}

.cart-notification.show {
    transform: translateX(0);
}

/* Cart Modal */
.cart-modal {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.5);
    z-index: 2000;
    backdrop-filter: blur(2px);
}

.cart-modal.active {
    display: block;
}

.cart-content {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: white;
    width: 90%;
    max-width: 600px;
    max-height: 85vh;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
}

.cart-header {
    padding: 24px;
    border-bottom: 1px solid #e9ecef;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f8f9fa;
}

.cart-header h3 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #212529;
}

.close-cart {
    background: none;
    border: none;
    font-size: 32px;
    cursor: pointer;
    color: #6c757d;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    transition: all 0.3s;
    font-weight: bold;
    line-height: 1;
}

.close-cart:hover {
    background: #e9ecef;
    color: #495057;
}

.cart-items {
    padding: 24px;
    max-height: 50vh;
    overflow-y: auto;
}

.cart-item {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 16px 0;
    border-bottom: 1px solid #f1f3f4;
}

.cart-item:last-child {
    border-bottom: none;
}

.item-image {
    width: 70px;
    height: 70px;
    background: #f8f9fa;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    border: 1px solid #e9ecef;
    overflow: hidden;
    flex-shrink: 0;
}

.item-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.item-details {
    flex: 1;
    min-width: 0;
}

.item-name {
    font-weight: 600;
    font-size: 16px;
    margin-bottom: 6px;
    color: #212529;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.item-price {
    color: #28a745;
    font-weight: 600;
    font-size: 16px;
}

.qty-controls {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
}

.qty-btn {
    width: 36px;
    height: 36px;
    border: 1px solid #dee2e6;
    background: white;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 18px;
    transition: all 0.3s;
    line-height: 1;
}

.qty-btn:hover {
    background: #f8f9fa;
    border-color: #adb5bd;
}

.qty-btn:active {
    transform: scale(0.95);
}

.qty-display {
    min-width: 20px;
    text-align: center;
    font-weight: 600;
    font-size: 16px;
}

.remove-item {
    color: #dc3545;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 24px;
    font-weight: bold;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    transition: all 0.3s;
    flex-shrink: 0;
    line-height: 1;
}

.remove-item:hover {
    background: #f8d7da;
}

.cart-total {
    padding: 24px;
    border-top: 1px solid #e9ecef;
    background: #f8f9fa;
}

.total-amount {
    font-size: 22px;
    font-weight: 700;
    margin-bottom: 16px;
    text-align: center;
    color: #212529;
}

.checkout-btn {
    width: 100%;
    background: #007bff;
    color: white;
    border: none;
    padding: 14px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 16px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    transition: all 0.3s;
}

.checkout-btn:hover {
    background: #0056b3;
    transform: translateY(-1px);
}

.checkout-btn:active {
    transform: translateY(0);
}

.empty-cart {
    text-align: center;
    color: #6c757d;
    padding: 40px 20px;
    font-size: 16px;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .cart-content {
        width: 95%;
    }
    
    .cart-item {
        flex-wrap: wrap;
        gap: 12px;
    }
    
    .cart-notification {
        right: 10px;
        top: 80px;
        font-size: 14px;
        padding: 10px 16px;
    }
}
            `;

            const styleSheet = document.createElement('style');
            styleSheet.id = 'shopping-cart-manager-styles';
            styleSheet.textContent = styles;
            document.head.appendChild(styleSheet);
        },

        /**
         * Create cart modal HTML
         */
        createCartModal: function() {
            if (document.getElementById(this.config.modalId)) return;

            const modal = document.createElement('div');
            modal.id = this.config.modalId;
            modal.className = 'cart-modal';
            modal.innerHTML = `
                <div class="cart-content">
                    <div class="cart-header">
                        <h3>Shopping Cart</h3>
                        <button class="close-cart">×</button>
                    </div>
                    <div class="cart-items" id="cart-items-list">
                        <div class="empty-cart">Your cart is empty<br/>Add some items to get started!</div>
                    </div>
                    <div class="cart-total">
                        <div class="total-amount">Total: ${this.config.currency}<span id="cart-total-amount">0</span></div>
                        <button class="checkout-btn">Proceed to Checkout</button>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);
        },

        /**
         * Create notification element
         */
        createNotification: function() {
            if (document.getElementById(this.config.notificationId)) return;

            const notification = document.createElement('div');
            notification.id = this.config.notificationId;
            notification.className = 'cart-notification';
            notification.textContent = 'Item added to cart! 🛒';
            document.body.appendChild(notification);
        },

        /**
         * Setup event listeners
         */
        setupEventListeners: function() {
            const modal = document.getElementById(this.config.modalId);
            if (!modal) return;

            // Close button
            const closeBtn = modal.querySelector('.close-cart');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => this.closeCart());
            }

            // Checkout button
            const checkoutBtn = modal.querySelector('.checkout-btn');
            if (checkoutBtn) {
                checkoutBtn.addEventListener('click', () => this.checkout());
            }

            // Click outside to close
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeCart();
                }
            });

            // Cart icon click
            const cartIcon = document.getElementById(this.config.cartIconId);
            if (cartIcon) {
                cartIcon.addEventListener('click', () => this.toggleCart());
            }
        },

        /**
         * Add item to cart
         */
        addItem: function(product) {
            const existingItem = this.cart.find(item => item.id === product.id);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                this.cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image || '🛒',
                    category: product.category || '',
                    quantity: 1
                });
            }

            this.showNotification();
            this.updateCartCount();
            this.updateCartDisplay();
            this.saveToStorage();
            
            if (typeof this.config.onCartUpdate === 'function') {
                this.config.onCartUpdate(this.cart);
            }

            return this.cart;
        },

        /**
         * Update item quantity
         */
        updateQuantity: function(productId, change) {
            const item = this.cart.find(item => item.id === productId);
            
            if (item) {
                item.quantity += change;
                
                if (item.quantity <= 0) {
                    this.removeItem(productId);
                } else {
                    this.updateCartCount();
                    this.updateCartDisplay();
                    this.saveToStorage();
                    
                    if (typeof this.config.onCartUpdate === 'function') {
                        this.config.onCartUpdate(this.cart);
                    }
                }
            }
        },

        /**
         * Remove item from cart
         */
        removeItem: function(productId) {
            this.cart = this.cart.filter(item => item.id !== productId);
            this.updateCartCount();
            this.updateCartDisplay();
            this.saveToStorage();
            
            if (typeof this.config.onCartUpdate === 'function') {
                this.config.onCartUpdate(this.cart);
            }
        },

        /**
         * Clear entire cart
         */
        clearCart: function() {
            this.cart = [];
            this.updateCartCount();
            this.updateCartDisplay();
            this.saveToStorage();
            
            if (typeof this.config.onCartUpdate === 'function') {
                this.config.onCartUpdate(this.cart);
            }
        },

        /**
         * Get cart items
         */
        getCart: function() {
            return this.cart;
        },

        /**
         * Get cart total
         */
        getTotal: function() {
            return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        },

        /**
         * Update cart count badge
         */
        updateCartCount: function() {
            const countElement = document.getElementById(this.config.cartCountId);
            if (!countElement) return;

            const count = this.cart.reduce((total, item) => total + item.quantity, 0);
            countElement.textContent = count;
            
            // Add bounce animation
            countElement.classList.remove('bounce');
            void countElement.offsetWidth; // Trigger reflow
            countElement.classList.add('bounce');
        },

        /**
         * Update cart display in modal
         */
        updateCartDisplay: function() {
            const cartItemsList = document.getElementById('cart-items-list');
            const totalAmountSpan = document.getElementById('cart-total-amount');
            
            if (!cartItemsList || !totalAmountSpan) return;

            if (this.cart.length === 0) {
                cartItemsList.innerHTML = '<div class="empty-cart">Your cart is empty<br/>Add some items to get started!</div>';
                totalAmountSpan.textContent = '0';
                return;
            }

            let total = 0;
            cartItemsList.innerHTML = '';

            this.cart.forEach(item => {
                const itemTotal = item.price * item.quantity;
                total += itemTotal;

                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                
                const imageHTML = this.generateImageHTML(item);
                
                cartItem.innerHTML = `
                    <div class="item-image">${imageHTML}</div>
                    <div class="item-details">
                        <div class="item-name">${this.escapeHtml(item.name)}</div>
                        <div class="item-price">${this.config.currency}${item.price}</div>
                    </div>
                    <div class="qty-controls">
                        <button class="qty-btn" data-action="decrease" data-id="${item.id}">-</button>
                        <span class="qty-display">${item.quantity}</span>
                        <button class="qty-btn" data-action="increase" data-id="${item.id}">+</button>
                    </div>
                    <button class="remove-item" data-id="${item.id}">×</button>
                `;

                // Add event listeners
                const decreaseBtn = cartItem.querySelector('[data-action="decrease"]');
                const increaseBtn = cartItem.querySelector('[data-action="increase"]');
                const removeBtn = cartItem.querySelector('.remove-item');

                if (decreaseBtn) {
                    decreaseBtn.addEventListener('click', () => this.updateQuantity(item.id, -1));
                }
                if (increaseBtn) {
                    increaseBtn.addEventListener('click', () => this.updateQuantity(item.id, 1));
                }
                if (removeBtn) {
                    removeBtn.addEventListener('click', () => this.removeItem(item.id));
                }

                cartItemsList.appendChild(cartItem);
            });

            totalAmountSpan.textContent = total;
        },

        /**
         * Generate image HTML
         */
        generateImageHTML: function(item) {
            if (this.isValidURL(item.image)) {
                return `<img src="${item.image}" alt="${this.escapeHtml(item.name)}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"><div style="display: none; font-size: 24px;">🛒</div>`;
            } else if (item.image && item.image.trim() !== '') {
                return `<div style="font-size: 24px;">${item.image}</div>`;
            } else {
                return `<div style="font-size: 24px;">🛒</div>`;
            }
        },

        /**
         * Check if string is valid URL
         */
        isValidURL: function(string) {
            try {
                new URL(string);
                return true;
            } catch (_) {
                return false;
            }
        },

        /**
         * Escape HTML
         */
        escapeHtml: function(text) {
            const map = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            };
            return String(text).replace(/[&<>"']/g, m => map[m]);
        },

        /**
         * Show notification
         */
        showNotification: function() {
            const notification = document.getElementById(this.config.notificationId);
            if (!notification) return;

            notification.classList.add('show');
            
            setTimeout(() => {
                notification.classList.remove('show');
            }, 2000);
        },

        /**
         * Toggle cart modal
         */
        toggleCart: function() {
            const modal = document.getElementById(this.config.modalId);
            if (!modal) return;

            if (modal.classList.contains('active')) {
                this.closeCart();
            } else {
                this.openCart();
            }
        },

        /**
         * Open cart modal
         */
        openCart: function() {
            const modal = document.getElementById(this.config.modalId);
            if (!modal) return;

            modal.classList.add('active');
            this.updateCartDisplay();
            document.body.style.overflow = 'hidden';
        },

        /**
         * Close cart modal
         */
        closeCart: function() {
            const modal = document.getElementById(this.config.modalId);
            if (!modal) return;

            modal.classList.remove('active');
            document.body.style.overflow = '';
        },

        /**
         * Checkout
         */
        checkout: function() {
            if (this.cart.length === 0) {
                alert('Your cart is empty!');
                return;
            }

            if (typeof this.config.onCheckout === 'function') {
                this.config.onCheckout(this.cart, this.getTotal());
            }
        },

        /**
         * Save cart to storage
         */
        saveToStorage: function() {
            if (this.config.useStorage) {
                try {
                    localStorage.setItem(this.config.storageKey, JSON.stringify(this.cart));
                } catch (e) {
                    console.warn('Failed to save cart to storage:', e);
                }
            }
        },

        /**
         * Load cart from storage
         */
        loadFromStorage: function() {
            if (this.config.useStorage) {
                try {
                    const stored = localStorage.getItem(this.config.storageKey);
                    if (stored) {
                        this.cart = JSON.parse(stored);
                        this.updateCartCount();
                    }
                } catch (e) {
                    console.warn('Failed to load cart from storage:', e);
                }
            }
        }
    };

    // Export
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = ShoppingCartManager;
    } else if (typeof define === 'function' && define.amd) {
        define([], function() { return ShoppingCartManager; });
    } else {
        window.ShoppingCartManager = ShoppingCartManager;
    }

})(window, document);