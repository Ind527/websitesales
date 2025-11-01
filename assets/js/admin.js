// Admin Panel JavaScript
class AdminPanel {
    constructor() {
        this.auth = new AuthSystem();
        this.currentUser = this.auth.getCurrentUser();
        this.init();
    }

    init() {
        // Check if user is admin
        if (!this.auth.checkRoleAccess(['admin'])) {
            return;
        }

        this.bindEvents();
        this.loadDashboard();
        this.loadSales();
        this.loadOrders();
        this.updateUserInfo();
    }

    // Update user info in header
    updateUserInfo() {
        const userNameElement = document.getElementById('userName');
        if (userNameElement && this.currentUser) {
            userNameElement.textContent = this.currentUser.name || 'Admin';
        }
    }

    // Bind events
    bindEvents() {
        // Logout
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.auth.logout();
        });

        // Add Sales button
        document.getElementById('addSalesBtn').addEventListener('click', () => {
            this.openSalesModal();
        });

        // Modal close buttons
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeSalesModal();
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.closeSalesModal();
        });

        document.getElementById('closeOrderModal').addEventListener('click', () => {
            this.closeOrderModal();
        });

        document.getElementById('cancelOrderBtn').addEventListener('click', () => {
            this.closeOrderModal();
        });

        // Forms
        document.getElementById('salesForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveSales();
        });

        document.getElementById('orderStatusForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateOrderStatus();
        });

        // Close modal on outside click
        document.getElementById('salesModal').addEventListener('click', (e) => {
            if (e.target.id === 'salesModal') {
                this.closeSalesModal();
            }
        });

        document.getElementById('orderModal').addEventListener('click', (e) => {
            if (e.target.id === 'orderModal') {
                this.closeOrderModal();
            }
        });
    }

    // Load dashboard statistics
    loadDashboard() {
        const users = this.getUsers();
        const orders = this.getOrders();
        
        // Count active sales (exclude admin)
        const salesCount = users.filter(user => user.role === 'sales' && user.status === 'active').length;
        const totalOrders = orders.length;
        
        // Calculate total commission (20% of paid orders)
        const paidOrders = orders.filter(order => order.status === 'paid');
        const totalCommission = paidOrders.reduce((sum, order) => {
            return sum + (order.price * 0.2); // 20% commission
        }, 0);

        document.getElementById('totalSales').textContent = salesCount;
        document.getElementById('totalOrders').textContent = totalOrders;
        document.getElementById('totalCommission').textContent = this.formatCurrency(totalCommission);
    }

    // Load sales table
    loadSales() {
        const users = this.getUsers();
        const salesUsers = users.filter(user => user.role === 'sales');
        const orders = this.getOrders();
        
        const tbody = document.getElementById('salesTableBody');
        tbody.innerHTML = '';

        salesUsers.forEach(sales => {
            // Calculate commission for this sales
            const salesOrders = orders.filter(order => 
                order.salesId === sales.id && order.status === 'paid'
            );
            const commission = salesOrders.reduce((sum, order) => {
                return sum + (order.price * 0.2);
            }, 0);

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${sales.name}</td>
                <td>${sales.email}</td>
                <td>${sales.referralCode || '-'}</td>
                <td><span class="badge ${sales.status === 'active' ? 'badge-success' : 'badge-warning'}">${sales.status}</span></td>
                <td>${this.formatCurrency(commission)}</td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="admin.editSales('${sales.id}')">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="admin.deleteSales('${sales.id}')">Hapus</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    // Load orders table
    loadOrders() {
        const orders = this.getOrders();
        const users = this.getUsers();
        
        const tbody = document.getElementById('ordersTableBody');
        tbody.innerHTML = '';

        orders.forEach(order => {
            const sales = users.find(user => user.id === order.salesId);
            const salesName = sales ? sales.name : '-';

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${order.orderCode}</td>
                <td>${order.buyerName}</td>
                <td>${order.websiteType}</td>
                <td>${this.formatCurrency(order.price)}</td>
                <td><span class="badge badge-${order.status}">${this.getStatusText(order.status)}</span></td>
                <td>${salesName}</td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="admin.editOrderStatus('${order.id}')">Edit Status</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    // Open sales modal
    openSalesModal(salesId = null) {
        const modal = document.getElementById('salesModal');
        const form = document.getElementById('salesForm');
        const title = document.getElementById('modalTitle');
        
        if (salesId) {
            title.textContent = 'Edit Sales';
            this.loadSalesData(salesId);
        } else {
            title.textContent = 'Tambah Sales';
            form.reset();
            document.getElementById('salesReferral').value = this.generateReferralCode();
            document.getElementById('salesId').value = '';
        }
        
        modal.classList.add('show');
    }

    // Close sales modal
    closeSalesModal() {
        document.getElementById('salesModal').classList.remove('show');
    }

    // Load sales data for editing
    loadSalesData(salesId) {
        const users = this.getUsers();
        const sales = users.find(user => user.id === salesId);
        
        if (sales) {
            document.getElementById('salesId').value = sales.id;
            document.getElementById('salesName').value = sales.name;
            document.getElementById('salesEmail').value = sales.email;
            document.getElementById('salesPassword').value = sales.password;
            document.getElementById('salesReferral').value = sales.referralCode || '';
            document.getElementById('salesStatus').value = sales.status;
        }
    }

    // Save sales
    saveSales() {
        const salesId = document.getElementById('salesId').value;
        const name = document.getElementById('salesName').value;
        const email = document.getElementById('salesEmail').value;
        const password = document.getElementById('salesPassword').value;
        const referralCode = document.getElementById('salesReferral').value;
        const status = document.getElementById('salesStatus').value;

        const users = this.getUsers();
        
        // Check if email already exists (for new sales)
        if (!salesId) {
            const emailExists = users.some(user => user.email === email);
            if (emailExists) {
                alert('Email sudah terdaftar!');
                return;
            }
        }

        if (salesId) {
            // Edit existing sales
            const salesIndex = users.findIndex(user => user.id === salesId);
            if (salesIndex !== -1) {
                users[salesIndex].name = name;
                users[salesIndex].email = email;
                users[salesIndex].password = password;
                users[salesIndex].referralCode = referralCode;
                users[salesIndex].status = status;
            }
        } else {
            // Add new sales
            const newSales = {
                id: this.generateId(),
                name: name,
                email: email,
                password: password,
                role: 'sales',
                status: status,
                referralCode: referralCode,
                createdAt: new Date().toISOString()
            };
            users.push(newSales);
        }

        this.saveUsers(users);
        this.closeSalesModal();
        this.loadDashboard();
        this.loadSales();
        
        alert(salesId ? 'Sales berhasil diupdate!' : 'Sales berhasil ditambahkan!');
    }

    // Delete sales
    deleteSales(salesId) {
        if (confirm('Apakah Anda yakin ingin menghapus sales ini?')) {
            const users = this.getUsers();
            const filteredUsers = users.filter(user => user.id !== salesId);
            this.saveUsers(filteredUsers);
            
            this.loadDashboard();
            this.loadSales();
            
            alert('Sales berhasil dihapus!');
        }
    }

    // Edit order status
    editOrderStatus(orderId) {
        const orders = this.getOrders();
        const order = orders.find(o => o.id === orderId);
        
        if (order) {
            document.getElementById('orderId').value = order.id;
            document.getElementById('orderStatus').value = order.status;
            document.getElementById('orderModal').classList.add('show');
        }
    }

    // Close order modal
    closeOrderModal() {
        document.getElementById('orderModal').classList.remove('show');
    }

    // Update order status
    updateOrderStatus() {
        const orderId = document.getElementById('orderId').value;
        const newStatus = document.getElementById('orderStatus').value;

        const orders = this.getOrders();
        const orderIndex = orders.findIndex(o => o.id === orderId);
        
        if (orderIndex !== -1) {
            orders[orderIndex].status = newStatus;
            orders[orderIndex].updatedAt = new Date().toISOString();
            this.saveOrders(orders);
            
            this.closeOrderModal();
            this.loadOrders();
            this.loadDashboard();
            
            alert('Status order berhasil diupdate!');
        }
    }

    // Generate referral code
    generateReferralCode() {
        const timestamp = Date.now().toString();
        const random = Math.random().toString(36).substring(2, 8);
        return 'REF' + timestamp.slice(-6) + random.toUpperCase();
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

    // Generate unique ID
    generateId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Get users from localStorage
    getUsers() {
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
    }

    // Save users to localStorage
    saveUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    }

    // Get orders from localStorage
    getOrders() {
        const orders = localStorage.getItem('orders');
        return orders ? JSON.parse(orders) : [];
    }

    // Save orders to localStorage
    saveOrders(orders) {
        localStorage.setItem('orders', JSON.stringify(orders));
    }
}

// Initialize admin panel
const admin = new AdminPanel();