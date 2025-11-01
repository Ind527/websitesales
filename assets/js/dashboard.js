// Sales Dashboard JavaScript
class SalesDashboard {
    constructor() {
        this.auth = new AuthSystem();
        this.currentUser = this.auth.getCurrentUser();
        this.referralCode = this.getReferralCode();
        this.init();
    }

    init() {
        // Check if user is sales
        if (!this.auth.checkRoleAccess(['sales'])) {
            return;
        }

        // Check if sales account is active
        if (!this.isSalesActive()) {
            alert('Akun Anda telah dinonaktifkan. Silakan hubungi admin.');
            this.auth.logout();
            return;
        }

        this.bindEvents();
        this.loadDashboard();
        this.loadOrders();
        this.updateUserInfo();
    }

    // Check if sales account is active
    isSalesActive() {
        const users = this.getUsers();
        const salesUser = users.find(user => user.id === this.currentUser.userId);
        return salesUser && salesUser.status === 'active';
    }

    // Get referral code for current sales
    getReferralCode() {
        const users = this.getUsers();
        const salesUser = users.find(user => user.id === this.currentUser.userId);
        return salesUser ? salesUser.referralCode : '';
    }

    // Update user info in header
    updateUserInfo() {
        const userNameElement = document.getElementById('userName');
        if (userNameElement && this.currentUser) {
            userNameElement.textContent = this.currentUser.name || 'Sales';
        }
    }

    // Bind events
    bindEvents() {
        // Logout
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.auth.logout();
        });

        // Copy referral link
        document.getElementById('copyReferralBtn').addEventListener('click', () => {
            this.copyReferralLink();
        });
    }

    // Load dashboard statistics
    loadDashboard() {
        const orders = this.getOrders();
        const myOrders = orders.filter(order => order.salesId === this.currentUser.userId);
        
        // Count orders
        const totalOrders = myOrders.length;
        
        // Calculate commission (20% of paid orders)
        const paidOrders = myOrders.filter(order => order.status === 'paid');
        const totalCommission = paidOrders.reduce((sum, order) => {
            return sum + (order.price * 0.2); // 20% commission
        }, 0);

        document.getElementById('totalOrders').textContent = totalOrders;
        document.getElementById('totalCommission').textContent = this.formatCurrency(totalCommission);
    }

    // Load orders table
    loadOrders() {
        const orders = this.getOrders();
        const myOrders = orders.filter(order => order.salesId === this.currentUser.userId);
        
        const tbody = document.getElementById('ordersTableBody');
        tbody.innerHTML = '';

        // Sort orders by date (newest first)
        myOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        myOrders.forEach(order => {
            const commission = order.status === 'paid' ? order.price * 0.2 : 0;
            const orderDate = new Date(order.createdAt).toLocaleDateString('id-ID');

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${order.orderCode}</td>
                <td>${order.buyerName}</td>
                <td>${order.websiteType}</td>
                <td>${this.formatCurrency(order.price)}</td>
                <td>${this.formatCurrency(commission)}</td>
                <td><span class="badge badge-${order.status}">${this.getStatusText(order.status)}</span></td>
                <td>${orderDate}</td>
            `;
            tbody.appendChild(row);
        });

        // Show message if no orders
        if (myOrders.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                    Belum ada order dari referral Anda
                </td>
            `;
            tbody.appendChild(row);
        }
    }

    // Copy referral link to clipboard
    copyReferralLink() {
        if (!this.referralCode) {
            alert('Kode referral tidak ditemukan. Silakan hubungi admin.');
            return;
        }

        const referralUrl = `${window.location.origin}/order.html?ref=${this.referralCode}`;
        
        if (navigator.clipboard && window.isSecureContext) {
            // Use clipboard API if available
            navigator.clipboard.writeText(referralUrl).then(() => {
                this.showCopySuccess();
            }).catch(() => {
                this.fallbackCopy(referralUrl);
            });
        } else {
            // Fallback for older browsers
            this.fallbackCopy(referralUrl);
        }
    }

    // Fallback copy method
    fallbackCopy(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.top = '0';
        textArea.style.left = '0';
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            document.execCommand('copy');
            this.showCopySuccess();
        } catch (err) {
            alert('Gagal menyalin link. Silakan salin manual: ' + text);
        }
        
        document.body.removeChild(textArea);
    }

    // Show copy success message
    showCopySuccess() {
        const btn = document.getElementById('copyReferralBtn');
        const originalText = btn.textContent;
        btn.textContent = 'Tersalin!';
        btn.style.background = '#10b981';
        
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '';
        }, 2000);
    }

    // Get status text
    getStatusText(status) {
        const statusMap = {
            'waiting': 'Menunggu Pembayaran',
            'paid': 'Dibayar',
            'processing': 'Dalam Proses',
            'completed': 'Selesai'
        };
        return statusMap[status] || status;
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

// Initialize sales dashboard
const dashboard = new SalesDashboard();