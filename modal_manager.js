/**
 * Modal Manager v1.0.0
 * A standalone CDN script for managing modals/popups
 * Matches ecomcdn.txt theme styling
 * 
 * Usage:
 * <script src="modal-manager.js"></script>
 * <script>
 *   ModalManager.create({
 *     id: 'my-modal',
 *     title: 'Modal Title',
 *     content: '<p>Modal content</p>',
 *     onOpen: function() { },
 *     onClose: function() { }
 *   });
 * </script>
 */

(function(window, document) {
    'use strict';

    const ModalManager = {
        version: '1.0.0',
        modals: {},
        activeModals: [],
        config: {
            closeOnEscape: true,
            closeOnBackdrop: true,
            lockBodyScroll: true,
            animationDuration: 300
        },

        /**
         * Initialize the modal manager
         */
        init: function(options) {
            this.config = Object.assign({}, this.config, options);
            this.injectStyles();
            this.setupGlobalListeners();
            return this;
        },

        /**
         * Inject required CSS styles
         */
        injectStyles: function() {
            if (document.getElementById('modal-manager-styles')) return;

            const styles = `
/* Modal Manager Styles - Matching ecomcdn.txt theme */
.modal-overlay {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.5);
    z-index: 2000;
    backdrop-filter: blur(2px);
    opacity: 0;
    transition: opacity 0.3s ease;
}

.modal-overlay.active {
    display: block;
    opacity: 1;
}

.modal-container {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) scale(0.9);
    background: white;
    width: 90%;
    max-width: 600px;
    max-height: 85vh;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
    transition: transform 0.3s ease;
}

.modal-overlay.active .modal-container {
    transform: translate(-50%, -50%) scale(1);
}

.modal-header {
    padding: 24px;
    border-bottom: 1px solid #e9ecef;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f8f9fa;
}

.modal-title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #212529;
}

.modal-close {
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
    padding: 0;
}

.modal-close:hover {
    background: #e9ecef;
    color: #495057;
}

.modal-body {
    padding: 24px;
    max-height: calc(85vh - 150px);
    overflow-y: auto;
}

.modal-footer {
    padding: 24px;
    border-top: 1px solid #e9ecef;
    background: #f8f9fa;
    display: flex;
    gap: 12px;
    justify-content: flex-end;
}

.modal-btn {
    padding: 12px 24px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
    transition: all 0.3s;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.modal-btn-primary {
    background: #007bff;
    color: white;
}

.modal-btn-primary:hover {
    background: #0056b3;
    transform: translateY(-1px);
}

.modal-btn-secondary {
    background: #6c757d;
    color: white;
}

.modal-btn-secondary:hover {
    background: #545b62;
    transform: translateY(-1px);
}

.modal-btn-success {
    background: #28a745;
    color: white;
}

.modal-btn-success:hover {
    background: #218838;
    transform: translateY(-1px);
}

.modal-btn-danger {
    background: #dc3545;
    color: white;
}

.modal-btn-danger:hover {
    background: #c82333;
    transform: translateY(-1px);
}

/* Scrollbar for modal body */
.modal-body::-webkit-scrollbar {
    width: 8px;
}

.modal-body::-webkit-scrollbar-track {
    background: #f1f3f4;
}

.modal-body::-webkit-scrollbar-thumb {
    background: #dee2e6;
    border-radius: 4px;
}

.modal-body::-webkit-scrollbar-thumb:hover {
    background: #adb5bd;
}

/* Mobile responsive */
@media (max-width: 768px) {
    .modal-container {
        width: 95%;
        max-height: 90vh;
    }
    
    .modal-header {
        padding: 20px;
    }
    
    .modal-body {
        padding: 20px;
        max-height: calc(90vh - 140px);
    }
    
    .modal-footer {
        padding: 20px;
        flex-direction: column;
    }
    
    .modal-btn {
        width: 100%;
    }
}

/* Body scroll lock */
body.modal-open {
    overflow: hidden;
}
            `;

            const styleSheet = document.createElement('style');
            styleSheet.id = 'modal-manager-styles';
            styleSheet.textContent = styles;
            document.head.appendChild(styleSheet);
        },

        /**
         * Setup global event listeners
         */
        setupGlobalListeners: function() {
            // Escape key to close
            if (this.config.closeOnEscape) {
                document.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape' && this.activeModals.length > 0) {
                        const topModal = this.activeModals[this.activeModals.length - 1];
                        this.close(topModal);
                    }
                });
            }
        },

        /**
         * Create modal
         */
        create: function(options) {
            const defaults = {
                id: 'modal-' + Date.now(),
                title: 'Modal',
                content: '',
                footer: null,
                width: '600px',
                closeButton: true,
                closeOnBackdrop: this.config.closeOnBackdrop,
                onOpen: null,
                onClose: null,
                buttons: []
            };

            const settings = Object.assign({}, defaults, options);

            // Create modal HTML
            const modal = this.createModalHTML(settings);
            document.body.appendChild(modal);

            // Store modal
            this.modals[settings.id] = {
                element: modal,
                settings: settings
            };

            // Setup event listeners
            this.setupModalListeners(settings.id);

            return settings.id;
        },

        /**
         * Create modal HTML
         */
        createModalHTML: function(settings) {
            const overlay = document.createElement('div');
            overlay.className = 'modal-overlay';
            overlay.id = settings.id;

            const container = document.createElement('div');
            container.className = 'modal-container';
            container.style.maxWidth = settings.width;

            // Header
            const header = document.createElement('div');
            header.className = 'modal-header';
            header.innerHTML = `
                <h3 class="modal-title">${this.escapeHtml(settings.title)}</h3>
                ${settings.closeButton ? '<button class="modal-close">×</button>' : ''}
            `;

            // Body
            const body = document.createElement('div');
            body.className = 'modal-body';
            if (typeof settings.content === 'string') {
                body.innerHTML = settings.content;
            } else if (settings.content instanceof HTMLElement) {
                body.appendChild(settings.content);
            }

            // Footer
            const footer = document.createElement('div');
            footer.className = 'modal-footer';
            
            if (settings.footer) {
                if (typeof settings.footer === 'string') {
                    footer.innerHTML = settings.footer;
                } else if (settings.footer instanceof HTMLElement) {
                    footer.appendChild(settings.footer);
                }
            } else if (settings.buttons && settings.buttons.length > 0) {
                settings.buttons.forEach(btn => {
                    const button = document.createElement('button');
                    button.className = `modal-btn modal-btn-${btn.type || 'primary'}`;
                    button.textContent = btn.text;
                    button.onclick = btn.onClick || (() => this.close(settings.id));
                    footer.appendChild(button);
                });
            }

            // Assemble
            container.appendChild(header);
            container.appendChild(body);
            if (settings.footer || settings.buttons.length > 0) {
                container.appendChild(footer);
            }
            overlay.appendChild(container);

            return overlay;
        },

        /**
         * Setup modal event listeners
         */
        setupModalListeners: function(modalId) {
            const modal = this.modals[modalId];
            if (!modal) return;

            const overlay = modal.element;
            const closeBtn = overlay.querySelector('.modal-close');

            // Close button
            if (closeBtn) {
                closeBtn.addEventListener('click', () => this.close(modalId));
            }

            // Click outside to close
            if (modal.settings.closeOnBackdrop) {
                overlay.addEventListener('click', (e) => {
                    if (e.target === overlay) {
                        this.close(modalId);
                    }
                });
            }
        },

        /**
         * Open modal
         */
        open: function(modalId) {
            const modal = this.modals[modalId];
            if (!modal) {
                console.error('Modal not found:', modalId);
                return;
            }

            const overlay = modal.element;
            overlay.classList.add('active');

            // Lock body scroll
            if (this.config.lockBodyScroll) {
                document.body.classList.add('modal-open');
            }

            // Track active modals
            if (!this.activeModals.includes(modalId)) {
                this.activeModals.push(modalId);
            }

            // Callback
            if (typeof modal.settings.onOpen === 'function') {
                modal.settings.onOpen();
            }
        },

        /**
         * Close modal
         */
        close: function(modalId) {
            const modal = this.modals[modalId];
            if (!modal) return;

            const overlay = modal.element;
            overlay.classList.remove('active');

            // Remove from active modals
            const index = this.activeModals.indexOf(modalId);
            if (index > -1) {
                this.activeModals.splice(index, 1);
            }

            // Unlock body scroll if no modals are active
            if (this.activeModals.length === 0 && this.config.lockBodyScroll) {
                document.body.classList.remove('modal-open');
            }

            // Callback
            if (typeof modal.settings.onClose === 'function') {
                modal.settings.onClose();
            }
        },

        /**
         * Toggle modal
         */
        toggle: function(modalId) {
            const modal = this.modals[modalId];
            if (!modal) return;

            if (this.activeModals.includes(modalId)) {
                this.close(modalId);
            } else {
                this.open(modalId);
            }
        },

        /**
         * Destroy modal
         */
        destroy: function(modalId) {
            const modal = this.modals[modalId];
            if (!modal) return;

            this.close(modalId);
            modal.element.remove();
            delete this.modals[modalId];
        },

        /**
         * Update modal content
         */
        updateContent: function(modalId, content) {
            const modal = this.modals[modalId];
            if (!modal) return;

            const body = modal.element.querySelector('.modal-body');
            if (body) {
                if (typeof content === 'string') {
                    body.innerHTML = content;
                } else if (content instanceof HTMLElement) {
                    body.innerHTML = '';
                    body.appendChild(content);
                }
            }
        },

        /**
         * Update modal title
         */
        updateTitle: function(modalId, title) {
            const modal = this.modals[modalId];
            if (!modal) return;

            const titleEl = modal.element.querySelector('.modal-title');
            if (titleEl) {
                titleEl.textContent = title;
            }
        },

        /**
         * Check if modal is open
         */
        isOpen: function(modalId) {
            return this.activeModals.includes(modalId);
        },

        /**
         * Close all modals
         */
        closeAll: function() {
            [...this.activeModals].forEach(modalId => {
                this.close(modalId);
            });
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
         * Show confirmation dialog
         */
        confirm: function(options) {
            const defaults = {
                title: 'Confirm',
                message: 'Are you sure?',
                confirmText: 'Confirm',
                cancelText: 'Cancel',
                confirmType: 'primary',
                onConfirm: null,
                onCancel: null
            };

            const settings = Object.assign({}, defaults, options);

            const modalId = this.create({
                title: settings.title,
                content: `<p style="font-size: 16px; color: #212529; line-height: 1.6;">${this.escapeHtml(settings.message)}</p>`,
                buttons: [
                    {
                        text: settings.cancelText,
                        type: 'secondary',
                        onClick: () => {
                            this.close(modalId);
                            if (typeof settings.onCancel === 'function') {
                                settings.onCancel();
                            }
                        }
                    },
                    {
                        text: settings.confirmText,
                        type: settings.confirmType,
                        onClick: () => {
                            this.close(modalId);
                            if (typeof settings.onConfirm === 'function') {
                                settings.onConfirm();
                            }
                        }
                    }
                ]
            });

            this.open(modalId);
            return modalId;
        },

        /**
         * Show alert dialog
         */
        alert: function(options) {
            const defaults = {
                title: 'Alert',
                message: '',
                buttonText: 'OK',
                onClose: null
            };

            const settings = Object.assign({}, defaults, options);

            const modalId = this.create({
                title: settings.title,
                content: `<p style="font-size: 16px; color: #212529; line-height: 1.6;">${this.escapeHtml(settings.message)}</p>`,
                buttons: [
                    {
                        text: settings.buttonText,
                        type: 'primary',
                        onClick: () => {
                            this.close(modalId);
                            if (typeof settings.onClose === 'function') {
                                settings.onClose();
                            }
                        }
                    }
                ]
            });

            this.open(modalId);
            return modalId;
        }
    };

    // Auto-initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            ModalManager.init();
        });
    } else {
        ModalManager.init();
    }

    // Export
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = ModalManager;
    } else if (typeof define === 'function' && define.amd) {
        define([], function() { return ModalManager; });
    } else {
        window.ModalManager = ModalManager;
    }

})(window, document);