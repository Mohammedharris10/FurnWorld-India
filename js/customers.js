// Customers Management Module
class CustomersManager {
    constructor() {
        this.customers = [];
        this.filteredCustomers = [];
        this.init();
    }

    init() {
        this.loadCustomers();
        this.setupEventListeners();
    }

    setupEventListeners() {
        const addBtn = document.getElementById('addCustomerBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showCustomerModal());
        }

        const exportBtn = document.getElementById('exportCustomersBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportToExcel());
        }

        const searchInput = document.getElementById('customersSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.filterCustomers(e.target.value));
        }
    }

    loadCustomers() {
        const data = localStorage.getItem('furnworld_customers');
        this.customers = data ? JSON.parse(data) : [];
        this.filteredCustomers = [...this.customers];
        this.renderTable();
    }

    saveCustomers() {
        localStorage.setItem('furnworld_customers', JSON.stringify(this.customers));
        this.loadCustomers();
        if (window.dashboard) {
            window.dashboard.loadDashboardStats();
        }
    }

    filterCustomers(searchTerm) {
        const term = searchTerm.toLowerCase();
        this.filteredCustomers = this.customers.filter(customer => 
            customer.customerName.toLowerCase().includes(term) ||
            customer.customerId.toLowerCase().includes(term) ||
            customer.contactNumber.includes(term) ||
            customer.email.toLowerCase().includes(term)
        );
        this.renderTable();
    }

