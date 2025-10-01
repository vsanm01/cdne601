/**
 * Form Validator v1.0.0
 * A standalone CDN script for form validation
 * Matches ecomcdn.txt theme styling
 * 
 * Usage:
 * <script src="form-validator.js"></script>
 * <script>
 *   FormValidator.init({
 *     formId: 'checkout-form',
 *     rules: {
 *       mobile: { required: true, pattern: /^\d{10}$/, message: 'Enter valid 10-digit mobile' }
 *     }
 *   });
 * </script>
 */

(function(window, document) {
    'use strict';

    const FormValidator = {
        version: '1.0.0',
        config: {
            formId: '',
            errorClass: 'error',
            successClass: 'success',
            errorMessageClass: 'error-message',
            showSuccessState: false,
            validateOnBlur: true,
            validateOnInput: false,
            rules: {},
            customMessages: {},
            onValidate: null,
            onSuccess: null,
            onError: null
        },
        validators: {},

        /**
         * Initialize the form validator
         */
        init: function(options) {
            this.config = Object.assign({}, this.config, options);
            this.injectStyles();
            this.setupDefaultValidators();
            this.setupEventListeners();
            return this;
        },

        /**
         * Inject required CSS styles
         */
        injectStyles: function() {
            if (document.getElementById('form-validator-styles')) return;

            const styles = `
/* Form Validator Styles - Matching ecomcdn.txt theme */
.form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 20px;
}

.form-group.has-title {
    position: relative;
    margin-top: 8px;
}

.form-group.has-title label {
    position: absolute;
    top: -8px;
    left: 12px;
    background: white;
    padding: 0 8px;
    font-size: 12px;
    font-weight: 600;
    color: #495057;
    z-index: 1;
}

.form-group label {
    font-weight: 600;
    color: #495057;
    font-size: 14px;
}

.form-group input,
.form-group select,
.form-group textarea {
    padding: 12px 16px;
    border: 1px solid #dee2e6;
    border-radius: 8px;
    outline: none;
    font-size: 16px;
    transition: all 0.3s;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
    border-color: #007bff;
    box-shadow: 0 0 0 3px rgba(0,123,255,0.1);
}

.form-group input::placeholder,
.form-group textarea::placeholder {
    color: #6c757d;
}

.form-group input.error,
.form-group select.error,
.form-group textarea.error {
    border-color: #dc3545;
    background: #fff5f5;
}

.form-group input.error:focus,
.form-group select.error:focus,
.form-group textarea.error:focus {
    box-shadow: 0 0 0 3px rgba(220,53,69,0.1);
}

.form-group input.success,
.form-group select.success,
.form-group textarea.success {
    border-color: #28a745;
    background: #f1f9f3;
}

.form-group input.success:focus,
.form-group select.success:focus,
.form-group textarea.success:focus {
    box-shadow: 0 0 0 3px rgba(40,167,69,0.1);
}

.error-message {
    color: #dc3545;
    font-size: 12px;
    margin-top: 4px;
    display: none;
    animation: fadeIn 0.3s ease;
}

.error-message.show {
    display: block;
}

.success-message {
    color: #28a745;
    font-size: 12px;
    margin-top: 4px;
    display: none;
    animation: fadeIn 0.3s ease;
}

.success-message.show {
    display: block;
}

@keyframes fadeIn {
    from { opacity: 0; transform: translateY(-5px); }
    to { opacity: 1; transform: translateY(0); }
}

/* Input icons for validation state */
.input-wrapper {
    position: relative;
}

.input-wrapper input,
.input-wrapper select,
.input-wrapper textarea {
    padding-right: 40px;
}

.validation-icon {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 18px;
    display: none;
}

.validation-icon.error {
    color: #dc3545;
    display: block;
}

.validation-icon.success {
    color: #28a745;
    display: block;
}

/* Mobile responsive */
@media (max-width: 768px) {
    .form-group input,
    .form-group select,
    .form-group textarea {
        padding: 10px 14px;
    }
}
            `;

            const styleSheet = document.createElement('style');
            styleSheet.id = 'form-validator-styles';
            styleSheet.textContent = styles;
            document.head.appendChild(styleSheet);
        },

        /**
         * Setup default validators
         */
        setupDefaultValidators: function() {
            // Required validator
            this.addValidator('required', function(value) {
                return value !== null && value !== undefined && value.toString().trim() !== '';
            }, 'This field is required');

            // Email validator
            this.addValidator('email', function(value) {
                if (!value) return true;
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
            }, 'Please enter a valid email address');

            // Mobile (10 digits) validator
            this.addValidator('mobile', function(value) {
                if (!value) return true;
                return /^\d{10}$/.test(value);
            }, 'Please enter a valid 10-digit mobile number');

            // Number validator
            this.addValidator('number', function(value) {
                if (!value) return true;
                return !isNaN(value) && !isNaN(parseFloat(value));
            }, 'Please enter a valid number');

            // Min length validator
            this.addValidator('minLength', function(value, min) {
                if (!value) return true;
                return value.toString().length >= min;
            }, 'Minimum {param} characters required');

            // Max length validator
            this.addValidator('maxLength', function(value, max) {
                if (!value) return true;
                return value.toString().length <= max;
            }, 'Maximum {param} characters allowed');

            // Pattern validator
            this.addValidator('pattern', function(value, pattern) {
                if (!value) return true;
                return pattern.test(value);
            }, 'Invalid format');

            // Min value validator
            this.addValidator('min', function(value, min) {
                if (!value) return true;
                return parseFloat(value) >= min;
            }, 'Minimum value is {param}');

            // Max value validator
            this.addValidator('max', function(value, max) {
                if (!value) return true;
                return parseFloat(value) <= max;
            }, 'Maximum value is {param}');
        },

        /**
         * Add custom validator
         */
        addValidator: function(name, validatorFn, defaultMessage) {
            this.validators[name] = {
                validate: validatorFn,
                message: defaultMessage
            };
        },

        /**
         * Setup event listeners
         */
        setupEventListeners: function() {
            const form = document.getElementById(this.config.formId);
            if (!form) {
                console.error('Form not found:', this.config.formId);
                return;
            }

            // Get all inputs
            const inputs = form.querySelectorAll('input, select, textarea');

            inputs.forEach(input => {
                const fieldName = input.name || input.id;
                if (!fieldName || !this.config.rules[fieldName]) return;

                // Validate on blur
                if (this.config.validateOnBlur) {
                    input.addEventListener('blur', () => {
                        this.validateField(input, fieldName);
                    });
                }

                // Validate on input (real-time)
                if (this.config.validateOnInput) {
                    input.addEventListener('input', () => {
                        this.validateField(input, fieldName);
                    });
                }

                // Special handling for mobile numbers
                if (this.config.rules[fieldName].mobile || fieldName === 'mobile') {
                    input.addEventListener('input', function() {
                        this.value = this.value.replace(/[^0-9]/g, '');
                        if (this.value.length > 10) {
                            this.value = this.value.slice(0, 10);
                        }
                    });
                }
            });

            // Form submit
            form.addEventListener('submit', (e) => {
                if (!this.validateForm()) {
                    e.preventDefault();
                    return false;
                }
            });
        },

        /**
         * Validate single field
         */
        validateField: function(input, fieldName) {
            const rules = this.config.rules[fieldName];
            if (!rules) return true;

            const value = input.value;
            let isValid = true;
            let errorMessage = '';

            // Check each rule
            for (let rule in rules) {
                if (rule === 'message') continue;

                const validator = this.validators[rule];
                if (!validator) continue;

                const ruleValue = rules[rule];
                const valid = validator.validate(value, ruleValue);

                if (!valid) {
                    isValid = false;
                    errorMessage = rules.message || 
                                 this.config.customMessages[fieldName] || 
                                 validator.message.replace('{param}', ruleValue);
                    break;
                }
            }

            // Update UI
            this.updateFieldUI(input, isValid, errorMessage);

            // Callback
            if (typeof this.config.onValidate === 'function') {
                this.config.onValidate(fieldName, isValid, errorMessage);
            }

            return isValid;
        },

        /**
         * Update field UI
         */
        updateFieldUI: function(input, isValid, errorMessage) {
            const formGroup = input.closest('.form-group');
            if (!formGroup) return;

            // Remove existing states
            input.classList.remove('error', 'success');

            // Get or create error message element
            let errorEl = formGroup.querySelector('.error-message');
            if (!errorEl) {
                errorEl = document.createElement('div');
                errorEl.className = 'error-message';
                formGroup.appendChild(errorEl);
            }

            if (!isValid) {
                // Error state
                input.classList.add('error');
                errorEl.textContent = errorMessage;
                errorEl.classList.add('show');
            } else {
                // Success state
                if (this.config.showSuccessState && input.value) {
                    input.classList.add('success');
                }
                errorEl.classList.remove('show');
            }
        },

        /**
         * Validate entire form
         */
        validateForm: function() {
            const form = document.getElementById(this.config.formId);
            if (!form) return false;

            let isValid = true;
            const inputs = form.querySelectorAll('input, select, textarea');

            inputs.forEach(input => {
                const fieldName = input.name || input.id;
                if (fieldName && this.config.rules[fieldName]) {
                    if (!this.validateField(input, fieldName)) {
                        isValid = false;
                        
                        // Focus first error field
                        if (isValid === false && input === inputs[0]) {
                            input.focus();
                        }
                    }
                }
            });

            // Callbacks
            if (isValid && typeof this.config.onSuccess === 'function') {
                this.config.onSuccess(this.getFormData());
            } else if (!isValid && typeof this.config.onError === 'function') {
                this.config.onError();
            }

            return isValid;
        },

        /**
         * Get form data
         */
        getFormData: function() {
            const form = document.getElementById(this.config.formId);
            if (!form) return {};

            const formData = new FormData(form);
            const data = {};

            for (let [key, value] of formData.entries()) {
                data[key] = value;
            }

            return data;
        },

        /**
         * Reset form validation
         */
        reset: function() {
            const form = document.getElementById(this.config.formId);
            if (!form) return;

            const inputs = form.querySelectorAll('input, select, textarea');
            inputs.forEach(input => {
                input.classList.remove('error', 'success');
                const formGroup = input.closest('.form-group');
                if (formGroup) {
                    const errorEl = formGroup.querySelector('.error-message');
                    if (errorEl) {
                        errorEl.classList.remove('show');
                    }
                }
            });
        },

        /**
         * Clear all error messages
         */
        clearErrors: function() {
            const form = document.getElementById(this.config.formId);
            if (!form) return;

            const errorMessages = form.querySelectorAll('.error-message');
            errorMessages.forEach(el => el.classList.remove('show'));

            const inputs = form.querySelectorAll('input.error, select.error, textarea.error');
            inputs.forEach(input => input.classList.remove('error'));
        },

        /**
         * Show error for specific field
         */
        showError: function(fieldName, message) {
            const form = document.getElementById(this.config.formId);
            if (!form) return;

            const input = form.querySelector(`[name="${fieldName}"], #${fieldName}`);
            if (input) {
                this.updateFieldUI(input, false, message);
            }
        }
    };

    // Export
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = FormValidator;
    } else if (typeof define === 'function' && define.amd) {
        define([], function() { return FormValidator; });
    } else {
        window.FormValidator = FormValidator;
    }

})(window, document);