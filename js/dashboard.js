// Dashboard Navigation Module
class Dashboard {
    constructor() {
        this.currentModule = 'dashboard';
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupMenuToggle();
        this.loadDashboardStats();
    }

    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const module = item.getAttribute('data-module');
                this.switchModule(module);
            });
        });
    }

    switchModule(moduleName) {
        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-module') === moduleName) {
                item.classList.add('active');
            }
        });

        // Hide all module views
        document.querySelectorAll('.module-view').forEach(view => {
            view.classList.remove('active');
        });

        // Show selected module
        const targetView = document.getElementById(`${moduleName}View`);
        if (targetView) {
            targetView.classList.add('active');
            this.currentModule = moduleName;

            // Update page title
            const pageTitle = document.getElementById('pageTitle');
            if (pageTitle) {
                const titles = {
                    dashboard: 'Dashboard',
                    materials: 'Raw Materials',
                    customers: 'Customers',
                    workorders: 'Work Orders',
                    employees: 'Employee Salary'
                };
                pageTitle.textContent = titles[moduleName] || 'Dashboard';
            }

            // Initialize module if needed
            this.initModule(moduleName);
        }

        // Close sidebar on mobile
        if (window.innerWidth <= 1024) {
            document.getElementById('sidebar').classList.remove('active');
        }
    }

    initModule(moduleName) {
        // Load data for the module
        switch(moduleName) {
            case 'materials':
                if (typeof MaterialsManager !== 'undefined') {
                    MaterialsManager.loadMaterials();
                }
                break;
            case 'customers':
                if (typeof CustomersManager !== 'undefined') {
                    CustomersManager.loadCustomers();
                }
                break;
            case 'workorders':
                if (typeof WorkOrdersManager !== 'undefined') {
                    WorkOrdersManager.loadWorkOrders();
                }
                break;
            case 'employees':
                if (typeof EmployeesManager !== 'undefined') {
                    EmployeesManager.loadEmployees();
                }
                break;
        }
    }

    setupMenuToggle() {
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.getElementById('sidebar');

        if (menuToggle && sidebar) {
            menuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('active');
            });

            // Close sidebar when clicking outside on mobile
            document.addEventListener('click', (e) => {
                if (window.innerWidth <= 1024) {
                    if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                        sidebar.classList.remove('active');
                    }
                }
            });
        }
    }

    loadDashboardStats() {
        // Load materials count
        const materials = this.getData('furnworld_materials');
        const materialsCount = document.getElementById('materialsCount');
        if (materialsCount) {
            materialsCount.textContent = materials.length;
        }

        // Load customers count
        const customers = this.getData('furnworld_customers');
        const customersCount = document.getElementById('customersCount');
        if (customersCount) {
            customersCount.textContent = customers.length;
        }

        // Load work orders count
        const workorders = this.getData('furnworld_workorders');
        const workordersCount = document.getElementById('workordersCount');
        if (workordersCount) {
            workordersCount.textContent = workorders.length;
        }

        // Load employees count
        const employees = this.getData('furnworld_employees');
        const employeesCount = document.getElementById('employeesCount');
        if (employeesCount) {
            employeesCount.textContent = employees.length;
        }
    }

    getData(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        if (toast) {
            toast.textContent = message;
            toast.className = `toast ${type} show`;
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new Dashboard();
});

