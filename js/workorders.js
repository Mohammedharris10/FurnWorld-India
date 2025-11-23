// Work Orders Management Module
class WorkOrdersManager {
    constructor() {
        this.workorders = [];
        this.filteredWorkorders = [];
        this.init();
    }

    init() {
        this.loadWorkOrders();
        this.setupEventListeners();
    }

    setupEventListeners() {
        const addBtn = document.getElementById('addWorkOrderBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showWorkOrderModal());
        }

        const exportBtn = document.getElementById('exportWorkOrdersBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportToExcel());
        }

        const searchInput = document.getElementById('workordersSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.filterWorkOrders(e.target.value));
        }

        const dateFilter = document.getElementById('workordersDateFilter');
        if (dateFilter) {
            dateFilter.addEventListener('change', (e) => this.filterByDate(e.target.value));
        }

        const todayBtn = document.getElementById('filterTodayBtn');
        if (todayBtn) {
            todayBtn.addEventListener('click', () => this.filterToday());
        }
    }

    loadWorkOrders() {
        const data = localStorage.getItem('furnworld_workorders');
        this.workorders = data ? JSON.parse(data) : [];
        this.filteredWorkorders = [...this.workorders];
        this.renderTable();
    }

    saveWorkOrders() {
        localStorage.setItem('furnworld_workorders', JSON.stringify(this.workorders));
        this.loadWorkOrders();
        if (window.dashboard) {
            window.dashboard.loadDashboardStats();
        }
    }

    filterWorkOrders(searchTerm) {
        const term = searchTerm.toLowerCase();
        this.filteredWorkorders = this.workorders.filter(wo => 
            wo.workOrderId.toLowerCase().includes(term) ||
            wo.customerName.toLowerCase().includes(term) ||
            wo.productDetails.toLowerCase().includes(term) ||
            wo.assignedTo.toLowerCase().includes(term)
        );
        this.renderTable();
    }

    filterByDate(dateString) {
        if (!dateString) {
            this.filteredWorkorders = [...this.workorders];
        } else {
            const filterDate = new Date(dateString).toDateString();
            this.filteredWorkorders = this.workorders.filter(wo => {
                const woDate = new Date(wo.orderDate).toDateString();
                return woDate === filterDate;
            });
        }
        this.renderTable();
    }

