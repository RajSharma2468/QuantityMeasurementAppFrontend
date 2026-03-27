class MeasurementManager {
    constructor() {
        this.measurements = [];
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.filters = {
            type: '',
            startDate: '',
            endDate: '',
            search: ''
        };
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    validateMeasurement(value, type) {
        const num = parseFloat(value);
        if (isNaN(num)) return { valid: false, message: 'Please enter a valid number' };
        
        switch(type) {
            case 'weight':
                if (num < 0) return { valid: false, message: 'Weight cannot be negative' };
                if (num > 1000) return { valid: false, message: 'Weight exceeds maximum limit (1000kg)' };
                break;
            case 'length':
                if (num < 0) return { valid: false, message: 'Length cannot be negative' };
                if (num > 10000) return { valid: false, message: 'Length exceeds maximum limit (10000m)' };
                break;
            case 'volume':
                if (num < 0) return { valid: false, message: 'Volume cannot be negative' };
                if (num > 10000) return { valid: false, message: 'Volume exceeds maximum limit (10000L)' };
                break;
            case 'temperature':
                if (num < -273.15) return { valid: false, message: 'Temperature cannot be below absolute zero' };
                if (num > 1000) return { valid: false, message: 'Temperature exceeds maximum limit (1000°C)' };
                break;
        }
        
        return { valid: true };
    }

    async loadMeasurements() {
        try {
            const result = await api.getMeasurements();
            
            if (result.success) {
                let data = result.data;
                let rawMeasurements = [];
                
                if (Array.isArray(data)) {
                    rawMeasurements = data;
                } else if (data && Array.isArray(data.data)) {
                    rawMeasurements = data.data;
                } else {
                    rawMeasurements = [];
                }
                
                // Remove duplicates by id AND by content
                const uniqueById = new Map();
                const uniqueByContent = new Set();
                
                rawMeasurements.forEach(m => {
                    if (!uniqueById.has(m.id) || new Date(m.updatedAt) > new Date(uniqueById.get(m.id).updatedAt)) {
                        uniqueById.set(m.id, m);
                    }
                });
                
                const finalMeasurements = [];
                Array.from(uniqueById.values()).forEach(m => {
                    const contentKey = `${m.type}_${m.value}_${m.unit}_${new Date(m.date).toDateString()}`;
                    if (!uniqueByContent.has(contentKey)) {
                        uniqueByContent.add(contentKey);
                        finalMeasurements.push(m);
                    }
                });
                
                this.measurements = finalMeasurements;
                this.saveToLocal();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error loading measurements:', error);
            const localData = localStorage.getItem('measurements');
            if (localData) {
                this.measurements = JSON.parse(localData);
            }
            return false;
        }
    }

    saveToLocal() {
        localStorage.setItem('measurements', JSON.stringify(this.measurements));
    }

    async addMeasurement(measurementData) {
        const validation = this.validateMeasurement(measurementData.value, measurementData.type);
        if (!validation.valid) {
            throw new Error(validation.message);
        }

        const newMeasurement = {
            type: measurementData.type,
            value: parseFloat(measurementData.value),
            unit: measurementData.unit,
            date: measurementData.date || new Date().toISOString(),
            notes: measurementData.notes || '',
            originalValue: measurementData.originalValue || null,
            originalUnit: measurementData.originalUnit || null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        try {
            const result = await api.createMeasurement(newMeasurement);
            
            if (result.success) {
                const savedMeasurement = result.data || newMeasurement;
                
                // Check if already exists
                const exists = this.measurements.some(m => 
                    m.value === savedMeasurement.value && 
                    m.unit === savedMeasurement.unit && 
                    m.type === savedMeasurement.type &&
                    new Date(m.date).toDateString() === new Date(savedMeasurement.date).toDateString()
                );
                
                if (!exists) {
                    this.measurements.unshift(savedMeasurement);
                    this.saveToLocal();
                }
                
                return savedMeasurement;
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('API error, saving locally:', error);
            const localMeasurement = {
                id: this.generateId(),
                ...newMeasurement,
                createdAt: new Date().toISOString()
            };
            
            const exists = this.measurements.some(m => 
                m.value === localMeasurement.value && 
                m.unit === localMeasurement.unit && 
                m.type === localMeasurement.type
            );
            
            if (!exists) {
                this.measurements.unshift(localMeasurement);
                this.saveToLocal();
            }
            
            return localMeasurement;
        }
    }

    async updateMeasurement(id, updatedData) {
        const index = this.measurements.findIndex(m => m.id == id);
        if (index === -1) throw new Error('Measurement not found');

        const updatedMeasurement = {
            ...this.measurements[index],
            type: updatedData.type,
            value: parseFloat(updatedData.value),
            unit: updatedData.unit,
            date: updatedData.date || this.measurements[index].date,
            notes: updatedData.notes || '',
            originalValue: updatedData.originalValue || this.measurements[index].originalValue,
            originalUnit: updatedData.originalUnit || this.measurements[index].originalUnit,
            updatedAt: new Date().toISOString()
        };

        try {
            const result = await api.updateMeasurement(id, updatedMeasurement);
            if (result.success) {
                this.measurements[index] = result.data || updatedMeasurement;
                this.saveToLocal();
                return this.measurements[index];
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            this.measurements[index] = updatedMeasurement;
            this.saveToLocal();
            return this.measurements[index];
        }
    }

    async deleteMeasurement(id) {
        try {
            await api.deleteMeasurement(id);
            this.measurements = this.measurements.filter(m => m.id != id);
            this.saveToLocal();
            return true;
        } catch (error) {
            this.measurements = this.measurements.filter(m => m.id != id);
            this.saveToLocal();
            return true;
        }
    }

    getFilteredMeasurements() {
        let filtered = [...this.measurements];

        if (this.filters.type) {
            filtered = filtered.filter(m => m.type === this.filters.type);
        }

        if (this.filters.startDate) {
            filtered = filtered.filter(m => new Date(m.date) >= new Date(this.filters.startDate));
        }

        if (this.filters.endDate) {
            filtered = filtered.filter(m => new Date(m.date) <= new Date(this.filters.endDate));
        }

        if (this.filters.search) {
            const searchLower = this.filters.search.toLowerCase();
            filtered = filtered.filter(m => 
                (m.notes && m.notes.toLowerCase().includes(searchLower)) ||
                m.value.toString().includes(searchLower) ||
                m.type.toLowerCase().includes(searchLower) ||
                m.unit.toLowerCase().includes(searchLower)
            );
        }

        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
        return filtered;
    }

    getPaginatedMeasurements() {
        const filtered = this.getFilteredMeasurements();
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        
        return {
            measurements: filtered.slice(start, end),
            total: filtered.length,
            totalPages: Math.ceil(filtered.length / this.itemsPerPage),
            currentPage: this.currentPage
        };
    }

    getStatistics() {
        const measurements = this.getFilteredMeasurements();
        
        const stats = {
            total: measurements.length,
            byType: {},
            averageValues: {},
            minValues: {},
            maxValues: {},
            recent: measurements.slice(0, 5)
        };

        measurements.forEach(m => {
            if (!stats.byType[m.type]) {
                stats.byType[m.type] = [];
                stats.averageValues[m.type] = 0;
                stats.minValues[m.type] = Infinity;
                stats.maxValues[m.type] = -Infinity;
            }
            stats.byType[m.type].push(m);
            
            const value = parseFloat(m.value) || 0;
            stats.averageValues[m.type] += value;
            stats.minValues[m.type] = Math.min(stats.minValues[m.type], value);
            stats.maxValues[m.type] = Math.max(stats.maxValues[m.type], value);
        });

        for (let type in stats.averageValues) {
            if (stats.byType[type] && stats.byType[type].length > 0) {
                stats.averageValues[type] /= stats.byType[type].length;
            }
        }

        return stats;
    }

    setFilter(key, value) {
        this.filters[key] = value;
        this.currentPage = 1;
    }

    clearFilters() {
        this.filters = {
            type: '',
            startDate: '',
            endDate: '',
            search: ''
        };
        this.currentPage = 1;
    }

    setPage(page) {
        const totalPages = Math.ceil(this.getFilteredMeasurements().length / this.itemsPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
        }
    }
}

const measurementManager = new MeasurementManager();
window.measurementManager = measurementManager;