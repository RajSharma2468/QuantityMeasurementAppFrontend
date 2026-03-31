import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Box,
  IconButton,
  Typography,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { getUnitsForType, convertMeasurement, validateMeasurement } from '../../utils/helpers';

const MeasurementModal = ({ open, onClose, onSave, editingMeasurement }) => {
  const [formData, setFormData] = useState({
    type: '',
    value: '',
    unit: '',
    date: new Date().toISOString().slice(0, 16),
    notes: '',
  });
  const [convertTo, setConvertTo] = useState('');
  const [convertedValue, setConvertedValue] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingMeasurement) {
      setFormData({
        type: editingMeasurement.type,
        value: editingMeasurement.value,
        unit: editingMeasurement.unit,
        date: editingMeasurement.date?.slice(0, 16) || new Date().toISOString().slice(0, 16),
        notes: editingMeasurement.notes || '',
      });
    } else {
      setFormData({ type: '', value: '', unit: '', date: new Date().toISOString().slice(0, 16), notes: '' });
    }
    setConvertTo('');
    setConvertedValue(null);
    setError('');
  }, [editingMeasurement, open]);

  const handleConvert = () => {
    if (!formData.value || !formData.unit || !convertTo) return;
    const result = convertMeasurement(formData.value, formData.unit, convertTo, formData.type);
    setConvertedValue(result);
  };

  const handleUseConverted = () => {
    if (convertedValue !== null) {
      setFormData(prev => ({ ...prev, value: convertedValue.toFixed(4), unit: convertTo }));
      setConvertedValue(null);
      setConvertTo('');
    }
  };

  const handleSubmit = () => {
    const validation = validateMeasurement(formData.value, formData.type);
    if (!validation.valid) { setError(validation.message); return; }
    if (!formData.type || !formData.value || !formData.unit) { setError('Please fill all required fields'); return; }
    onSave({ ...formData, value: parseFloat(formData.value) });
  };

  const units = getUnitsForType(formData.type);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {editingMeasurement ? 'Edit Measurement' : 'Add Measurement'}
        <IconButton onClick={onClose}><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent>
        {error && (
          <Box sx={{ bgcolor: '#fed7d7', color: '#c53030', p: 1.5, borderRadius: 2, mb: 2 }}>
            {error}
          </Box>
        )}

        <FormControl fullWidth margin="normal">
          <InputLabel>Type *</InputLabel>
          <Select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value, unit: '' })}
            label="Type *"
          >
            <MenuItem value="weight">Weight</MenuItem>
            <MenuItem value="length">Length</MenuItem>
            <MenuItem value="volume">Volume</MenuItem>
            <MenuItem value="temperature">Temperature</MenuItem>
          </Select>
        </FormControl>

        <TextField
          fullWidth
          margin="normal"
          label="Value *"
          type="number"
          value={formData.value}
          onChange={(e) => setFormData({ ...formData, value: e.target.value })}
        />

        <FormControl fullWidth margin="normal">
          <InputLabel>Unit *</InputLabel>
          <Select
            value={formData.unit}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            label="Unit *"
            disabled={!formData.type}
          >
            {units.map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
          </Select>
        </FormControl>

        {/* Conversion Section */}
        {formData.type && (
          <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 2 }}>
            <Typography variant="subtitle2" gutterBottom>Unit Conversion</Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <FormControl fullWidth size="small" sx={{ flex: 1 }}>
                <InputLabel>Convert to</InputLabel>
                <Select
                  value={convertTo}
                  onChange={(e) => setConvertTo(e.target.value)}
                  label="Convert to"
                >
                  {units.map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
                </Select>
              </FormControl>
              <Button variant="outlined" onClick={handleConvert} disabled={!formData.value || !formData.unit || !convertTo}>
                Convert
              </Button>
            </Box>
            {convertedValue !== null && (
              <Box sx={{ mt: 2, p: 1.5, bgcolor: '#e8f5e9', borderRadius: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="body2">
                  {formData.value} {formData.unit} = {convertedValue.toFixed(4)} {convertTo}
                </Typography>
                <Button size="small" variant="contained" onClick={handleUseConverted}>
                  Use
                </Button>
              </Box>
            )}
          </Box>
        )}

        <TextField
          fullWidth
          margin="normal"
          label="Date"
          type="datetime-local"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          fullWidth
          margin="normal"
          label="Notes"
          multiline
          rows={2}
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!formData.type || !formData.value || !formData.unit}
          sx={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default MeasurementModal;