import { useState, useEffect, useCallback } from 'react';
import { measurementService } from '../services/api';

export const useMeasurements = () => {
  const [measurements, setMeasurements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', search: '' });

  const loadMeasurements = useCallback(async () => {
    setLoading(true);
    try {
      const response = await measurementService.getAll();
      if (Array.isArray(response)) {
        setMeasurements(response);
      } else if (response?.data && Array.isArray(response.data)) {
        setMeasurements(response.data);
      } else {
        setMeasurements([]);
      }
    } catch (error) {
      console.error('Error loading measurements:', error);
      setMeasurements([]);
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
      if (response.success) {
        await loadMeasurements();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Add error:', error);
      return false;
    }
  };

  const updateMeasurement = async (id, data) => {
    try {
      const response = await measurementService.update(id, data);
      if (response.success) {
        await loadMeasurements();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Update error:', error);
      return false;
    }
  };

  const deleteMeasurement = async (id) => {
    try {
      const response = await measurementService.delete(id);
      if (response.success) {
        await loadMeasurements();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Delete error:', error);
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
    updateMeasurement,
    deleteMeasurement,
    getFilteredMeasurements,
    stats,
  };
};