    filterToday() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('workordersDateFilter').value = today;
        this.filterByDate(today);
    }

    renderTable() {
        const tbody = document.getElementById('workordersTableBody');
        if (!tbody) return;

        if (this.filteredWorkorders.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="10" class="empty-state">
                        <i class="fas fa-clipboard-list"></i>
                        <p>No work orders found</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.filteredWorkorders.map(wo => `
            <tr>
                <td>${this.escapeHtml(wo.workOrderId)}</td>
                <td>${this.formatDate(wo.orderDate)}</td>
                <td>${this.escapeHtml(wo.customerName)}</td>
                <td>${this.escapeHtml(wo.productDetails)}</td>
                <td>${wo.quantity}</td>
                <td><span class="status-badge ${wo.status}">${wo.status}</span></td>
                <td><span class="status-badge ${wo.priority}">${wo.priority}</span></td>
                <td>${this.escapeHtml(wo.assignedTo)}</td>
                <td>${wo.completionDate ? this.formatDate(wo.completionDate) : '-'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-primary btn-sm" onclick="workOrdersManager.editWorkOrder('${wo.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="workOrdersManager.deleteWorkOrder('${wo.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    showWorkOrderModal(workOrderId = null) {
        const workOrder = workOrderId ? this.workorders.find(wo => wo.id === workOrderId) : null;
        const isEdit = !!workOrder;

        // Get customer names for dropdown
        const customers = JSON.parse(localStorage.getItem('furnworld_customers') || '[]');
        const customerOptions = customers.map(c => ({ value: c.customerName, label: c.customerName }));

        const modal = this.createModal({
            title: isEdit ? 'Edit Work Order' : 'Add New Work Order',
            workOrderId: workOrderId,
            fields: [
                { name: 'workOrderId', label: 'Work Order ID', type: 'text', value: workOrder?.workOrderId || '', required: true },
                { name: 'orderDate', label: 'Order Date', type: 'date', value: workOrder?.orderDate ? workOrder.orderDate.split('T')[0] : new Date().toISOString().split('T')[0], required: true },
                { 
                    name: 'customerName', 
                    label: 'Customer Name', 
                    type: 'select', 
                    value: workOrder?.customerName || '',
                    options: customerOptions.length > 0 ? customerOptions : [{ value: '', label: 'No customers available' }],
                    required: true 
                },
                { name: 'productDetails', label: 'Product Details', type: 'textarea', value: workOrder?.productDetails || '', required: true },
                { name: 'quantity', label: 'Quantity', type: 'number', value: workOrder?.quantity || '', required: true, step: '1' },
                { 
                    name: 'status', 
                    label: 'Status', 
                    type: 'select', 
                    value: workOrder?.status || 'pending',
                    options: [
                        { value: 'pending', label: 'Pending' },
                        { value: 'in_progress', label: 'In Progress' },
                        { value: 'completed', label: 'Completed' },
                        { value: 'cancelled', label: 'Cancelled' }
                    ],
                    required: true 
                },
                { 
                    name: 'priority', 
                    label: 'Priority', 
                    type: 'select', 
                    value: workOrder?.priority || 'medium',
                    options: [
                        { value: 'low', label: 'Low' },
                        { value: 'medium', label: 'Medium' },
                        { value: 'high', label: 'High' },
                        { value: 'urgent', label: 'Urgent' }
                    ],
                    required: true 
                },
                { name: 'assignedTo', label: 'Assigned To', type: 'text', value: workOrder?.assignedTo || '', required: true },
                { name: 'completionDate', label: 'Completion Date', type: 'date', value: workOrder?.completionDate ? workOrder.completionDate.split('T')[0] : '', required: false }
            ],
            onSubmit: (formData) => {
                if (isEdit) {
                    this.updateWorkOrder(workOrderId, formData);
                } else {
                    this.addWorkOrder(formData);
                }
            }
        });

        document.getElementById('modalContainer').appendChild(modal);
        this.showModal(modal);
    }

    addWorkOrder(formData) {
        const newWorkOrder = {
            id: this.generateId(),
            workOrderId: formData.workOrderId,
            orderDate: new Date(formData.orderDate).toISOString(),
            customerName: formData.customerName,
            productDetails: formData.productDetails,
            quantity: parseInt(formData.quantity),
            status: formData.status,
            priority: formData.priority,
            assignedTo: formData.assignedTo,
            completionDate: formData.completionDate ? new Date(formData.completionDate).toISOString() : null,
            createdAt: new Date().toISOString()
        };

        this.workorders.push(newWorkOrder);
        this.saveWorkOrders();
        this.closeModal();
        this.showToast('Work order added successfully', 'success');
    }

    updateWorkOrder(workOrderId, formData) {
        const index = this.workorders.findIndex(wo => wo.id === workOrderId);
        if (index !== -1) {
            this.workorders[index] = {
                ...this.workorders[index],
                workOrderId: formData.workOrderId,
                orderDate: new Date(formData.orderDate).toISOString(),
                customerName: formData.customerName,
                productDetails: formData.productDetails,
                quantity: parseInt(formData.quantity),
                status: formData.status,
                priority: formData.priority,
                assignedTo: formData.assignedTo,
                completionDate: formData.completionDate ? new Date(formData.completionDate).toISOString() : null
            };
            this.saveWorkOrders();
            this.closeModal();
            this.showToast('Work order updated successfully', 'success');
        }
    }

    editWorkOrder(workOrderId) {
        this.showWorkOrderModal(workOrderId);
    }

    deleteWorkOrder(workOrderId) {
        if (confirm('Are you sure you want to delete this work order?')) {
            this.workorders = this.workorders.filter(wo => wo.id !== workOrderId);
            this.saveWorkOrders();
            this.showToast('Work order deleted successfully', 'success');
        }
    }

    exportToExcel() {
        if (typeof ExcelExport !== 'undefined') {
            const data = this.workorders.map(wo => ({
                'Work Order ID': wo.workOrderId,
                'Order Date': this.formatDate(wo.orderDate),
                'Customer Name': wo.customerName,
                'Product Details': wo.productDetails,
                'Quantity': wo.quantity,
                'Status': wo.status,
                'Priority': wo.priority,
                'Assigned To': wo.assignedTo,
                'Completion Date': wo.completionDate ? this.formatDate(wo.completionDate) : '-'
            }));

            ExcelExport.exportToExcel(data, 'Work_Orders');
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
                    <button class="modal-close" onclick="workOrdersManager.closeModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="workOrderForm">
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
                                           step="${field.step || ''}"
                                           ${field.required ? 'required' : ''}>
                                </div>
                            `;
                        }).join('')}
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" onclick="workOrdersManager.closeModal()">Cancel</button>
                    <button type="button" class="btn btn-primary" onclick="workOrdersManager.submitWorkOrderForm()">Save</button>
                </div>
            </div>
        `;

        if (config.workOrderId) {
            modal.dataset.workOrderId = config.workOrderId;
        }

        return modal;
    }

    submitWorkOrderForm() {
        const form = document.getElementById('workOrderForm');
        if (form && form.checkValidity()) {
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            const modal = document.querySelector('.modal.active');
            if (modal) {
                const workOrderId = modal.dataset.workOrderId;
                if (workOrderId) {
                    this.updateWorkOrder(workOrderId, data);
                } else {
                    this.addWorkOrder(data);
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

// Initialize work orders manager
let workOrdersManager;
document.addEventListener('DOMContentLoaded', () => {
    workOrdersManager = new WorkOrdersManager();
});

