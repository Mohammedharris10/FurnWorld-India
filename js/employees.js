// Employee Salary Management Module
class EmployeesManager {
    constructor() {
        this.employees = [];
        this.filteredEmployees = [];
        this.init();
    }

    init() {
        this.loadEmployees();
        this.setupEventListeners();
    }

    setupEventListeners() {
        const addBtn = document.getElementById('addEmployeeBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showEmployeeModal());
        }

        const exportBtn = document.getElementById('exportEmployeesBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportToExcel());
        }

        const searchInput = document.getElementById('employeesSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.filterEmployees(e.target.value));
        }

        const dateFilter = document.getElementById('employeesDateFilter');
        if (dateFilter) {
            dateFilter.addEventListener('change', (e) => this.filterByDate(e.target.value));
        }

        const clearDateBtn = document.getElementById('clearDateFilterBtn');
        if (clearDateBtn) {
            clearDateBtn.addEventListener('click', () => this.clearDateFilter());
        }
    }

    loadEmployees() {
        const data = localStorage.getItem('furnworld_employees');
        this.employees = data ? JSON.parse(data) : [];
        this.filteredEmployees = [...this.employees];
        this.renderTable();
    }

    saveEmployees() {
        localStorage.setItem('furnworld_employees', JSON.stringify(this.employees));
        this.loadEmployees();
        if (window.dashboard) {
            window.dashboard.loadDashboardStats();
        }
    }

    filterEmployees(searchTerm) {
        const term = searchTerm.toLowerCase();
        this.filteredEmployees = this.employees.filter(emp => 
            emp.employeeName.toLowerCase().includes(term) ||
            emp.employeeId.toLowerCase().includes(term) ||
            emp.designation.toLowerCase().includes(term)
        );
        this.renderTable();
    }

    filterByDate(dateString) {
        if (!dateString) {
            this.filteredEmployees = [...this.employees];
        } else {
            const filterDate = new Date(dateString).toDateString();
            this.filteredEmployees = this.employees.filter(emp => {
                const empDate = new Date(emp.date).toDateString();
                return empDate === filterDate;
            });
        }
        this.renderTable();
    }

    clearDateFilter() {
        document.getElementById('employeesDateFilter').value = '';
        this.filteredEmployees = [...this.employees];
        this.renderTable();
    }

    calculateTotalSalary(dailyRate, hoursWorked, overtimeHours) {
        const regularHours = Math.min(hoursWorked, 8); // Assuming 8 hours is standard
        const overtimeRate = dailyRate / 8 * 1.5; // 1.5x for overtime
        const regularPay = (dailyRate / 8) * regularHours;
        const overtimePay = overtimeHours * overtimeRate;
        return regularPay + overtimePay;
    }