    renderTable() {
        const tbody = document.getElementById('customersTableBody');
        if (!tbody) return;

        if (this.filteredCustomers.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="empty-state">
                        <i class="fas fa-users"></i>
                        <p>No customers found</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.filteredCustomers.map(customer => `
            <tr>
                <td>${this.escapeHtml(customer.customerId)}</td>
                <td>${this.escapeHtml(customer.customerName)}</td>
                <td>${this.escapeHtml(customer.contactNumber)}</td>
                <td>${this.escapeHtml(customer.email)}</td>
                <td>${this.escapeHtml(customer.address)}</td>
                <td>${customer.totalOrders || 0}</td>
                <td>${customer.lastOrderDate ? this.formatDate(customer.lastOrderDate) : '-'}</td>
                <td><span class="status-badge ${customer.status}">${customer.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-primary btn-sm" onclick="customersManager.editCustomer('${customer.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="customersManager.deleteCustomer('${customer.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    showCustomerModal(customerId = null) {
        const customer = customerId ? this.customers.find(c => c.id === customerId) : null;
        const isEdit = !!customer;

        const modal = this.createModal({
            title: isEdit ? 'Edit Customer' : 'Add New Customer',
            customerId: customerId,
            fields: [
                { name: 'customerId', label: 'Customer ID', type: 'text', value: customer?.customerId || '', required: true },
                { name: 'customerName', label: 'Customer Name', type: 'text', value: customer?.customerName || '', required: true },
                { name: 'contactNumber', label: 'Contact Number', type: 'tel', value: customer?.contactNumber || '', required: true },
                { name: 'email', label: 'Email', type: 'email', value: customer?.email || '', required: true },
                { name: 'address', label: 'Address', type: 'textarea', value: customer?.address || '', required: true },
                { name: 'totalOrders', label: 'Total Orders', type: 'number', value: customer?.totalOrders || 0, required: false },
                { name: 'lastOrderDate', label: 'Last Order Date', type: 'date', value: customer?.lastOrderDate ? customer.lastOrderDate.split('T')[0] : '', required: false },
                { 
                    name: 'status', 
                    label: 'Status', 
                    type: 'select', 
                    value: customer?.status || 'active',
                    options: [
                        { value: 'active', label: 'Active' },
                        { value: 'inactive', label: 'Inactive' }
                    ],
                    required: true 
                }
            ],
            onSubmit: (formData) => {
                if (isEdit) {
                    this.updateCustomer(customerId, formData);
                } else {
                    this.addCustomer(formData);
                }
            }
        });

        document.getElementById('modalContainer').appendChild(modal);
        this.showModal(modal);
    }

    addCustomer(formData) {
        const newCustomer = {
            id: this.generateId(),
            customerId: formData.customerId,
            customerName: formData.customerName,
            contactNumber: formData.contactNumber,
            email: formData.email,
            address: formData.address,
            totalOrders: parseInt(formData.totalOrders) || 0,
            lastOrderDate: formData.lastOrderDate ? new Date(formData.lastOrderDate).toISOString() : null,
            status: formData.status,
            createdAt: new Date().toISOString()
        };

        this.customers.push(newCustomer);
        this.saveCustomers();
        this.closeModal();
        this.showToast('Customer added successfully', 'success');
    }

    updateCustomer(customerId, formData) {
        const index = this.customers.findIndex(c => c.id === customerId);
        if (index !== -1) {
            this.customers[index] = {
                ...this.customers[index],
                customerId: formData.customerId,
                customerName: formData.customerName,
                contactNumber: formData.contactNumber,
                email: formData.email,
                address: formData.address,
                totalOrders: parseInt(formData.totalOrders) || 0,
                lastOrderDate: formData.lastOrderDate ? new Date(formData.lastOrderDate).toISOString() : null,
                status: formData.status
            };
            this.saveCustomers();
            this.closeModal();
            this.showToast('Customer updated successfully', 'success');
        }
    }

    editCustomer(customerId) {
        this.showCustomerModal(customerId);
    }

    deleteCustomer(customerId) {
        if (confirm('Are you sure you want to delete this customer?')) {
            this.customers = this.customers.filter(c => c.id !== customerId);
            this.saveCustomers();
            this.showToast('Customer deleted successfully', 'success');
        }
    }

    exportToExcel() {
        if (typeof ExcelExport !== 'undefined') {
            const data = this.customers.map(c => ({
                'Customer ID': c.customerId,
                'Customer Name': c.customerName,
                'Contact Number': c.contactNumber,
                'Email': c.email,
                'Address': c.address,
                'Total Orders': c.totalOrders || 0,
                'Last Order Date': c.lastOrderDate ? this.formatDate(c.lastOrderDate) : '-',
                'Status': c.status
            }));

            ExcelExport.exportToExcel(data, 'Customer_Details');
            this.showToast('Excel file exported successfully', 'success');
        }
    }

    createModal(config) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${config.title}</h3>
                    <button class="modal-close" onclick="customersManager.closeModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="customerForm">
                        ${config.fields.map(field => {
                            if (field.type === 'select') {
                                return `
                                    <div class="form-group">
                                        <label for="${field.name}">${field.label}</label>
                                        <select id="${field.name}" name="${field.name}" ${field.required ? 'required' : ''}>
                                            ${field.options.map(opt => 
                                                `<option value="${opt.value}" ${opt.value === field.value ? 'selected' : ''}>${opt.label}</option>`
                                            ).join('')}
                                        </select>
                                    </div>
                                `;
                            }
                            if (field.type === 'textarea') {
                                return `
                                    <div class="form-group">
                                        <label for="${field.name}">${field.label}</label>
                                        <textarea id="${field.name}" name="${field.name}" ${field.required ? 'required' : ''}>${field.value || ''}</textarea>
                                    </div>
                                `;
                            }
                            return `
                                <div class="form-group">
                                    <label for="${field.name}">${field.label}</label>
                                    <input type="${field.type}" 
                                           id="${field.name}" 
                                           name="${field.name}" 
                                           value="${field.value || ''}"
                                           ${field.required ? 'required' : ''}>
                                </div>
                            `;
                        }).join('')}
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" onclick="customersManager.closeModal()">Cancel</button>
                    <button type="button" class="btn btn-primary" onclick="customersManager.submitCustomerForm()">Save</button>
                </div>
            </div>
        `;

        if (config.customerId) {
            modal.dataset.customerId = config.customerId;
        }

        return modal;
    }

    submitCustomerForm() {
        const form = document.getElementById('customerForm');
        if (form && form.checkValidity()) {
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            const modal = document.querySelector('.modal.active');
            if (modal) {
                const customerId = modal.dataset.customerId;
                if (customerId) {
                    this.updateCustomer(customerId, data);
                } else {
                    this.addCustomer(data);
                }
            }
        } else {
            form.reportValidity();
        }
    }

    showModal(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        const modal = document.querySelector('.modal.active');
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
            document.body.style.overflow = '';
        }
    }

    showToast(message, type = 'success') {
        if (window.dashboard) {
            window.dashboard.showToast(message, type);
        }
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize customers manager
let customersManager;
document.addEventListener('DOMContentLoaded', () => {
    customersManager = new CustomersManager();
});

