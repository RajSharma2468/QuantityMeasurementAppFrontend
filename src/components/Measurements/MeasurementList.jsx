import React from 'react';
import { Grid, Card, CardContent, Typography, Button, TextField, MenuItem, FormControl, InputLabel, Select, Box, IconButton, Chip } from '@mui/material';
import { Edit, Delete, Search, Clear } from '@mui/icons-material';
import { useMeasurements } from '../../hooks/useMeasurements';
import { formatDate, formatNumber } from '../../utils/helpers';

const MeasurementList = ({ onEdit }) => {
  const { measurements, filters, setFilters, deleteMeasurement, loading } = useMeasurements();
  const [searchTerm, setSearchTerm] = React.useState('');

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setFilters({ ...filters, search: e.target.value });
  };

  const filteredMeasurements = measurements.filter(m => {
    if (filters.type && m.type !== filters.type) return false;
    if (filters.search) {
      const s = filters.search.toLowerCase();
      return m.value.toString().includes(s) || m.type.includes(s) || m.unit.includes(s);
    }
    return true;
  });

  if (loading) return <div style={{ padding: '24px', textAlign: 'center' }}>Loading...</div>;

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <Typography variant="h4">Measurements</Typography>
        <Button variant="contained" onClick={() => onEdit(null)}>Add Measurement</Button>
      </div>

      <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Type</InputLabel>
          <Select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
            <MenuItem value="">All</MenuItem>
            <MenuItem value="weight">Weight</MenuItem>
            <MenuItem value="length">Length</MenuItem>
            <MenuItem value="volume">Volume</MenuItem>
            <MenuItem value="temperature">Temperature</MenuItem>
          </Select>
        </FormControl>
        <TextField size="small" label="Search" value={searchTerm} onChange={handleSearch} sx={{ minWidth: 200 }} />
        <Button variant="outlined" onClick={() => { setFilters({ type: '', search: '' }); setSearchTerm(''); }}>Clear</Button>
      </Box>

      {filteredMeasurements.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px', background: 'white', borderRadius: '12px' }}>No measurements found</div>
      ) : (
        <Grid container spacing={3}>
          {filteredMeasurements.map(m => (
            <Grid item xs={12} sm={6} md={4} key={m.id}>
              <Card sx={{ height: '100%', position: 'relative' }}>
                <CardContent>
                  <Chip label={m.type} size="small" sx={{ position: 'absolute', top: 16, right: 16, textTransform: 'uppercase' }} />
                  <Typography variant="h4" sx={{ mt: 4, fontWeight: 700 }}>{formatNumber(m.value)}</Typography>
                  <Typography variant="body2" color="text.secondary">{m.unit}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>{formatDate(m.date)}</Typography>
                  {m.notes && <Typography variant="body2" sx={{ mt: 2, pt: 1, borderTop: '1px solid #e2e8f0' }}>📝 {m.notes}</Typography>}
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2, pt: 1, borderTop: '1px solid #e2e8f0' }}>
                    <IconButton size="small" onClick={() => onEdit(m)}><Edit /></IconButton>
                    <IconButton size="small" onClick={() => deleteMeasurement(m.id)}><Delete /></IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </div>
  );
};

export default MeasurementList;