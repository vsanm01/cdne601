/**
 * Product Grid Renderer v1.0.0
 * A standalone CDN script for rendering product grids with image fallback
 * Matches ecomcdn.txt theme styling
 * 
 * Usage:
 * <script src="product-grid-renderer.js"></script>
 * <script>
 *   ProductGridRenderer.init({
 *     containerId: 'products-grid',
 *     products: [...],
 *     onAddToCart: function(productId) { },
 *     onCategoryClick: function(category) { }
 *   });
 * </script>
 */

(function(window, document) {
    'use strict';

    const ProductGridRenderer = {
        version: '1.0.0',
        config: {
            containerId: 'products-grid',
            products: [],
            onAddToCart: null,
            onCategoryClick: null,
            currency: '₹',
            defaultEmoji: '🛒',
            emptyMessage: 'No products match your search criteria.',
            loadingMessage: 'Loading products...',
            errorMessage: 'Error loading products'
        },

        /**
         * Initialize the renderer
         */
        init: function(options) {
            this.config = Object.assign({}, this.config, options);
            this.injectStyles();
            this.render(this.config.products);
            return this;
        },

        /**
         * Inject required CSS styles matching the theme
         */
        injectStyles: function() {
            if (document.getElementById('product-grid-renderer-styles')) return;

            const styles = `
/* Product Grid Renderer Styles - Matching ecomcdn.txt theme */
.products-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 24px;
    margin-bottom: 40px;
}

.product-card {
    background: white;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    transition: all 0.3s ease;
    cursor: pointer;
    border: 1px solid #f1f3f4;
}

.product-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}

.product-image {
    width: 100%;
    height: 220px;
    background: #f8f9fa;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 48px;
    border-bottom: 1px solid #f1f3f4;
    position: relative;
    overflow: hidden;
}

.product-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
}

.product-image img:hover {
    transform: scale(1.05);
}

.product-info {
    padding: 20px;
}

.product-title {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 8px;
    color: #212529;
    line-height: 1.4;
}

.product-price {
    font-size: 24px;
    font-weight: 700;
    color: #495057;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 4px;
}

.currency-symbol {
    font-size: 20px;
}

.category-tag {
    display: inline-block;
    color: #0066cc;
    padding: 0;
    border: none;
    background: transparent;
    font-size: 12px;
    font-weight: 500;
    margin-bottom: 16px;
    text-transform: capitalize;
    cursor: pointer;
    text-decoration: underline;
    transition: color 0.3s;
}

.category-tag:hover {
    color: #004499;
}

.add-to-cart {
    width: 100%;
    background: #28a745;
    color: white;
    border: none;
    padding: 12px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 16px;
    font-weight: 600;
    transition: all 0.3s;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.add-to-cart:hover {
    background: #218838;
    transform: translateY(-1px);
}

.add-to-cart:active {
    transform: translateY(0);
}

/* Loading Animation */
@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

.grid-loading {
    grid-column: 1/-1;
    text-align: center;
    padding: 60px 20px;
    color: #6c757d;
    font-size: 18px;
}

.grid-loading .spinner {
    font-size: 48px;
    margin-bottom: 16px;
    animation: spin 1s linear infinite;
    display: inline-block;
}

.grid-empty {
    grid-column: 1/-1;
    text-align: center;
    padding: 60px 20px;
    color: #6c757d;
    font-size: 18px;
}

.grid-error {
    grid-column: 1/-1;
    text-align: center;
    padding: 60px 20px;
    color: #dc3545;
    font-size: 18px;
}

/* Responsive Design */
@media (min-width: 1200px) {
    .products-grid {
        grid-template-columns: repeat(5, 1fr);
        gap: 20px;
    }
}

@media (min-width: 992px) and (max-width: 1199px) {
    .products-grid {
        grid-template-columns: repeat(4, 1fr);
        gap: 18px;
    }
}

@media (min-width: 769px) and (max-width: 991px) {
    .products-grid {
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
    }
}

@media (max-width: 768px) {
    .products-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 15px;
    }
    
    .product-image {
        height: 140px;
        font-size: 32px;
    }
    
    .product-info {
        padding: 12px;
    }
    
    .product-title {
        font-size: 14px;
        margin-bottom: 5px;
    }
    
    .product-price {
        font-size: 18px;
        margin-bottom: 10px;
    }
    
    .category-tag {
        font-size: 10px;
        padding: 2px 6px;
        margin-bottom: 10px;
    }
    
    .add-to-cart {
        padding: 8px;
        font-size: 12px;
    }
}

@media (max-width: 480px) {
    .products-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
    }
    
    .product-image {
        height: 120px;
        font-size: 28px;
    }
    
    .product-info {
        padding: 10px;
    }
    
    .product-title {
        font-size: 13px;
    }
    
    .product-price {
        font-size: 16px;
    }
}
            `;

            const styleSheet = document.createElement('style');
            styleSheet.id = 'product-grid-renderer-styles';
            styleSheet.textContent = styles;
            document.head.appendChild(styleSheet);
        },

        /**
         * Check if string is a valid URL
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
         * Check if string is an emoji
         */
        isEmoji: function(str) {
            const emojiRegex = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u;
            return emojiRegex.test(str);
        },

        /**
         * Generate image HTML with fallback
         */
        generateImageHTML: function(product) {
            const image = product.image || this.config.defaultEmoji;
            
            if (image && this.isValidURL(image)) {
                return `
                    <img src="${image}" 
                         alt="${this.escapeHtml(product.name)}" 
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <div style="display: none; font-size: 48px;">${this.config.defaultEmoji}</div>
                `;
            } else if (image && image.trim() !== '') {
                return `<div style="font-size: 48px;">${image}</div>`;
            } else {
                return `<div style="font-size: 48px;">${this.config.defaultEmoji}</div>`;
            }
        },

        /**
         * Escape HTML to prevent XSS
         */
        escapeHtml: function(text) {
            const map = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            };
            return text.replace(/[&<>"']/g, m => map[m]);
        },

        /**
         * Create product card element
         */
        createProductCard: function(product) {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.dataset.productId = product.id;
            card.dataset.category = product.category || '';

            const imageHTML = this.generateImageHTML(product);
            const categoryHTML = product.category ? 
                `<button class="category-tag" data-category="${this.escapeHtml(product.category)}">${this.escapeHtml(product.category)}</button>` : '';

            card.innerHTML = `
                <div class="product-image">${imageHTML}</div>
                <div class="product-info">
                    <h3 class="product-title">${this.escapeHtml(product.name)}</h3>
                    ${categoryHTML}
                    <div class="product-price">
                        <span class="currency-symbol">${this.config.currency}</span>${product.price}
                    </div>
                    <button class="add-to-cart" data-product-id="${product.id}">Add to Cart</button>
                </div>
            `;

            // Add event listeners
            const addToCartBtn = card.querySelector('.add-to-cart');
            if (addToCartBtn) {
                addToCartBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.handleAddToCart(product.id, addToCartBtn);
                });
            }

            const categoryTag = card.querySelector('.category-tag');
            if (categoryTag) {
                categoryTag.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.handleCategoryClick(product.category);
                });
            }

            return card;
        },

        /**
         * Handle add to cart click
         */
        handleAddToCart: function(productId, buttonElement) {
            if (typeof this.config.onAddToCart === 'function') {
                this.config.onAddToCart(productId, buttonElement);
            }
            
            // Visual feedback
            const originalText = buttonElement.textContent;
            buttonElement.textContent = 'Added!';
            buttonElement.style.background = '#28a745';
            
            setTimeout(() => {
                buttonElement.textContent = originalText;
                buttonElement.style.background = '#28a745';
            }, 1000);
        },

        /**
         * Handle category click
         */
        handleCategoryClick: function(category) {
            if (typeof this.config.onCategoryClick === 'function') {
                this.config.onCategoryClick(category);
            }
        },

        /**
         * Render products to grid
         */
        render: function(products) {
            const container = document.getElementById(this.config.containerId);
            if (!container) {
                console.error(`Container with id "${this.config.containerId}" not found`);
                return;
            }

            // Clear existing content
            container.innerHTML = '';
            container.className = 'products-grid';

            // Handle empty state
            if (!products || products.length === 0) {
                container.innerHTML = `<div class="grid-empty">${this.config.emptyMessage}</div>`;
                return;
            }

            // Create and append product cards
            products.forEach(product => {
                const card = this.createProductCard(product);
                container.appendChild(card);
            });
        },

        /**
         * Show loading state
         */
        showLoading: function() {
            const container = document.getElementById(this.config.containerId);
            if (!container) return;

            container.innerHTML = `
                <div class="grid-loading">
                    <div class="spinner">⏳</div>
                    <div>${this.config.loadingMessage}</div>
                </div>
            `;
        },

        /**
         * Show error state
         */
        showError: function(message) {
            const container = document.getElementById(this.config.containerId);
            if (!container) return;

            container.innerHTML = `
                <div class="grid-error">
                    <div style="font-size: 48px; margin-bottom: 16px;">⚠️</div>
                    <div>${message || this.config.errorMessage}</div>
                </div>
            `;
        },

        /**
         * Update products and re-render
         */
        update: function(products) {
            this.config.products = products;
            this.render(products);
        },

        /**
         * Filter products and re-render
         */
        filter: function(filterFn) {
            const filtered = this.config.products.filter(filterFn);
            this.render(filtered);
        },

        /**
         * Get container element
         */
        getContainer: function() {
            return document.getElementById(this.config.containerId);
        }
    };

    // Export for different module systems
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = ProductGridRenderer;
    } else if (typeof define === 'function' && define.amd) {
        define([], function() { return ProductGridRenderer; });
    } else {
        window.ProductGridRenderer = ProductGridRenderer;
    }

})(window, document);
