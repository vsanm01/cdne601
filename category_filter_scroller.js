/**
 * Category Filter Scroller v1.0.0
 * A standalone CDN script for category filtering with horizontal scroll
 * Matches ecomcdn.txt theme styling
 * 
 * Usage:
 * <script src="category-filter-scroller.js"></script>
 * <script>
 *   CategoryFilterScroller.init({
 *     containerId: 'categories',
 *     categories: ['All', 'Electronics', 'Fashion', ...],
 *     onCategorySelect: function(category) { }
 *   });
 * </script>
 */

(function(window, document) {
    'use strict';

    const CategoryFilterScroller = {
        version: '1.0.0',
        config: {
            containerId: 'categories',
            wrapperId: 'categories-wrapper',
            categories: ['All'],
            activeCategory: 'All',
            onCategorySelect: null,
            maxVisibleDesktop: 7,
            maxVisibleMobile: 5,
            enableScrollButtons: true,
            showMoreButton: true
        },
        allCategories: [],
        isExpanded: false,

        /**
         * Initialize the scroller
         */
        init: function(options) {
            this.config = Object.assign({}, this.config, options);
            this.allCategories = this.config.categories.filter(cat => cat.toLowerCase() !== 'all');
            this.injectStyles();
            this.createWrapper();
            this.render();
            this.setupEventListeners();
            return this;
        },

        /**
         * Inject required CSS styles
         */
        injectStyles: function() {
            if (document.getElementById('category-filter-scroller-styles')) return;

            const styles = `
/* Category Filter Scroller Styles - Matching ecomcdn.txt theme */
.header-second {
    border-top: 1px solid #e9ecef;
    padding: 15px 0;
    background: transparent;
    position: relative;
}

.categories-wrapper {
    position: relative;
    max-width: 100%;
    overflow: hidden;
}

.categories {
    display: flex;
    gap: 25px;
    align-items: center;
    overflow-x: auto;
    scroll-behavior: smooth;
    padding: 0 20px;
    scrollbar-width: none;
    -ms-overflow-style: none;
}

.categories::-webkit-scrollbar {
    display: none;
}

.category-item {
    text-decoration: none;
    color: #6c757d;
    font-size: 14px;
    font-weight: 500;
    padding: 8px 16px;
    border-radius: 20px;
    transition: all 0.3s;
    background: transparent;
    border: none;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
}

.category-item:hover, .category-item.active {
    color: #007bff;
    background: rgba(0, 123, 255, 0.1);
}

.category-item.always-visible {
    position: sticky;
    left: 0;
    background: #fff;
    z-index: 10;
    box-shadow: 2px 0 5px rgba(0,0,0,0.1);
    margin-right: 10px;
}

.category-scroll-btn {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    background: rgba(255,255,255,0.9);
    border: 1px solid #dee2e6;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    color: #495057;
    transition: all 0.3s;
    z-index: 20;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.category-scroll-btn:hover {
    background: #f8f9fa;
    color: #007bff;
    transform: translateY(-50%) scale(1.1);
}

.category-scroll-btn.left {
    left: -5px;
}

.category-scroll-btn.right {
    right: -5px;
}

.category-scroll-btn:disabled {
    opacity: 0.3;
    cursor: not-allowed;
    transform: translateY(-50%) scale(0.9);
}

.more-btn, .less-btn {
    background: #e7f3ff !important;
    color: #0066cc !important;
    font-weight: 600 !important;
}

.more-btn:hover, .less-btn:hover {
    background: #cce5ff !important;
    color: #004499 !important;
}

/* Desktop: Show only configured number of categories */
@media (min-width: 769px) {
    .categories {
        max-width: 800px;
        margin: 0 auto;
        justify-content: center;
    }
    
    .header-second {
        position: relative;
    }
    
    .categories-wrapper {
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;
    }
}

/* Mobile responsive */
@media (max-width: 768px) {
    .header-second {
        flex-direction: column;
        align-items: stretch;
        gap: 16px;
        padding: 10px 0;
    }
    
    .categories-wrapper {
        position: relative;
        overflow: hidden;
    }
    
    .categories {
        gap: 15px;
        padding: 0 50px;
        justify-content: flex-start;
        overflow-x: auto;
        scroll-behavior: smooth;
    }
    
    .category-item {
        font-size: 12px;
        padding: 6px 12px;
        text-align: center;
        white-space: nowrap;
        flex-shrink: 0;
        min-width: 60px;
    }
}

@media (max-width: 480px) {
    .categories {
        gap: 10px;
        padding: 0 40px;
    }
    
    .category-item {
        font-size: 11px;
        padding: 6px 8px;
        min-width: 55px;
    }
}
            `;

            const styleSheet = document.createElement('style');
            styleSheet.id = 'category-filter-scroller-styles';
            styleSheet.textContent = styles;
            document.head.appendChild(styleSheet);
        },

        /**
         * Create wrapper if it doesn't exist
         */
        createWrapper: function() {
            let wrapper = document.getElementById(this.config.wrapperId);
            
            if (!wrapper) {
                const container = document.getElementById(this.config.containerId);
                if (!container) {
                    console.error('Container not found:', this.config.containerId);
                    return;
                }

                wrapper = document.createElement('div');
                wrapper.id = this.config.wrapperId;
                wrapper.className = 'categories-wrapper';

                // Move existing container inside wrapper
                const parent = container.parentNode;
                parent.insertBefore(wrapper, container);
                wrapper.appendChild(container);

                // Add scroll buttons
                if (this.config.enableScrollButtons) {
                    const leftBtn = document.createElement('button');
                    leftBtn.className = 'category-scroll-btn left';
                    leftBtn.id = 'scroll-left';
                    leftBtn.innerHTML = '&#8249;';
                    leftBtn.style.display = 'none';

                    const rightBtn = document.createElement('button');
                    rightBtn.className = 'category-scroll-btn right';
                    rightBtn.id = 'scroll-right';
                    rightBtn.innerHTML = '&#8250;';
                    rightBtn.style.display = 'none';

                    wrapper.appendChild(leftBtn);
                    wrapper.appendChild(rightBtn);
                }
            }
        },

        /**
         * Render categories
         */
        render: function() {
            const container = document.getElementById(this.config.containerId);
            if (!container) return;

            container.innerHTML = '';
            container.className = 'categories';

            const isMobile = window.innerWidth <= 768;
            const maxVisible = isMobile ? this.config.maxVisibleMobile : this.config.maxVisibleDesktop;

            // Add "All" category
            const allBtn = this.createCategoryButton('All', true);
            container.appendChild(allBtn);

            // Determine visible and hidden categories
            const visibleCategories = this.isExpanded ? this.allCategories : this.allCategories.slice(0, maxVisible - 1);
            const hiddenCount = this.allCategories.length - visibleCategories.length;

            // Add visible categories
            visibleCategories.forEach(category => {
                const btn = this.createCategoryButton(category, false);
                container.appendChild(btn);
            });

            // Add More/Less button if needed
            if (this.config.showMoreButton && hiddenCount > 0 && !this.isExpanded) {
                const moreBtn = document.createElement('button');
                moreBtn.className = 'category-item more-btn';
                moreBtn.textContent = `+${hiddenCount} More`;
                moreBtn.addEventListener('click', () => this.expandCategories());
                container.appendChild(moreBtn);
            } else if (this.config.showMoreButton && this.isExpanded) {
                const lessBtn = document.createElement('button');
                lessBtn.className = 'category-item less-btn';
                lessBtn.textContent = 'Show Less';
                lessBtn.addEventListener('click', () => this.collapseCategories());
                container.appendChild(lessBtn);
            }

            this.setupCategoryScroll();
        },

        /**
         * Create category button
         */
        createCategoryButton: function(category, isAll) {
            const btn = document.createElement('button');
            btn.className = 'category-item';
            btn.textContent = category;
            btn.dataset.category = category;

            if (isAll) {
                btn.classList.add('always-visible');
            }

            if (category === this.config.activeCategory) {
                btn.classList.add('active');
            }

            btn.addEventListener('click', () => this.selectCategory(category, btn));

            return btn;
        },

        /**
         * Select category
         */
        selectCategory: function(category, element) {
            // Remove active class from all
            const allButtons = document.querySelectorAll('.category-item');
            allButtons.forEach(btn => btn.classList.remove('active'));

            // Add active to selected
            if (element) {
                element.classList.add('active');
            }

            this.config.activeCategory = category;

            if (typeof this.config.onCategorySelect === 'function') {
                this.config.onCategorySelect(category);
            }
        },

        /**
         * Expand categories
         */
        expandCategories: function() {
            this.isExpanded = true;
            this.render();
        },

        /**
         * Collapse categories
         */
        collapseCategories: function() {
            this.isExpanded = false;
            this.render();
        },

        /**
         * Setup category scroll buttons
         */
        setupCategoryScroll: function() {
            if (!this.config.enableScrollButtons) return;

            const container = document.getElementById(this.config.containerId);
            const leftBtn = document.getElementById('scroll-left');
            const rightBtn = document.getElementById('scroll-right');

            if (!container || !leftBtn || !rightBtn) return;

            // Check if scrolling is needed
            if (container.scrollWidth > container.clientWidth) {
                leftBtn.style.display = 'flex';
                rightBtn.style.display = 'flex';
                this.updateScrollButtons();
            } else {
                leftBtn.style.display = 'none';
                rightBtn.style.display = 'none';
            }
        },

        /**
         * Update scroll button states
         */
        updateScrollButtons: function() {
            const container = document.getElementById(this.config.containerId);
            const leftBtn = document.getElementById('scroll-left');
            const rightBtn = document.getElementById('scroll-right');

            if (!container || !leftBtn || !rightBtn) return;

            leftBtn.disabled = container.scrollLeft <= 0;
            rightBtn.disabled = container.scrollLeft >= (container.scrollWidth - container.clientWidth);
        },

        /**
         * Scroll categories
         */
        scrollCategories: function(direction) {
            const container = document.getElementById(this.config.containerId);
            if (!container) return;

            const scrollAmount = 200;

            if (direction === 'left') {
                container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
            } else {
                container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
            }
        },

        /**
         * Setup event listeners
         */
        setupEventListeners: function() {
            if (!this.config.enableScrollButtons) return;

            const container = document.getElementById(this.config.containerId);
            const leftBtn = document.getElementById('scroll-left');
            const rightBtn = document.getElementById('scroll-right');

            if (leftBtn) {
                leftBtn.addEventListener('click', () => this.scrollCategories('left'));
            }

            if (rightBtn) {
                rightBtn.addEventListener('click', () => this.scrollCategories('right'));
            }

            if (container) {
                container.addEventListener('scroll', () => this.updateScrollButtons());
            }

            // Handle window resize
            window.addEventListener('resize', () => {
                this.render();
            });
        },

        /**
         * Update categories dynamically
         */
        updateCategories: function(categories) {
            this.allCategories = categories.filter(cat => cat.toLowerCase() !== 'all');
            this.config.categories = ['All', ...this.allCategories];
            this.isExpanded = false;
            this.render();
        },

        /**
         * Set active category
         */
        setActiveCategory: function(category) {
            this.config.activeCategory = category;
            const buttons = document.querySelectorAll('.category-item');
            buttons.forEach(btn => {
                if (btn.dataset.category === category) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
        },

        /**
         * Get active category
         */
        getActiveCategory: function() {
            return this.config.activeCategory;
        }
    };

    // Export
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = CategoryFilterScroller;
    } else if (typeof define === 'function' && define.amd) {
        define([], function() { return CategoryFilterScroller; });
    } else {
        window.CategoryFilterScroller = CategoryFilterScroller;
    }

})(window, document);