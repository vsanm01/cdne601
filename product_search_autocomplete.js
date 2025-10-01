/**
 * Product Search Autocomplete v1.0.0
 * A standalone CDN script for product search with autocomplete suggestions
 * Matches ecomcdn.txt theme styling
 * 
 * Usage:
 * <script src="product-search-autocomplete.js"></script>
 * <script>
 *   ProductSearchAutocomplete.init({
 *     inputId: 'search-input',
 *     products: [...],
 *     onSearch: function(query, results) { },
 *     onSelect: function(product) { }
 *   });
 * </script>
 */

(function(window, document) {
    'use strict';

    const ProductSearchAutocomplete = {
        version: '1.0.0',
        config: {
            inputId: 'search-input',
            buttonId: 'search-button',
            suggestionsId: 'search-suggestions',
            containerId: 'search-container',
            products: [],
            minChars: 2,
            maxSuggestions: 5,
            searchDelay: 300,
            onSearch: null,
            onSelect: null,
            searchFields: ['name', 'category'],
            highlightMatches: true,
            showCategory: true,
            showPrice: true,
            currency: '₹'
        },
        searchTimeout: null,

        /**
         * Initialize the search autocomplete
         */
        init: function(options) {
            this.config = Object.assign({}, this.config, options);
            this.injectStyles();
            this.createSuggestionsContainer();
            this.setupEventListeners();
            return this;
        },

        /**
         * Inject required CSS styles
         */
        injectStyles: function() {
            if (document.getElementById('product-search-autocomplete-styles')) return;

            const styles = `
/* Product Search Autocomplete Styles - Matching ecomcdn.txt theme */
.search-container {
    position: relative;
    max-width: 300px;
    width: 100%;
}

.search-box {
    display: flex;
    border: 1px solid #dee2e6;
    border-radius: 8px;
    overflow: hidden;
    transition: border-color 0.3s;
}

.search-box.focused {
    border-color: #007bff;
    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
}

.search-box input {
    flex: 1;
    padding: 12px 16px;
    border: none;
    outline: none;
    font-size: 14px;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.search-box input::placeholder {
    color: #6c757d;
}

.search-box button {
    background: #007bff;
    color: white;
    border: none;
    padding: 12px 16px;
    cursor: pointer;
    font-size: 14px;
    transition: background 0.3s;
}

.search-box button:hover {
    background: #0056b3;
}

.search-box button:active {
    transform: scale(0.98);
}

.search-suggestions {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: white;
    border: 1px solid #dee2e6;
    border-top: none;
    border-radius: 0 0 8px 8px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    z-index: 1000;
    display: none;
    max-height: 300px;
    overflow-y: auto;
    margin-top: -1px;
}

.search-suggestions.active {
    display: block;
}

.suggestion-item {
    padding: 12px 16px;
    cursor: pointer;
    transition: background 0.2s;
    display: flex;
    align-items: center;
    gap: 10px;
    border-bottom: 1px solid #f1f3f4;
}

.suggestion-item:hover {
    background: #f8f9fa;
}

.suggestion-item:last-child {
    border-bottom: none;
}

.suggestion-item.selected {
    background: #e7f3ff;
}

.suggestion-icon {
    font-size: 20px;
    flex-shrink: 0;
    width: 30px;
    text-align: center;
}

.suggestion-content {
    flex: 1;
    min-width: 0;
}

.suggestion-name {
    font-weight: 600;
    font-size: 14px;
    color: #212529;
    margin-bottom: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.suggestion-name .highlight {
    background: #fff3cd;
    color: #856404;
    padding: 0 2px;
    border-radius: 2px;
}

.suggestion-price {
    font-size: 12px;
    color: #28a745;
    font-weight: 600;
}

.suggestion-label {
    background: #e7f3ff;
    color: #0066cc;
    padding: 2px 6px;
    border-radius: 3px;
    font-size: 10px;
    font-weight: 500;
    text-transform: uppercase;
    margin-left: auto;
    flex-shrink: 0;
}

.no-suggestions {
    padding: 16px;
    text-align: center;
    color: #6c757d;
    font-size: 14px;
}

/* Loading state */
.suggestions-loading {
    padding: 16px;
    text-align: center;
    color: #6c757d;
    font-size: 14px;
}

.suggestions-loading::after {
    content: '...';
    animation: dots 1.5s steps(4, end) infinite;
}

@keyframes dots {
    0%, 20% { content: '.'; }
    40% { content: '..'; }
    60%, 100% { content: '...'; }
}

/* Mobile responsive */
@media (max-width: 768px) {
    .search-container {
        max-width: 100%;
    }
    
    .search-box input {
        font-size: 16px; /* Prevent zoom on iOS */
        padding: 10px 14px;
    }
    
    .search-box button {
        padding: 10px 14px;
    }
    
    .search-suggestions {
        max-height: 250px;
    }
    
    .suggestion-item {
        padding: 10px 14px;
    }
}
            `;

            const styleSheet = document.createElement('style');
            styleSheet.id = 'product-search-autocomplete-styles';
            styleSheet.textContent = styles;
            document.head.appendChild(styleSheet);
        },

        /**
         * Create suggestions container if it doesn't exist
         */
        createSuggestionsContainer: function() {
            let container = document.getElementById(this.config.suggestionsId);
            
            if (!container) {
                const searchContainer = document.getElementById(this.config.containerId) || 
                                      document.getElementById(this.config.inputId)?.parentElement;
                
                if (!searchContainer) {
                    console.error('Search container not found');
                    return;
                }

                container = document.createElement('div');
                container.id = this.config.suggestionsId;
                container.className = 'search-suggestions';
                searchContainer.appendChild(container);
            }
        },

        /**
         * Setup event listeners
         */
        setupEventListeners: function() {
            const input = document.getElementById(this.config.inputId);
            const button = document.getElementById(this.config.buttonId);
            const searchBox = input?.closest('.search-box');

            if (!input) {
                console.error('Search input not found:', this.config.inputId);
                return;
            }

            // Input event for suggestions
            input.addEventListener('input', (e) => {
                this.handleInput(e.target.value);
            });

            // Focus/blur for styling
            input.addEventListener('focus', () => {
                if (searchBox) searchBox.classList.add('focused');
            });

            input.addEventListener('blur', () => {
                if (searchBox) searchBox.classList.remove('focused');
                // Delay hiding to allow click on suggestion
                setTimeout(() => this.hideSuggestions(), 200);
            });

            // Enter key to search
            input.addEventListener('keydown', (e) => {
                this.handleKeydown(e);
            });

            // Search button click
            if (button) {
                button.addEventListener('click', () => {
                    this.performSearch(input.value);
                });
            }

            // Click outside to close
            document.addEventListener('click', (e) => {
                const suggestionsEl = document.getElementById(this.config.suggestionsId);
                const searchContainer = document.getElementById(this.config.containerId) || input.parentElement;
                
                if (suggestionsEl && searchContainer && !searchContainer.contains(e.target)) {
                    this.hideSuggestions();
                }
            });
        },

        /**
         * Handle input changes
         */
        handleInput: function(value) {
            clearTimeout(this.searchTimeout);

            if (value.length < this.config.minChars) {
                this.hideSuggestions();
                return;
            }

            // Show loading state
            this.showLoading();

            // Debounce search
            this.searchTimeout = setTimeout(() => {
                this.searchAndShowSuggestions(value);
            }, this.config.searchDelay);
        },

        /**
         * Handle keyboard navigation
         */
        handleKeydown: function(e) {
            const suggestionsEl = document.getElementById(this.config.suggestionsId);
            if (!suggestionsEl || !suggestionsEl.classList.contains('active')) return;

            const items = suggestionsEl.querySelectorAll('.suggestion-item');
            const selected = suggestionsEl.querySelector('.suggestion-item.selected');
            let index = selected ? Array.from(items).indexOf(selected) : -1;

            switch(e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    index = Math.min(index + 1, items.length - 1);
                    this.selectSuggestionByIndex(items, index);
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    index = Math.max(index - 1, 0);
                    this.selectSuggestionByIndex(items, index);
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (selected) {
                        selected.click();
                    } else {
                        this.performSearch(e.target.value);
                    }
                    break;
                case 'Escape':
                    this.hideSuggestions();
                    break;
            }
        },

        /**
         * Select suggestion by index (for keyboard navigation)
         */
        selectSuggestionByIndex: function(items, index) {
            items.forEach((item, i) => {
                if (i === index) {
                    item.classList.add('selected');
                    item.scrollIntoView({ block: 'nearest' });
                } else {
                    item.classList.remove('selected');
                }
            });
        },

        /**
         * Search products and show suggestions
         */
        searchAndShowSuggestions: function(query) {
            const results = this.searchProducts(query);
            this.displaySuggestions(results, query);
        },

        /**
         * Search products
         */
        searchProducts: function(query) {
            const lowerQuery = query.toLowerCase();
            
            return this.config.products.filter(product => {
                return this.config.searchFields.some(field => {
                    const value = product[field];
                    return value && value.toString().toLowerCase().includes(lowerQuery);
                });
            }).slice(0, this.config.maxSuggestions);
        },

        /**
         * Display suggestions
         */
        displaySuggestions: function(results, query) {
            const suggestionsEl = document.getElementById(this.config.suggestionsId);
            if (!suggestionsEl) return;

            suggestionsEl.innerHTML = '';

            if (results.length === 0) {
                suggestionsEl.innerHTML = '<div class="no-suggestions">No products found</div>';
                suggestionsEl.classList.add('active');
                return;
            }

            results.forEach(product => {
                const item = this.createSuggestionItem(product, query);
                suggestionsEl.appendChild(item);
            });

            suggestionsEl.classList.add('active');
        },

        /**
         * Create suggestion item
         */
        createSuggestionItem: function(product, query) {
            const item = document.createElement('div');
            item.className = 'suggestion-item';
            item.dataset.productId = product.id;

            const icon = this.getProductIcon(product);
            const name = this.config.highlightMatches ? 
                        this.highlightText(product.name, query) : 
                        this.escapeHtml(product.name);

            item.innerHTML = `
                <div class="suggestion-icon">${icon}</div>
                <div class="suggestion-content">
                    <div class="suggestion-name">${name}</div>
                    ${this.config.showPrice ? `<div class="suggestion-price">${this.config.currency}${product.price}</div>` : ''}
                </div>
                ${this.config.showCategory && product.category ? `<span class="suggestion-label">${this.escapeHtml(product.category)}</span>` : ''}
            `;

            item.addEventListener('click', () => {
                this.selectProduct(product);
            });

            return item;
        },

        /**
         * Get product icon
         */
        getProductIcon: function(product) {
            if (product.image) {
                if (this.isValidURL(product.image)) {
                    return '🖼️';
                } else if (product.image.trim() !== '') {
                    return product.image;
                }
            }
            return '🛒';
        },

        /**
         * Highlight matching text
         */
        highlightText: function(text, query) {
            if (!query) return this.escapeHtml(text);
            
            const escaped = this.escapeHtml(text);
            const escapedQuery = this.escapeRegex(query);
            const regex = new RegExp(`(${escapedQuery})`, 'gi');
            
            return escaped.replace(regex, '<span class="highlight">$1</span>');
        },

        /**
         * Escape regex special characters
         */
        escapeRegex: function(str) {
            return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        },

        /**
         * Check if valid URL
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
         * Select product from suggestions
         */
        selectProduct: function(product) {
            const input = document.getElementById(this.config.inputId);
            if (input) {
                input.value = product.name;
            }

            this.hideSuggestions();

            if (typeof this.config.onSelect === 'function') {
                this.config.onSelect(product);
            }
        },

        /**
         * Perform search
         */
        performSearch: function(query) {
            this.hideSuggestions();
            
            if (typeof this.config.onSearch === 'function') {
                const results = this.searchProducts(query);
                this.config.onSearch(query, results);
            }
        },

        /**
         * Show loading state
         */
        showLoading: function() {
            const suggestionsEl = document.getElementById(this.config.suggestionsId);
            if (!suggestionsEl) return;

            suggestionsEl.innerHTML = '<div class="suggestions-loading">Searching</div>';
            suggestionsEl.classList.add('active');
        },

        /**
         * Hide suggestions
         */
        hideSuggestions: function() {
            const suggestionsEl = document.getElementById(this.config.suggestionsId);
            if (suggestionsEl) {
                suggestionsEl.classList.remove('active');
            }
        },

        /**
         * Update products
         */
        updateProducts: function(products) {
            this.config.products = products;
        },

        /**
         * Clear search
         */
        clear: function() {
            const input = document.getElementById(this.config.inputId);
            if (input) {
                input.value = '';
            }
            this.hideSuggestions();
        }
    };

    // Export
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = ProductSearchAutocomplete;
    } else if (typeof define === 'function' && define.amd) {
        define([], function() { return ProductSearchAutocomplete; });
    } else {
        window.ProductSearchAutocomplete = ProductSearchAutocomplete;
    }

})(window, document);