    renderTable() {
        const tbody = document.getElementById('employeesTableBody');
        if (!tbody) return;

        if (this.filteredEmployees.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="10" class="empty-state">
                        <i class="fas fa-user-tie"></i>
                        <p>No employee records found</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.filteredEmployees.map(emp => `
            <tr>
                <td>${this.escapeHtml(emp.employeeId)}</td>
                <td>${this.escapeHtml(emp.employeeName)}</td>
                <td>${this.formatDate(emp.date)}</td>
                <td>${this.escapeHtml(emp.designation)}</td>
                <td>₹${emp.dailyRate.toFixed(2)}</td>
                <td>${emp.hoursWorked}</td>
                <td>${emp.overtimeHours || 0}</td>
                <td>₹${emp.totalSalary.toFixed(2)}</td>
                <td><span class="status-badge ${emp.paymentStatus}">${emp.paymentStatus}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-primary btn-sm" onclick="employeesManager.editEmployee('${emp.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="employeesManager.deleteEmployee('${emp.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    showEmployeeModal(employeeId = null) {
        const employee = employeeId ? this.employees.find(e => e.id === employeeId) : null;
        const isEdit = !!employee;

        const modal = this.createModal({
            title: isEdit ? 'Edit Employee Record' : 'Add New Employee Record',
            employeeId: employeeId,
            fields: [
                { name: 'employeeId', label: 'Employee ID', type: 'text', value: employee?.employeeId || '', required: true },
                { name: 'employeeName', label: 'Employee Name', type: 'text', value: employee?.employeeName || '', required: true },
                { name: 'date', label: 'Date', type: 'date', value: employee?.date ? employee.date.split('T')[0] : new Date().toISOString().split('T')[0], required: true },
                { name: 'designation', label: 'Designation', type: 'text', value: employee?.designation || '', required: true },
                { name: 'dailyRate', label: 'Daily Rate (₹)', type: 'number', value: employee?.dailyRate || '', required: true, step: '0.01' },
                { name: 'hoursWorked', label: 'Hours Worked', type: 'number', value: employee?.hoursWorked || '', required: true, step: '0.5', min: '0', max: '24' },
                { name: 'overtimeHours', label: 'Overtime Hours', type: 'number', value: employee?.overtimeHours || 0, required: false, step: '0.5', min: '0' },
                { 
                    name: 'paymentStatus', 
                    label: 'Payment Status', 
                    type: 'select', 
                    value: employee?.paymentStatus || 'unpaid',
                    options: [
                        { value: 'paid', label: 'Paid' },
                        { value: 'unpaid', label: 'Unpaid' },
                        { value: 'pending', label: 'Pending' }
                    ],
                    required: true 
                }
            ],
            onSubmit: (formData) => {
                if (isEdit) {
                    this.updateEmployee(employeeId, formData);
                } else {
                    this.addEmployee(formData);
                }
            }
        });

        document.getElementById('modalContainer').appendChild(modal);
        this.showModal(modal);

        // Add event listeners for auto-calculation
        const dailyRateInput = modal.querySelector('#dailyRate');
        const hoursWorkedInput = modal.querySelector('#hoursWorked');
        const overtimeHoursInput = modal.querySelector('#overtimeHours');

        if (dailyRateInput && hoursWorkedInput && overtimeHoursInput) {
            const calculateTotal = () => {
                const dailyRate = parseFloat(dailyRateInput.value) || 0;
                const hoursWorked = parseFloat(hoursWorkedInput.value) || 0;
                const overtimeHours = parseFloat(overtimeHoursInput.value) || 0;
                const total = this.calculateTotalSalary(dailyRate, hoursWorked, overtimeHours);
                
                // Show calculated total
                const totalDisplay = modal.querySelector('#totalSalaryDisplay');
                if (totalDisplay) {
                    totalDisplay.textContent = `Total Salary: ₹${total.toFixed(2)}`;
                }
            };

            // Calculate on input change
            dailyRateInput.addEventListener('input', calculateTotal);
            hoursWorkedInput.addEventListener('input', calculateTotal);
            overtimeHoursInput.addEventListener('input', calculateTotal);
            
            // Calculate initial value
            setTimeout(calculateTotal, 100);
        }
    }

    addEmployee(formData) {
        const dailyRate = parseFloat(formData.dailyRate);
        const hoursWorked = parseFloat(formData.hoursWorked);
        const overtimeHours = parseFloat(formData.overtimeHours) || 0;
        const totalSalary = this.calculateTotalSalary(dailyRate, hoursWorked, overtimeHours);

        const newEmployee = {
            id: this.generateId(),
            employeeId: formData.employeeId,
            employeeName: formData.employeeName,
            date: new Date(formData.date).toISOString(),
            designation: formData.designation,
            dailyRate: dailyRate,
            hoursWorked: hoursWorked,
            overtimeHours: overtimeHours,
            totalSalary: totalSalary,
            paymentStatus: formData.paymentStatus,
            createdAt: new Date().toISOString()
        };

        this.employees.push(newEmployee);
        this.saveEmployees();
        this.closeModal();
        this.showToast('Employee record added successfully', 'success');
    }

    updateEmployee(employeeId, formData) {
        const index = this.employees.findIndex(e => e.id === employeeId);
        if (index !== -1) {
            const dailyRate = parseFloat(formData.dailyRate);
            const hoursWorked = parseFloat(formData.hoursWorked);
            const overtimeHours = parseFloat(formData.overtimeHours) || 0;
            const totalSalary = this.calculateTotalSalary(dailyRate, hoursWorked, overtimeHours);

            this.employees[index] = {
                ...this.employees[index],
                employeeId: formData.employeeId,
                employeeName: formData.employeeName,
                date: new Date(formData.date).toISOString(),
                designation: formData.designation,
                dailyRate: dailyRate,
                hoursWorked: hoursWorked,
                overtimeHours: overtimeHours,
                totalSalary: totalSalary,
                paymentStatus: formData.paymentStatus
            };
            this.saveEmployees();
            this.closeModal();
            this.showToast('Employee record updated successfully', 'success');
        }
    }

    editEmployee(employeeId) {
        this.showEmployeeModal(employeeId);
    }

    deleteEmployee(employeeId) {
        if (confirm('Are you sure you want to delete this employee record?')) {
            this.employees = this.employees.filter(e => e.id !== employeeId);
            this.saveEmployees();
            this.showToast('Employee record deleted successfully', 'success');
        }
    }

    exportToExcel() {
        if (typeof ExcelExport !== 'undefined') {
            const data = this.employees.map(emp => ({
                'Employee ID': emp.employeeId,
                'Employee Name': emp.employeeName,
                'Date': this.formatDate(emp.date),
                'Designation': emp.designation,
                'Daily Rate (₹)': emp.dailyRate.toFixed(2),
                'Hours Worked': emp.hoursWorked,
                'Overtime Hours': emp.overtimeHours || 0,
                'Total Salary (₹)': emp.totalSalary.toFixed(2),
                'Payment Status': emp.paymentStatus
            }));

            ExcelExport.exportToExcel(data, 'Employee_Salary_Details');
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
                    <button class="modal-close" onclick="employeesManager.closeModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="employeeForm">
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
                            return `
                                <div class="form-group">
                                    <label for="${field.name}">${field.label}</label>
                                    <input type="${field.type}" 
                                           id="${field.name}" 
                                           name="${field.name}" 
                                           value="${field.value || ''}"
                                           step="${field.step || ''}"
                                           min="${field.min || ''}"
                                           max="${field.max || ''}"
                                           ${field.required ? 'required' : ''}>
                                </div>
                            `;
                        }).join('')}
                        <div class="form-group" id="totalSalaryDisplay" style="padding: 12px; background: #f0f9ff; border-radius: 8px; font-weight: 600; color: var(--primary-color);">
                            Total Salary: ₹0.00
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" onclick="employeesManager.closeModal()">Cancel</button>
                    <button type="button" class="btn btn-primary" onclick="employeesManager.submitEmployeeForm()">Save</button>
                </div>
            </div>
        `;

        if (config.employeeId) {
            modal.dataset.employeeId = config.employeeId;
        }

        return modal;
    }

    submitEmployeeForm() {
        const form = document.getElementById('employeeForm');
        if (form && form.checkValidity()) {
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            const modal = document.querySelector('.modal.active');
            if (modal) {
                const employeeId = modal.dataset.employeeId;
                if (employeeId) {
                    this.updateEmployee(employeeId, data);
                } else {
                    this.addEmployee(data);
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

// Initialize employees manager
let employeesManager;
document.addEventListener('DOMContentLoaded', () => {
    employeesManager = new EmployeesManager();
});

