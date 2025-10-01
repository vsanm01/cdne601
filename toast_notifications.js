/**
 * Toast Notifications v1.0.0
 * A standalone CDN script for toast/notification messages
 * Matches ecomcdn.txt theme styling
 * 
 * Usage:
 * <script src="toast-notifications.js"></script>
 * <script>
 *   ToastNotifications.show('Success message!', 'success');
 *   ToastNotifications.error('Error message!');
 *   ToastNotifications.success('Item added to cart!');
 * </script>
 */

(function(window, document) {
    'use strict';

    const ToastNotifications = {
        version: '1.0.0',
        config: {
            position: 'top-right', // top-right, top-left, bottom-right, bottom-left, top-center, bottom-center
            duration: 3000,
            maxToasts: 5,
            animationDuration: 300,
            showIcon: true,
            showClose: true,
            pauseOnHover: true
        },
        container: null,
        toasts: [],

        /**
         * Initialize toast notifications
         */
        init: function(options) {
            this.config = Object.assign({}, this.config, options);
            this.injectStyles();
            this.createContainer();
            return this;
        },

        /**
         * Inject required CSS styles
         */
        injectStyles: function() {
            if (document.getElementById('toast-notifications-styles')) return;

            const styles = `
/* Toast Notifications Styles - Matching ecomcdn.txt theme */
.toast-container {
    position: fixed;
    z-index: 9999;
    pointer-events: none;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.toast-container.top-right {
    top: 20px;
    right: 20px;
}

.toast-container.top-left {
    top: 20px;
    left: 20px;
}

.toast-container.bottom-right {
    bottom: 20px;
    right: 20px;
}

.toast-container.bottom-left {
    bottom: 20px;
    left: 20px;
}

.toast-container.top-center {
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
}

.toast-container.bottom-center {
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
}

.toast {
    background: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    padding: 16px 20px;
    min-width: 300px;
    max-width: 400px;
    display: flex;
    align-items: center;
    gap: 12px;
    pointer-events: auto;
    opacity: 0;
    transform: translateX(100px);
    transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
    border-left: 4px solid;
    position: relative;
    overflow: hidden;
}

.toast.show {
    opacity: 1;
    transform: translateX(0);
}

.toast.removing {
    opacity: 0;
    transform: translateX(100px);
}

/* Toast types */
.toast.success {
    border-left-color: #28a745;
}

.toast.error {
    border-left-color: #dc3545;
}

.toast.warning {
    border-left-color: #ffc107;
}

.toast.info {
    border-left-color: #007bff;
}

/* Toast icon */
.toast-icon {
    font-size: 24px;
    flex-shrink: 0;
}

.toast.success .toast-icon {
    color: #28a745;
}

.toast.error .toast-icon {
    color: #dc3545;
}

.toast.warning .toast-icon {
    color: #ffc107;
}

.toast.info .toast-icon {
    color: #007bff;
}

/* Toast content */
.toast-content {
    flex: 1;
    color: #212529;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.5;
}

.toast-title {
    font-weight: 600;
    font-size: 15px;
    margin-bottom: 4px;
    color: #212529;
}

.toast-message {
    font-size: 14px;
    color: #495057;
}

/* Close button */
.toast-close {
    background: none;
    border: none;
    color: #6c757d;
    font-size: 20px;
    cursor: pointer;
    padding: 0;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    transition: all 0.2s;
    flex-shrink: 0;
    line-height: 1;
}

.toast-close:hover {
    background: #f8f9fa;
    color: #495057;
}

/* Progress bar */
.toast-progress {
    position: absolute;
    bottom: 0;
    left: 0;
    height: 3px;
    background: currentColor;
    opacity: 0.3;
    transition: width linear;
}

.toast.success .toast-progress {
    color: #28a745;
}

.toast.error .toast-progress {
    color: #dc3545;
}

.toast.warning .toast-progress {
    color: #ffc107;
}

.toast.info .toast-progress {
    color: #007bff;
}

/* Animations for different positions */
.toast-container.top-left .toast,
.toast-container.bottom-left .toast {
    transform: translateX(-100px);
}

.toast-container.top-left .toast.show,
.toast-container.bottom-left .toast.show {
    transform: translateX(0);
}

.toast-container.top-left .toast.removing,
.toast-container.bottom-left .toast.removing {
    transform: translateX(-100px);
}

.toast-container.top-center .toast,
.toast-container.bottom-center .toast {
    transform: translateY(-50px);
}

.toast-container.top-center .toast.show,
.toast-container.bottom-center .toast.show {
    transform: translateY(0);
}

.toast-container.top-center .toast.removing,
.toast-container.bottom-center .toast.removing {
    transform: translateY(-50px);
}

/* Mobile responsive */
@media (max-width: 768px) {
    .toast-container {
        left: 10px !important;
        right: 10px !important;
        transform: none !important;
        align-items: stretch;
    }
    
    .toast {
        min-width: auto;
        max-width: none;
    }
}
            `;

            const styleSheet = document.createElement('style');
            styleSheet.id = 'toast-notifications-styles';
            styleSheet.textContent = styles;
            document.head.appendChild(styleSheet);
        },

        /**
         * Create toast container
         */
        createContainer: function() {
            if (this.container) return;

            this.container = document.createElement('div');
            this.container.className = `toast-container ${this.config.position}`;
            document.body.appendChild(this.container);
        },

        /**
         * Get icon for toast type
         */
        getIcon: function(type) {
            const icons = {
                success: '✓',
                error: '✕',
                warning: '⚠',
                info: 'ℹ'
            };
            return icons[type] || 'ℹ';
        },

        /**
         * Show toast notification
         */
        show: function(message, type = 'info', options = {}) {
            // Ensure container exists
            if (!this.container) {
                this.createContainer();
            }

            const settings = Object.assign({}, this.config, options);

            // Remove oldest toast if max limit reached
            if (this.toasts.length >= settings.maxToasts) {
                this.remove(this.toasts[0].id);
            }

            // Create toast element
            const toastId = 'toast-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
            const toast = this.createToastElement(toastId, message, type, settings);

            // Add to container
            this.container.appendChild(toast);

            // Track toast
            const toastObj = {
                id: toastId,
                element: toast,
                timer: null,
                isPaused: false
            };
            this.toasts.push(toastObj);

            // Show with animation
            setTimeout(() => {
                toast.classList.add('show');
            }, 10);

            // Auto-remove after duration
            if (settings.duration > 0) {
                this.startTimer(toastObj, settings.duration);
            }

            // Pause on hover
            if (settings.pauseOnHover) {
                toast.addEventListener('mouseenter', () => {
                    this.pauseTimer(toastObj);
                });
                toast.addEventListener('mouseleave', () => {
                    this.resumeTimer(toastObj, settings.duration);
                });
            }

            return toastId;
        },

        /**
         * Create toast element
         */
        createToastElement: function(id, message, type, settings) {
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            toast.id = id;

            // Icon
            let iconHTML = '';
            if (settings.showIcon) {
                iconHTML = `<div class="toast-icon">${this.getIcon(type)}</div>`;
            }

            // Parse message (can be string or object with title/message)
            let contentHTML = '';
            if (typeof message === 'object' && message.title) {
                contentHTML = `
                    <div class="toast-content">
                        <div class="toast-title">${this.escapeHtml(message.title)}</div>
                        <div class="toast-message">${this.escapeHtml(message.message || '')}</div>
                    </div>
                `;
            } else {
                contentHTML = `<div class="toast-content">${this.escapeHtml(message)}</div>`;
            }

            // Close button
            let closeHTML = '';
            if (settings.showClose) {
                closeHTML = '<button class="toast-close">×</button>';
            }

            // Progress bar
            let progressHTML = '';
            if (settings.duration > 0) {
                progressHTML = '<div class="toast-progress"></div>';
            }

            toast.innerHTML = iconHTML + contentHTML + closeHTML + progressHTML;

            // Close button handler
            if (settings.showClose) {
                const closeBtn = toast.querySelector('.toast-close');
                closeBtn.addEventListener('click', () => {
                    this.remove(id);
                });
            }

            return toast;
        },

        /**
         * Start auto-remove timer
         */
        startTimer: function(toastObj, duration) {
            const progressBar = toastObj.element.querySelector('.toast-progress');
            
            if (progressBar) {
                progressBar.style.width = '100%';
                progressBar.style.transition = `width ${duration}ms linear`;
                setTimeout(() => {
                    progressBar.style.width = '0%';
                }, 10);
            }

            toastObj.timer = setTimeout(() => {
                this.remove(toastObj.id);
            }, duration);
        },

        /**
         * Pause timer
         */
        pauseTimer: function(toastObj) {
            if (toastObj.timer) {
                clearTimeout(toastObj.timer);
                toastObj.isPaused = true;

                const progressBar = toastObj.element.querySelector('.toast-progress');
                if (progressBar) {
                    const currentWidth = progressBar.offsetWidth;
                    progressBar.style.transition = 'none';
                    progressBar.style.width = currentWidth + 'px';
                }
            }
        },

        /**
         * Resume timer
         */
        resumeTimer: function(toastObj, originalDuration) {
            if (toastObj.isPaused) {
                const progressBar = toastObj.element.querySelector('.toast-progress');
                
                if (progressBar) {
                    const currentWidth = progressBar.offsetWidth;
                    const totalWidth = toastObj.element.offsetWidth;
                    const remainingTime = (currentWidth / totalWidth) * originalDuration;

                    progressBar.style.transition = `width ${remainingTime}ms linear`;
                    progressBar.style.width = '0%';

                    toastObj.timer = setTimeout(() => {
                        this.remove(toastObj.id);
                    }, remainingTime);
                }

                toastObj.isPaused = false;
            }
        },

        /**
         * Remove toast
         */
        remove: function(toastId) {
            const index = this.toasts.findIndex(t => t.id === toastId);
            if (index === -1) return;

            const toastObj = this.toasts[index];
            const toast = toastObj.element;

            // Clear timer
            if (toastObj.timer) {
                clearTimeout(toastObj.timer);
            }

            // Remove with animation
            toast.classList.add('removing');
            setTimeout(() => {
                toast.remove();
                this.toasts.splice(index, 1);
            }, this.config.animationDuration);
        },

        /**
         * Remove all toasts
         */
        removeAll: function() {
            [...this.toasts].forEach(toast => {
                this.remove(toast.id);
            });
        },

        /**
         * Shorthand methods
         */
        success: function(message, options) {
            return this.show(message, 'success', options);
        },

        error: function(message, options) {
            return this.show(message, 'error', options);
        },

        warning: function(message, options) {
            return this.show(message, 'warning', options);
        },

        info: function(message, options) {
            return this.show(message, 'info', options);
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
        }
    };

    // Auto-initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            ToastNotifications.init();
        });
    } else {
        ToastNotifications.init();
    }

    // Export
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = ToastNotifications;
    } else if (typeof define === 'function' && define.amd) {
        define([], function() { return ToastNotifications; });
    } else {
        window.ToastNotifications = ToastNotifications;
    }

})(window, document);