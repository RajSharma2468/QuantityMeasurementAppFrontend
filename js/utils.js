// Utility Functions Module

// Format date to readable string
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-US', options);
}

// Format number with decimals
function formatNumber(value, decimals = 2) {
    const num = parseFloat(value);
    if (isNaN(num)) return '0';
    return num.toFixed(decimals);
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Debounce function for search inputs
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    if (!notification) return;
    
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Local storage wrapper
const storage = {
    get: (key) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Error reading from storage:', error);
            return null;
        }
    },
    
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error writing to storage:', error);
            return false;
        }
    },
    
    remove: (key) => {
        localStorage.removeItem(key);
    },
    
    clear: () => {
        localStorage.clear();
    }
};

// Validate measurement input
function validateMeasurement(value, type) {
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

// Get units for measurement type
function getUnitsForType(type) {
    const units = {
        weight: [
            { value: 'kg', label: 'Kilograms (kg)' },
            { value: 'lbs', label: 'Pounds (lbs)' },
            { value: 'g', label: 'Grams (g)' },
            { value: 'oz', label: 'Ounces (oz)' }
        ],
        length: [
            { value: 'm', label: 'Meters (m)' },
            { value: 'ft', label: 'Feet (ft)' },
            { value: 'cm', label: 'Centimeters (cm)' },
            { value: 'in', label: 'Inches (in)' },
            { value: 'km', label: 'Kilometers (km)' }
        ],
        volume: [
            { value: 'L', label: 'Liters (L)' },
            { value: 'gal', label: 'Gallons (gal)' },
            { value: 'ml', label: 'Milliliters (ml)' }
        ],
        temperature: [
            { value: '°C', label: 'Celsius (°C)' },
            { value: '°F', label: 'Fahrenheit (°F)' },
            { value: 'K', label: 'Kelvin (K)' }
        ]
    };
    
    return units[type] || [];
}

// Convert between units
function convertUnit(value, fromUnit, toUnit, type) {
    const conversions = {
        weight: {
            kg: 1,
            g: 0.001,
            lbs: 0.453592,
            oz: 0.0283495
        },
        length: {
            m: 1,
            cm: 0.01,
            km: 1000,
            ft: 0.3048,
            in: 0.0254
        },
        volume: {
            L: 1,
            ml: 0.001,
            gal: 3.78541
        },
        temperature: {
            convert: (value, from, to) => {
                if (from === to) return value;
                let celsius;
                if (from === '°C') celsius = value;
                else if (from === '°F') celsius = (value - 32) * 5/9;
                else if (from === 'K') celsius = value - 273.15;
                
                if (to === '°C') return celsius;
                else if (to === '°F') return (celsius * 9/5) + 32;
                else if (to === 'K') return celsius + 273.15;
                return value;
            }
        }
    };
    
    if (type === 'temperature') {
        return conversions.temperature.convert(value, fromUnit, toUnit);
    }
    
    const baseValue = value * conversions[type][fromUnit];
    return baseValue / conversions[type][toUnit];
}

// Export for use in other files
window.utils = {
    formatDate,
    formatNumber,
    generateId,
    debounce,
    showNotification,
    storage,
    validateMeasurement,
    getUnitsForType,
    convertUnit
};