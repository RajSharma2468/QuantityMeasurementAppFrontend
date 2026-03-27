class UIManager {
    constructor() {
        this.currentPage = 'dashboard';
        this.conversionFactors = {
            weight: { mg: 0.000001, g: 0.001, kg: 1, oz: 0.0283495, lb: 0.453592 },
            length: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048 },
            volume: { ml: 0.001, l: 1, gal: 3.78541 }
        };
        this.convertedValueData = null;
    }

    init() {
        this.setupEventListeners();
        this.loadPage('dashboard');
    }

    setupEventListeners() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.loadPage(link.dataset.page);
            });
        });

        const mobileBtn = document.getElementById('mobileMenuBtn');
        const navLinks = document.getElementById('navLinks');
        if (mobileBtn) {
            mobileBtn.addEventListener('click', () => {
                navLinks.classList.toggle('active');
            });
        }

        const userMenu = document.getElementById('userMenu');
        if (userMenu) {
            userMenu.addEventListener('click', (e) => {
                e.stopPropagation();
                userMenu.classList.toggle('active');
            });
            document.addEventListener('click', () => {
                userMenu.classList.remove('active');
            });
        }

        const closeModal = document.querySelector('.close-modal');
        const cancelModal = document.getElementById('cancelModalBtn');
        if (closeModal) {
            closeModal.addEventListener('click', () => this.closeModal());
        }
        if (cancelModal) {
            cancelModal.addEventListener('click', () => this.closeModal());
        }

        const measurementForm = document.getElementById('measurementForm');
        if (measurementForm) {
            measurementForm.addEventListener('submit', (e) => this.handleMeasurementSubmit(e));
        }

        const typeSelect = document.getElementById('measurementType');
        if (typeSelect) {
            typeSelect.addEventListener('change', (e) => this.updateUnitOptions(e.target.value));
        }

        const convertBtn = document.getElementById('convertBtn');
        if (convertBtn) {
            convertBtn.addEventListener('click', () => this.convertMeasurement());
        }
    }

    async loadPage(page) {
        this.currentPage = page;
        
        document.querySelectorAll('.nav-link').forEach(link => {
            if (link.dataset.page === page) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        const app = document.getElementById('app');
        
        switch(page) {
            case 'dashboard':
                await this.renderDashboard();
                break;
            case 'measurements':
                await this.renderMeasurements();
                break;
            case 'history':
                await this.renderHistory();
                break;
            case 'reports':
                await this.renderReports();
                break;
            default:
                await this.renderDashboard();
        }
    }

    async renderDashboard() {
        const app = document.getElementById('app');
        
        app.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i><p>Loading dashboard...</p></div>';
        
        await measurementManager.loadMeasurements();
        
        const stats = measurementManager.getStatistics();
        
        app.innerHTML = `
            <div class="dashboard">
                <div class="page-header">
                    <h1>Dashboard</h1>
                    <button class="btn-primary" onclick="uiManager.openAddMeasurementModal()">
                        <i class="fas fa-plus"></i> Add Measurement
                    </button>
                </div>
                
                <div class="dashboard-grid">
                    <div class="stat-card">
                        <h3>Total Measurements</h3>
                        <div class="stat-value">${stats.total || 0}</div>
                        <div class="stat-unit">records</div>
                    </div>
                    <div class="stat-card">
                        <h3>Measurement Types</h3>
                        <div class="stat-value">${Object.keys(stats.byType || {}).length || 0}</div>
                        <div class="stat-unit">categories</div>
                    </div>
                    <div class="stat-card">
                        <h3>Latest Measurement</h3>
                        <div class="stat-value">${stats.recent && stats.recent[0] ? stats.recent[0].value : 'N/A'}</div>
                        <div class="stat-unit">${stats.recent && stats.recent[0] ? stats.recent[0].unit : ''}</div>
                    </div>
                </div>
                
                <div class="card">
                    <div class="card-header">
                        <h2>Recent Measurements</h2>
                    </div>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                 <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Value</th>
                                    <th>Unit</th>
                                    <th>Notes / Conversion Info</th>
                                 </tr>
                            </thead>
                            <tbody>
                                ${stats.recent && stats.recent.length > 0 ? stats.recent.map(m => {
                                    let conversionInfo = '';
                                    if (m.originalValue && m.originalUnit) {
                                        conversionInfo = `<small style="color: #666; font-size: 11px;">🔄 Converted from: ${m.originalValue} ${m.originalUnit}</small>`;
                                    }
                                    return `
                                     <tr>
                                        <td>${new Date(m.date).toLocaleString()}</td>
                                        <td><span class="badge ${m.type}">${m.type}</span></td>
                                        <td><strong>${m.value}</strong></td>
                                        <td>${m.unit}</td>
                                        <td>
                                            ${conversionInfo}
                                            ${m.notes ? `<div>📝 ${m.notes}</div>` : ''}
                                            ${!conversionInfo && !m.notes ? '-' : ''}
                                        </td>
                                     </tr>
                                    `;
                                }).join('') : `
                                     <tr>
                                        <td colspan="5" class="empty-state">
                                            <i class="fas fa-chart-line"></i>
                                            <p>No measurements yet</p>
                                            <button class="btn-primary" onclick="uiManager.openAddMeasurementModal()">
                                                Add your first measurement
                                            </button>
                                        </td>
                                     </tr>
                                `}
                            </tbody>
                         </table>
                    </div>
                </div>
            </div>
        `;
    }

    async renderMeasurements() {
        const app = document.getElementById('app');
        
        await measurementManager.loadMeasurements();
        
        app.innerHTML = `
            <div class="measurements-page">
                <div class="page-header">
                    <h1>Measurements</h1>
                    <button class="btn-primary" onclick="uiManager.openAddMeasurementModal()">
                        <i class="fas fa-plus"></i> Add Measurement
                    </button>
                </div>
                
                <div class="filter-bar">
                    <div class="filter-group">
                        <label>Measurement Type</label>
                        <select id="filterType">
                            <option value="">All Types</option>
                            <option value="weight">Weight</option>
                            <option value="length">Length</option>
                            <option value="volume">Volume</option>
                            <option value="temperature">Temperature</option>
                        </select>
                    </div>
                    <div class="filter-group">
                        <label>Search</label>
                        <input type="text" id="filterSearch" placeholder="Search...">
                    </div>
                    <div class="filter-group">
                        <button class="btn-secondary" id="clearFiltersBtn">Clear</button>
                    </div>
                </div>
                
                <div id="measurementsList" class="measurements-grid"></div>
                <div id="pagination" class="pagination"></div>
            </div>
        `;
        
        this.refreshMeasurementsList();
        
        document.getElementById('filterType').addEventListener('change', (e) => {
            measurementManager.setFilter('type', e.target.value);
            this.refreshMeasurementsList();
        });
        
        document.getElementById('filterSearch').addEventListener('input', (e) => {
            measurementManager.setFilter('search', e.target.value);
            this.refreshMeasurementsList();
        });
        
        document.getElementById('clearFiltersBtn').addEventListener('click', () => {
            measurementManager.clearFilters();
            document.getElementById('filterType').value = '';
            document.getElementById('filterSearch').value = '';
            this.refreshMeasurementsList();
        });
    }

    refreshMeasurementsList() {
        const container = document.getElementById('measurementsList');
        const pagination = document.getElementById('pagination');
        
        if (!container) return;
        
        const paginated = measurementManager.getPaginatedMeasurements();
        
        if (paginated.measurements.length === 0) {
            container.innerHTML = '<div class="empty-state">No measurements found</div>';
            pagination.innerHTML = '';
            return;
        }
        
        container.innerHTML = paginated.measurements.map(m => {
            let conversionInfo = '';
            if (m.originalValue && m.originalUnit) {
                conversionInfo = `<div class="conversion-info" style="font-size: 11px; color: #666; margin-top: 5px;">🔄 Converted from: ${m.originalValue} ${m.originalUnit}</div>`;
            }
            return `
            <div class="measurement-card">
                <div class="measurement-type ${m.type}">${m.type}</div>
                <div class="measurement-value">${m.value}</div>
                <div class="measurement-unit">${m.unit}</div>
                <div class="measurement-date">${new Date(m.date).toLocaleString()}</div>
                ${conversionInfo}
                ${m.notes ? `<div class="measurement-notes">📝 ${m.notes}</div>` : ''}
                <div class="card-actions">
                    <button class="btn-secondary" onclick="uiManager.openEditMeasurementModal('${m.id}')">Edit</button>
                    <button class="btn-danger" onclick="uiManager.deleteMeasurement('${m.id}')">Delete</button>
                </div>
            </div>
            `;
        }).join('');
        
        if (paginated.totalPages > 1) {
            let pagHtml = '';
            for (let i = 1; i <= paginated.totalPages; i++) {
                pagHtml += `<button class="${i === paginated.currentPage ? 'active' : ''}" onclick="measurementManager.setPage(${i}); uiManager.refreshMeasurementsList()">${i}</button>`;
            }
            pagination.innerHTML = pagHtml;
        } else {
            pagination.innerHTML = '';
        }
    }

    async renderHistory() {
        const app = document.getElementById('app');
        
        await measurementManager.loadMeasurements();
        const allMeasurements = measurementManager.getFilteredMeasurements();
        
        app.innerHTML = `
            <div class="history-page">
                <div class="page-header">
                    <h1>Measurement History</h1>
                </div>
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                             <tr>
                                <th>Date</th>
                                <th>Type</th>
                                <th>Value</th>
                                <th>Unit</th>
                                <th>Conversion Info</th>
                                <th>Notes</th>
                                <th>Actions</th>
                             </tr>
                        </thead>
                        <tbody>
                            ${allMeasurements.map(m => {
                                let conversionInfo = '';
                                if (m.originalValue && m.originalUnit) {
                                    conversionInfo = `${m.originalValue} ${m.originalUnit} → `;
                                }
                                return `
                                 <tr>
                                    <td>${new Date(m.date).toLocaleString()}</td>
                                    <td><span class="badge ${m.type}">${m.type}</span></td>
                                    <td>${m.value}</td>
                                    <td>${m.unit}</td>
                                    <td><small>${conversionInfo}</small></td>
                                    <td>${m.notes || '-'}</td>
                                    <td>
                                        <button class="btn-secondary btn-sm" onclick="uiManager.openEditMeasurementModal('${m.id}')">Edit</button>
                                        <button class="btn-danger btn-sm" onclick="uiManager.deleteMeasurement('${m.id}')">Delete</button>
                                    </td>
                                 </tr>
                                `;
                            }).join('')}
                            ${allMeasurements.length === 0 ? '<tr><td colspan="7" class="empty-state">No measurements found</td></tr>' : ''}
                        </tbody>
                     </table>
                </div>
            </div>
        `;
    }

    async renderReports() {
        const app = document.getElementById('app');
        
        await measurementManager.loadMeasurements();
        const stats = measurementManager.getStatistics();
        
        app.innerHTML = `
            <div class="reports-page">
                <div class="page-header">
                    <h1>Reports</h1>
                </div>
                <div class="card">
                    <h3>Statistics</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                 <tr>
                                    <th>Type</th>
                                    <th>Count</th>
                                    <th>Average</th>
                                    <th>Min</th>
                                    <th>Max</th>
                                 </tr>
                            </thead>
                            <tbody>
                                ${Object.keys(stats.byType || {}).map(type => `
                                     <tr>
                                        <td>${type}</td>
                                        <td>${stats.byType[type].length}</td>
                                        <td>${(stats.averageValues[type] || 0).toFixed(2)}</td>
                                        <td>${stats.minValues[type]}</td>
                                        <td>${stats.maxValues[type]}</td>
                                     </tr>
                                `).join('')}
                                ${Object.keys(stats.byType || {}).length === 0 ? '<tr><td colspan="5" class="empty-state">No data available</td></tr>' : ''}
                            </tbody>
                         </table>
                    </div>
                </div>
            </div>
        `;
    }

    updateUnitOptions(type) {
        const unitSelect = document.getElementById('measurementUnit');
        const convertToSelect = document.getElementById('convertToUnit');
        const convertGroup = document.getElementById('convertToGroup');
        
        const units = {
            weight: ['mg', 'g', 'kg', 'oz', 'lb'],
            length: ['mm', 'cm', 'm', 'km', 'in', 'ft'],
            volume: ['ml', 'l', 'gal'],
            temperature: ['C', 'F', 'K']
        };
        
        const opts = units[type] || [];
        
        unitSelect.innerHTML = '<option value="">Select Unit</option>' + opts.map(u => `<option value="${u}">${u}</option>`).join('');
        convertToSelect.innerHTML = '<option value="">Select Unit</option>' + opts.map(u => `<option value="${u}">${u}</option>`).join('');
        
        if (type && opts.length > 0) {
            convertGroup.style.display = 'block';
        } else {
            convertGroup.style.display = 'none';
        }
    }

    convertMeasurement() {
        const value = parseFloat(document.getElementById('measurementValue').value);
        const fromUnit = document.getElementById('measurementUnit').value;
        const toUnit = document.getElementById('convertToUnit').value;
        const type = document.getElementById('measurementType').value;
        const resultDiv = document.getElementById('conversionResult');
        const useConvertedBtn = document.getElementById('useConvertedBtn');
        
        if (!value || isNaN(value)) {
            resultDiv.innerHTML = '❌ Please enter a valid value';
            useConvertedBtn.style.display = 'none';
            return;
        }
        if (!fromUnit) {
            resultDiv.innerHTML = '❌ Please select a unit';
            useConvertedBtn.style.display = 'none';
            return;
        }
        if (!toUnit) {
            resultDiv.innerHTML = '❌ Please select target unit';
            useConvertedBtn.style.display = 'none';
            return;
        }
        
        let convertedValue = value;
        
        if (type === 'temperature') {
            if (fromUnit === 'C' && toUnit === 'F') convertedValue = (value * 9/5) + 32;
            else if (fromUnit === 'C' && toUnit === 'K') convertedValue = value + 273.15;
            else if (fromUnit === 'F' && toUnit === 'C') convertedValue = (value - 32) * 5/9;
            else if (fromUnit === 'F' && toUnit === 'K') convertedValue = (value - 32) * 5/9 + 273.15;
            else if (fromUnit === 'K' && toUnit === 'C') convertedValue = value - 273.15;
            else if (fromUnit === 'K' && toUnit === 'F') convertedValue = (value - 273.15) * 9/5 + 32;
        } else {
            const factors = this.conversionFactors[type];
            if (factors && factors[fromUnit] && factors[toUnit]) {
                const baseValue = value * factors[fromUnit];
                convertedValue = baseValue / factors[toUnit];
            }
        }
        
        resultDiv.innerHTML = `✅ ${value} ${fromUnit} = ${convertedValue.toFixed(4)} ${toUnit}`;
        useConvertedBtn.style.display = 'block';
        
        // Store conversion info
        this.convertedValueData = {
            originalValue: value,
            originalUnit: fromUnit,
            convertedValue: convertedValue,
            convertedUnit: toUnit
        };
        
        useConvertedBtn.onclick = () => {
            document.getElementById('measurementValue').value = convertedValue.toFixed(4);
            document.getElementById('measurementUnit').value = toUnit;
            resultDiv.innerHTML += `<br>✅ Value updated to: ${convertedValue.toFixed(4)} ${toUnit}<br>🔄 Original: ${value} ${fromUnit}`;
            useConvertedBtn.style.display = 'none';
            
            // Store original value info in form
            document.getElementById('measurementForm').dataset.originalValue = value;
            document.getElementById('measurementForm').dataset.originalUnit = fromUnit;
        };
    }

    openAddMeasurementModal() {
        const modal = document.getElementById('measurementModal');
        const title = document.getElementById('modalTitle');
        const form = document.getElementById('measurementForm');
        
        title.textContent = 'Add New Measurement';
        form.reset();
        form.dataset.mode = 'add';
        delete form.dataset.id;
        delete form.dataset.originalValue;
        delete form.dataset.originalUnit;
        
        const now = new Date().toISOString().slice(0, 16);
        document.getElementById('measurementDate').value = now;
        document.getElementById('conversionResult').innerHTML = '';
        document.getElementById('useConvertedBtn').style.display = 'none';
        document.getElementById('convertToGroup').style.display = 'none';
        
        modal.classList.add('active');
    }

    async openEditMeasurementModal(id) {
        const measurement = measurementManager.measurements.find(m => m.id == id);
        if (!measurement) return;
        
        const modal = document.getElementById('measurementModal');
        const title = document.getElementById('modalTitle');
        const form = document.getElementById('measurementForm');
        
        title.textContent = 'Edit Measurement';
        form.dataset.mode = 'edit';
        form.dataset.id = id;
        
        document.getElementById('measurementType').value = measurement.type;
        this.updateUnitOptions(measurement.type);
        document.getElementById('measurementValue').value = measurement.value;
        document.getElementById('measurementUnit').value = measurement.unit;
        document.getElementById('measurementDate').value = (measurement.date || new Date().toISOString()).slice(0, 16);
        document.getElementById('measurementNotes').value = measurement.notes || '';
        document.getElementById('conversionResult').innerHTML = '';
        document.getElementById('useConvertedBtn').style.display = 'none';
        
        modal.classList.add('active');
    }

    closeModal() {
        const modal = document.getElementById('measurementModal');
        modal.classList.remove('active');
    }

    async handleMeasurementSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const mode = form.dataset.mode;
        const id = form.dataset.id;
        
        const measurementData = {
            type: document.getElementById('measurementType').value,
            value: parseFloat(document.getElementById('measurementValue').value),
            unit: document.getElementById('measurementUnit').value,
            date: document.getElementById('measurementDate').value || new Date().toISOString(),
            notes: document.getElementById('measurementNotes').value,
            originalValue: form.dataset.originalValue || null,
            originalUnit: form.dataset.originalUnit || null
        };
        
        if (!measurementData.type || !measurementData.value || !measurementData.unit) {
            showNotification('Please fill all required fields', 'error');
            return;
        }
        
        try {
            if (mode === 'add') {
                await measurementManager.addMeasurement(measurementData);
                showNotification('Measurement added!', 'success');
            } else {
                await measurementManager.updateMeasurement(id, measurementData);
                showNotification('Measurement updated!', 'success');
            }
            
            this.closeModal();
            await this.loadPage(this.currentPage);
        } catch (error) {
            showNotification(error.message, 'error');
        }
    }

    async deleteMeasurement(id) {
        if (confirm('Delete this measurement?')) {
            await measurementManager.deleteMeasurement(id);
            showNotification('Measurement deleted', 'success');
            await this.loadPage(this.currentPage);
        }
    }
}

const uiManager = new UIManager();
window.uiManager = uiManager;