// Referral and Order System
class OrderSystem {
    constructor() {
        this.referralCode = this.getReferralCodeFromUrl();
        this.salesId = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.validateReferral();
        this.updatePriceDisplay();
    }

    // Get referral code from URL
    getReferralCodeFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('ref');
    }

    // Validate referral code
    validateReferral() {
        if (!this.referralCode) {
            // No referral code, order will not be assigned to any sales
            return;
        }

        const users = this.getUsers();
        const salesUser = users.find(user => 
            user.role === 'sales' && 
            user.referralCode === this.referralCode &&
            user.status === 'active'
        );

        if (salesUser) {
            this.salesId = salesUser.id;
        } else {
            // Invalid or inactive referral code
            console.warn('Invalid or inactive referral code');
            this.referralCode = null;
        }
    }

    // Bind events
    bindEvents() {
        // Website type change
        document.getElementById('websiteType').addEventListener('change', () => {
            this.updatePriceDisplay();
        });

        // Form submission
        document.getElementById('orderForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitOrder();
        });
    }

    // Update price display
    updatePriceDisplay() {
        const select = document.getElementById('websiteType');
        const selectedOption = select.options[select.selectedIndex];
        const priceInfo = document.getElementById('priceInfo');
        const selectedPrice = document.getElementById('selectedPrice');

        if (selectedOption && selectedOption.dataset.price) {
            const price = parseInt(selectedOption.dataset.price);
            if (price > 0) {
                selectedPrice.textContent = this.formatCurrency(price);
                priceInfo.style.display = 'block';
            } else {
                selectedPrice.textContent = 'Konsultasi dengan tim kami';
                priceInfo.style.display = 'block';
            }
        } else {
            priceInfo.style.display = 'none';
        }
    }

    // Submit order
    submitOrder() {
        const formData = this.getFormData();
        
        if (!this.validateForm(formData)) {
            return;
        }

        const order = this.createOrder(formData);
        this.saveOrder(order);
        this.showOrderSuccess(order);
    }

    // Get form data
    getFormData() {
        return {
            buyerName: document.getElementById('buyerName').value.trim(),
            buyerEmail: document.getElementById('buyerEmail').value.trim(),
            buyerPhone: document.getElementById('buyerPhone').value.trim(),
            websiteType: document.getElementById('websiteType').value,
            notes: document.getElementById('notes').value.trim()
        };
    }

    // Validate form
    validateForm(formData) {
        if (!formData.buyerName) {
            this.showAlert('Nama lengkap wajib diisi', 'error');
            return false;
        }

        if (!formData.buyerEmail || !this.isValidEmail(formData.buyerEmail)) {
            this.showAlert('Email tidak valid', 'error');
            return false;
        }

        if (!formData.buyerPhone) {
            this.showAlert('Nomor WhatsApp wajib diisi', 'error');
            return false;
        }

        if (!formData.websiteType) {
            this.showAlert('Jenis website wajib dipilih', 'error');
            return false;
        }

        return true;
    }

    // Validate email format
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Create order object
    createOrder(formData) {
        const select = document.getElementById('websiteType');
        const selectedOption = select.options[select.selectedIndex];
        const price = parseInt(selectedOption.dataset.price) || 0;

        return {
            id: this.generateOrderId(),
            orderCode: this.generateOrderCode(),
            buyerName: formData.buyerName,
            buyerEmail: formData.buyerEmail,
            buyerPhone: formData.buyerPhone,
            websiteType: formData.websiteType,
            price: price,
            notes: formData.notes,
            status: 'waiting', // waiting, paid, processing, completed
            salesId: this.salesId,
            referralCode: this.referralCode,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    }

    // Generate unique order ID
    generateOrderId() {
        return 'order_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Generate order code (ORD-YYYYMMDD-###)
    generateOrderCode() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        
        return `ORD-${year}${month}${day}-${randomNum}`;
    }

    // Save order to localStorage
    saveOrder(order) {
        const orders = this.getOrders();
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));
    }

    // Show order success message
    showOrderSuccess(order) {
        // Hide form
        document.getElementById('orderForm').style.display = 'none';
        
        // Show success message
        const successDiv = document.getElementById('orderSuccess');
        successDiv.style.display = 'block';
        
        // Set order code
        document.getElementById('orderCode').textContent = order.orderCode;

        // Store order code for tracking page
        sessionStorage.setItem('lastOrderCode', order.orderCode);
    }

    // Show alert message
    showAlert(message, type = 'error') {
        const alert = document.getElementById('alert');
        if (alert) {
            alert.textContent = message;
            alert.className = `alert alert-${type} show`;
            
            setTimeout(() => {
                alert.classList.remove('show');
            }, 5000);
        }
    }

    // Format currency
    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    }

    // Get users from localStorage
    getUsers() {
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
    }

    // Get orders from localStorage
    getOrders() {
        const orders = localStorage.getItem('orders');
        return orders ? JSON.parse(orders) : [];
    }
}

// Initialize order system
document.addEventListener('DOMContentLoaded', () => {
    window.orderSystem = new OrderSystem();
});