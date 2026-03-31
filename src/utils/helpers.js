import { CONVERSION_FACTORS } from './constants';

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleString();
};

export const formatNumber = (value, decimals = 2) => {
  const num = parseFloat(value);
  if (isNaN(num)) return '0';
  return num.toFixed(decimals);
};

export const showNotification = (message, type = 'info') => {
  console.log(`[${type.toUpperCase()}] ${message}`);
  // You can replace this with a proper toast notification later
};

export const convertMeasurement = (value, fromUnit, toUnit, type) => {
  const numValue = parseFloat(value);
  if (isNaN(numValue)) return 0;

  if (type === 'temperature') {
    if (fromUnit === 'C' && toUnit === 'F') return (numValue * 9 / 5) + 32;
    if (fromUnit === 'C' && toUnit === 'K') return numValue + 273.15;
    if (fromUnit === 'F' && toUnit === 'C') return (numValue - 32) * 5 / 9;
    if (fromUnit === 'F' && toUnit === 'K') return (numValue - 32) * 5 / 9 + 273.15;
    if (fromUnit === 'K' && toUnit === 'C') return numValue - 273.15;
    if (fromUnit === 'K' && toUnit === 'F') return (numValue - 273.15) * 9 / 5 + 32;
    return numValue;
  }

  const factors = CONVERSION_FACTORS[type];
  if (factors && factors[fromUnit] && factors[toUnit]) {
    const baseValue = numValue * factors[fromUnit];
    return baseValue / factors[toUnit];
  }
  return numValue;
};

export const getUnitsForType = (type) => {
  const units = {
    weight: ['mg', 'g', 'kg', 'oz', 'lb'],
    length: ['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd'],
    volume: ['ml', 'l', 'gal'],
    temperature: ['C', 'F', 'K'],
  };
  return units[type] || [];
};

export const validateMeasurement = (value, type) => {
  const num = parseFloat(value);
  if (isNaN(num)) return { valid: false, message: 'Enter a valid number' };
  return { valid: true };
};