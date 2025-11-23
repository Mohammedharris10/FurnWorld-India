// Raw Materials Management Module
class MaterialsManager {
    constructor() {
        this.materials = [];
        this.filteredMaterials = [];
        this.init();
    }

    init() {
        this.loadMaterials();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Add material button
        const addBtn = document.getElementById('addMaterialBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showMaterialModal());
        }

        // Export button
        const exportBtn = document.getElementById('exportMaterialsBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportToExcel());
        }

        // Search
        const searchInput = document.getElementById('materialsSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.filterMaterials(e.target.value));
        }
    }

    loadMaterials() {
        const data = localStorage.getItem('furnworld_materials');
        this.materials = data ? JSON.parse(data) : [];
        this.filteredMaterials = [...this.materials];
        this.renderTable();
    }

    saveMaterials() {
        localStorage.setItem('furnworld_materials', JSON.stringify(this.materials));
        this.loadMaterials();
        if (window.dashboard) {
            window.dashboard.loadDashboardStats();
        }
    }

    filterMaterials(searchTerm) {
        const term = searchTerm.toLowerCase();
        this.filteredMaterials = this.materials.filter(material => 
            material.materialName.toLowerCase().includes(term) ||
            material.materialId.toLowerCase().includes(term) ||
            material.category.toLowerCase().includes(term) ||
            material.supplier.toLowerCase().includes(term)
        );
        this.renderTable();
    }

    renderTable() {
        const tbody = document.getElementById('materialsTableBody');
        if (!tbody) return;

        if (this.filteredMaterials.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="empty-state">
                        <i class="fas fa-box-open"></i>
                        <p>No materials found</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.filteredMaterials.map(material => `
            <tr>
                <td>${this.escapeHtml(material.materialId)}</td>
                <td>${this.escapeHtml(material.materialName)}</td>
                <td>${this.escapeHtml(material.category)}</td>
                <td>${material.quantity}</td>
                <td>${this.escapeHtml(material.unit)}</td>
                <td>${this.escapeHtml(material.supplier)}</td>
                <td>${this.formatDate(material.lastUpdated)}</td>
                <td><span class="status-badge ${material.status}">${material.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-primary btn-sm" onclick="materialsManager.editMaterial('${material.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="materialsManager.deleteMaterial('${material.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    showMaterialModal(materialId = null) {
        const material = materialId ? this.materials.find(m => m.id === materialId) : null;
        const isEdit = !!material;

        const modal = this.createModal({
            title: isEdit ? 'Edit Material' : 'Add New Material',
            fields: [
                { name: 'materialId', label: 'Material ID', type: 'text', value: material?.materialId || '', required: true },
                { name: 'materialName', label: 'Material Name', type: 'text', value: material?.materialName || '', required: true },
                { name: 'category', label: 'Category', type: 'text', value: material?.category || '', required: true },
                { name: 'quantity', label: 'Quantity', type: 'number', value: material?.quantity || '', required: true, step: '0.01' },
                { name: 'unit', label: 'Unit', type: 'text', value: material?.unit || '', required: true, placeholder: 'e.g., kg, pcs, liters' },
                { name: 'supplier', label: 'Supplier', type: 'text', value: material?.supplier || '', required: true },
                { 
                    name: 'status', 
                    label: 'Status', 
                    type: 'select', 
                    value: material?.status || 'active',
                    options: [
                        { value: 'active', label: 'Active' },
                        { value: 'inactive', label: 'Inactive' },
                        { value: 'low_stock', label: 'Low Stock' }
                    ],
                    required: true 
                }
            ],
            onSubmit: (formData) => {
                if (isEdit) {
                    this.updateMaterial(materialId, formData);
                } else {
                    this.addMaterial(formData);
                }
            }
        });

        document.getElementById('modalContainer').appendChild(modal);
        this.showModal(modal);
    }

    addMaterial(formData) {
        const newMaterial = {
            id: this.generateId(),
            materialId: formData.materialId,
            materialName: formData.materialName,
            category: formData.category,
            quantity: parseFloat(formData.quantity),
            unit: formData.unit,
            supplier: formData.supplier,
            status: formData.status,
            lastUpdated: new Date().toISOString(),
            createdAt: new Date().toISOString()
        };

        this.materials.push(newMaterial);
        this.saveMaterials();
        this.closeModal();
        this.showToast('Material added successfully', 'success');
    }

    updateMaterial(materialId, formData) {
        const index = this.materials.findIndex(m => m.id === materialId);
        if (index !== -1) {
            this.materials[index] = {
                ...this.materials[index],
                materialId: formData.materialId,
                materialName: formData.materialName,
                category: formData.category,
                quantity: parseFloat(formData.quantity),
                unit: formData.unit,
                supplier: formData.supplier,
                status: formData.status,
                lastUpdated: new Date().toISOString()
            };
            this.saveMaterials();
            this.closeModal();
            this.showToast('Material updated successfully', 'success');
        }
    }

    editMaterial(materialId) {
        this.showMaterialModal(materialId);
    }

    deleteMaterial(materialId) {
        if (confirm('Are you sure you want to delete this material?')) {
            this.materials = this.materials.filter(m => m.id !== materialId);
            this.saveMaterials();
            this.showToast('Material deleted successfully', 'success');
        }
    }

    exportToExcel() {
        if (typeof ExcelExport !== 'undefined') {
            const data = this.materials.map(m => ({
                'Material ID': m.materialId,
                'Material Name': m.materialName,
                'Category': m.category,
                'Quantity': m.quantity,
                'Unit': m.unit,
                'Supplier': m.supplier,
                'Status': m.status,
                'Last Updated': this.formatDate(m.lastUpdated)
            }));

            ExcelExport.exportToExcel(data, 'Raw_Materials_Stock');
            this.showToast('Excel file exported successfully', 'success');
        }
    }

    // Utility methods
    createModal(config) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${config.title}</h3>
                    <button class="modal-close" onclick="materialsManager.closeModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="materialForm">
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
                                           placeholder="${field.placeholder || ''}"
                                           step="${field.step || ''}"
                                           ${field.required ? 'required' : ''}>
                                </div>
                            `;
                        }).join('')}
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" onclick="materialsManager.closeModal()">Cancel</button>
                    <button type="button" class="btn btn-primary" onclick="materialsManager.submitMaterialForm()">Save</button>
                </div>
            </div>
        `;

        modal.dataset.onSubmit = 'materialForm';
        modal.dataset.materialId = config.materialId || '';

        return modal;
    }

    submitMaterialForm() {
        const form = document.getElementById('materialForm');
        if (form && form.checkValidity()) {
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            const modal = document.querySelector('.modal.active');
            if (modal) {
                const materialId = modal.dataset.materialId;
                if (materialId) {
                    this.updateMaterial(materialId, data);
                } else {
                    this.addMaterial(data);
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

// Initialize materials manager
let materialsManager;
document.addEventListener('DOMContentLoaded', () => {
    materialsManager = new MaterialsManager();
});

