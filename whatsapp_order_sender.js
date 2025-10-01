/**
 * WhatsApp Order Sender v1.0.0
 * A standalone CDN script for sending orders via WhatsApp
 * Matches ecomcdn.txt theme styling
 * 
 * Usage:
 * <script src="whatsapp-order-sender.js"></script>
 * <script>
 *   WhatsAppOrderSender.init({
 *     phoneNumber: '1234567890',
 *     currency: '₹',
 *     deliveryCharge: 50
 *   });
 * </script>
 */

(function(window, document) {
    'use strict';

    const WhatsAppOrderSender = {
        version: '1.0.0',
        config: {
            phoneNumber: '',
            countryCode: '91',
            currency: '₹',
            deliveryCharge: 50,
            pickupCharge: 0,
            businessName: 'Our Store',
            orderPrefix: 'ORD',
            includeSummary: true,
            includeTimestamp: true,
            includeWebsite: true
        },

        /**
         * Initialize the WhatsApp order sender
         */
        init: function(options) {
            this.config = Object.assign({}, this.config, options);
            return this;
        },

        /**
         * Generate order ID
         */
        generateOrderId: function() {
            const timestamp = Date.now().toString(36).toUpperCase();
            const random = Math.random().toString(36).substring(2, 5).toUpperCase();
            return `${this.config.orderPrefix}-${timestamp}${random}`;
        },

        /**
         * Format order data for WhatsApp
         */
        formatOrderMessage: function(orderData) {
            let message = '';

            // Header
            message += `*${this.config.businessName.toUpperCase()} - NEW ORDER*%0A`;
            message += `${'═'.repeat(30)}%0A%0A`;

            // Order ID
            if (this.config.includeTimestamp) {
                const orderId = this.generateOrderId();
                message += `*Order ID:* ${orderId}%0A`;
            }

            // Customer Information
            message += `*CUSTOMER DETAILS*%0A`;
            message += `${'-'.repeat(30)}%0A`;
            message += `*Name:* ${this.encodeText(orderData.name)}%0A`;
            message += `*Mobile:* ${orderData.mobile}%0A`;
            
            if (orderData.email) {
                message += `*Email:* ${this.encodeText(orderData.email)}%0A`;
            }

            message += `%0A`;

            // Delivery Information
            message += `*DELIVERY DETAILS*%0A`;
            message += `${'-'.repeat(30)}%0A`;
            message += `*Method:* ${orderData.deliveryType === 'delivery' ? 'Home Delivery 🚚' : 'Self Pickup 🏪'}%0A`;
            
            if (orderData.address && orderData.deliveryType === 'delivery') {
                message += `*Address:* ${this.encodeText(orderData.address)}%0A`;
            }

            message += `%0A`;

            // Order Items
            message += `*ORDER ITEMS*%0A`;
            message += `${'═'.repeat(30)}%0A`;

            let subtotal = 0;
            orderData.items.forEach((item, index) => {
                const itemTotal = item.price * item.quantity;
                subtotal += itemTotal;
                
                message += `${index + 1}. *${this.encodeText(item.name)}*%0A`;
                message += `   Qty: ${item.quantity} × ${this.config.currency}${item.price} = ${this.config.currency}${itemTotal}%0A`;
                
                if (item.category) {
                    message += `   Category: ${this.encodeText(item.category)}%0A`;
                }
            });

            message += `%0A`;

            // Pricing Summary
            if (this.config.includeSummary) {
                message += `*PRICE SUMMARY*%0A`;
                message += `${'-'.repeat(30)}%0A`;
                message += `Subtotal: ${this.config.currency}${subtotal}%0A`;
                
                const deliveryFee = orderData.deliveryType === 'delivery' ? 
                                   this.config.deliveryCharge : 
                                   this.config.pickupCharge;
                
                if (deliveryFee > 0) {
                    message += `Delivery Fee: ${this.config.currency}${deliveryFee}%0A`;
                }
                
                message += `${'-'.repeat(30)}%0A`;
                message += `*TOTAL: ${this.config.currency}${subtotal + deliveryFee}*%0A`;
                message += `${'═'.repeat(30)}%0A`;
            }

            // Timestamp
            if (this.config.includeTimestamp) {
                message += `%0A*Order Date:* ${this.formatDate()}%0A`;
                message += `*Order Time:* ${this.formatTime()}%0A`;
            }

            // Website
            if (this.config.includeWebsite) {
                message += `*Website:* ${window.location.origin}%0A`;
            }

            message += `%0A_Order placed via WhatsApp Order System_`;

            return message;
        },

        /**
         * Encode text for WhatsApp URL
         */
        encodeText: function(text) {
            return encodeURIComponent(text)
                .replace(/%20/g, ' ')
                .replace(/\(/g, '%28')
                .replace(/\)/g, '%29');
        },

        /**
         * Format current date
         */
        formatDate: function() {
            const now = new Date();
            const options = { year: 'numeric', month: 'long', day: 'numeric' };
            return now.toLocaleDateString('en-US', options);
        },

        /**
         * Format current time
         */
        formatTime: function() {
            const now = new Date();
            return now.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
            });
        },

        /**
         * Generate WhatsApp URL
         */
        generateWhatsAppUrl: function(message) {
            const phone = this.config.countryCode + this.config.phoneNumber.replace(/\D/g, '');
            return `https://wa.me/${phone}?text=${message}`;
        },

        /**
         * Validate order data
         */
        validateOrderData: function(orderData) {
            const errors = [];

            if (!orderData.name || orderData.name.trim() === '') {
                errors.push('Name is required');
            }

            if (!orderData.mobile || orderData.mobile.trim() === '') {
                errors.push('Mobile number is required');
            } else if (!/^\d{10}$/.test(orderData.mobile)) {
                errors.push('Mobile number must be 10 digits');
            }

            if (orderData.deliveryType === 'delivery' && (!orderData.address || orderData.address.trim() === '')) {
                errors.push('Address is required for home delivery');
            }

            if (!orderData.items || orderData.items.length === 0) {
                errors.push('Cart is empty');
            }

            return errors;
        },

        /**
         * Send order to WhatsApp
         */
        sendOrder: function(orderData) {
            // Validate
            const errors = this.validateOrderData(orderData);
            if (errors.length > 0) {
                return {
                    success: false,
                    errors: errors
                };
            }

            // Format message
            const message = this.formatOrderMessage(orderData);

            // Generate URL
            const url = this.generateWhatsAppUrl(message);

            // Open WhatsApp
            window.open(url, '_blank');

            return {
                success: true,
                url: url,
                message: message
            };
        },

        /**
         * Create simple order object
         */
        createOrder: function(name, mobile, items, deliveryType, address, email) {
            return {
                name: name,
                mobile: mobile,
                email: email || '',
                deliveryType: deliveryType || 'delivery',
                address: address || '',
                items: items
            };
        },

        /**
         * Get formatted preview (for display purposes)
         */
        getOrderPreview: function(orderData) {
            const message = this.formatOrderMessage(orderData);
            return decodeURIComponent(message.replace(/%0A/g, '\n'));
        }
    };

    // Export
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = WhatsAppOrderSender;
    } else if (typeof define === 'function' && define.amd) {
        define([], function() { return WhatsAppOrderSender; });
    } else {
        window.WhatsAppOrderSender = WhatsAppOrderSender;
    }

})(window, document);