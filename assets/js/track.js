// Order Tracking System
class TrackingSystem {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
    }

    // Bind events
    bindEvents() {
        document.getElementById('trackBtn').addEventListener('click', () => {
            this.trackOrder();
        });

        // Allow Enter key to submit
        document.getElementById('orderCode').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.trackOrder();
            }
        });
    }

    // Track order
    trackOrder() {
        const orderCode = document.getElementById('orderCode').value.trim();
        
        if (!orderCode) {
            this.showAlert('Masukkan kode pesanan', 'error');
            return;
        }

        const order = this.findOrderByCode(orderCode);
        
        if (order) {
            this.displayOrderResult(order);
        } else {
            this.showAlert('Pesanan tidak ditemukan. Periksa kembali kode pesanan Anda.', 'error');
        }
    }

    // Find order by code
    findOrderByCode(orderCode) {
        const orders = this.getOrders();
        return orders.find(order => order.orderCode.toLowerCase() === orderCode.toLowerCase());
    }

    // Display order result
    displayOrderResult(order) {
        // Hide tracking form
        document.getElementById('trackingForm').style.display = 'none';
        
        // Show result
        document.getElementById('trackingResult').style.display = 'block';
        
        // Populate order data
        document.getElementById('resultOrderCode').textContent = order.orderCode;
        document.getElementById('resultBuyerName').textContent = order.buyerName;
        document.getElementById('resultBuyerEmail').textContent = order.buyerEmail;
        document.getElementById('resultBuyerPhone').textContent = order.buyerPhone;
        document.getElementById('resultWebsiteType').textContent = order.websiteType;
        document.getElementById('resultPrice').textContent = this.formatCurrency(order.price);
        document.getElementById('resultNotes').textContent = order.notes || '-';
        
        // Format order date
        const orderDate = new Date(order.createdAt);
        document.getElementById('resultOrderDate').textContent = 
            orderDate.toLocaleDateString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

        // Get sales info
        const salesInfo = this.getSalesInfo(order.salesId);
        document.getElementById('resultSales').textContent = salesInfo;

        // Display status badge
        this.displayStatusBadge(order.status);

        // Scroll to result
        document.getElementById('trackingResult').scrollIntoView({ 
            behavior: 'smooth' 
        });
    }

    // Get sales info
    getSalesInfo(salesId) {
        if (!salesId) {
            return 'Tidak ada sales terkait';
        }

        const users = this.getUsers();
        const sales = users.find(user => user.id === salesId);
        
        if (sales) {
            return `${sales.name} (${sales.email})`;
        }
        
        return 'Sales tidak ditemukan';
    }

    // Display status badge
    displayStatusBadge(status) {
        const badgeContainer = document.getElementById('orderStatusBadge');
        
        const statusConfig = {
            'waiting': {
                text: 'Menunggu Pembayaran',
                class: 'badge-pending'
            },
            'paid': {
                text: 'Dibayar',
                class: 'badge-paid'
            },
            'processing': {
                text: 'Dalam Proses',
                class: 'badge-processing'
            },
            'completed': {
                text: 'Selesai',
                class: 'badge-completed'
            }
        };

        const config = statusConfig[status] || statusConfig['waiting'];
        
        badgeContainer.innerHTML = `
            <span class="badge ${config.class}" style="font-size: 1.1rem; padding: 0.5rem 1.5rem;">
                ${config.text}
            </span>
        `;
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
        if (amount === 0) {
            return 'Konsultasi';
        }
        
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    }

    // Get orders from localStorage
    getOrders() {
        const orders = localStorage.getItem('orders');
        return orders ? JSON.parse(orders) : [];
    }

    // Get users from localStorage
    getUsers() {
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
    }
}

// Initialize tracking system
document.addEventListener('DOMContentLoaded', () => {
    window.trackingSystem = new TrackingSystem();
});