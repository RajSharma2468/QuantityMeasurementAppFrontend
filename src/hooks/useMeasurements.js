import { useState, useEffect, useCallback } from 'react';
import { measurementService } from '../services/api';
import { showNotification } from '../utils/helpers';

export const useMeasurements = () => {
  const [measurements, setMeasurements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', search: '' });

  const loadMeasurements = useCallback(async () => {
    setLoading(true);
    try {
      const response = await measurementService.getAll();
      console.log('Load response:', response);
      
      // Handle different response formats
      let data = [];
      if (Array.isArray(response)) {
        data = response;
      } else if (response?.data && Array.isArray(response.data)) {
        data = response.data;
      } else if (response?.$values) {
        data = response.$values;
      }
      
      setMeasurements(data);
    } catch (error) {
      console.error('Error loading measurements:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMeasurements();
  }, [loadMeasurements]);

  const addMeasurement = async (data) => {
    try {
      const response = await measurementService.create(data);
      console.log('Add response:', response);
      
      // Check if response is successful
      if (response && response.success === true) {
        await loadMeasurements();
        showNotification('Measurement added!', 'success');
        return true;
      } else if (response && response.data && response.data.success) {
        await loadMeasurements();
        showNotification('Measurement added!', 'success');
        return true;
      } else {
        showNotification(response?.message || 'Failed to add measurement', 'error');
        return false;
      }
    } catch (error) {
      console.error('Add error:', error);
      showNotification(error.response?.data?.message || error.message, 'error');
      return false;
    }
  };

  const deleteMeasurement = async (id) => {
    try {
      const response = await measurementService.delete(id);
      if (response.success) {
        await loadMeasurements();
        showNotification('Measurement deleted!', 'success');
        return true;
      }
      return false;
    } catch (error) {
      showNotification(error.message, 'error');
      return false;
    }
  };

  const getFilteredMeasurements = useCallback(() => {
    let filtered = [...measurements];
    if (filters.type) {
      filtered = filtered.filter(m => m.type === filters.type);
    }
    if (filters.search) {
      const s = filters.search.toLowerCase();
      filtered = filtered.filter(m =>
        m.value.toString().includes(s) ||
        m.type.includes(s) ||
        m.unit.includes(s)
      );
    }
    return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [measurements, filters]);

  const stats = {
    total: measurements.length,
    byType: {},
    recent: getFilteredMeasurements().slice(0, 5),
  };

  measurements.forEach(m => {
    if (!stats.byType[m.type]) stats.byType[m.type] = [];
    stats.byType[m.type].push(m);
  });

  return {
    measurements,
    loading,
    filters,
    setFilters,
    addMeasurement,
    deleteMeasurement,
    getFilteredMeasurements,
    stats,
  };
};