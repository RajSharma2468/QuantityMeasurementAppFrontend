import React from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, IconButton, Chip } from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';
import { useMeasurements } from '../../hooks/useMeasurements';
import { formatDate, formatNumber } from '../../utils/helpers';

const History = ({ onEdit }) => {
  const { measurements, deleteMeasurement } = useMeasurements();
  const sorted = [...measurements].sort((a, b) => new Date(b.date) - new Date(a.date));

  if (measurements.length === 0) {
    return <div style={{ textAlign: 'center', padding: '48px', background: 'white', borderRadius: '12px', margin: '24px' }}>No measurement history found</div>;
  }

  return (
    <div style={{ padding: '24px' }}>
      <Typography variant="h4" sx={{ mb: 3 }}>Measurement History</Typography>
      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Value</TableCell>
              <TableCell>Unit</TableCell>
              <TableCell>Notes</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sorted.map(m => (
              <TableRow key={m.id}>
                <TableCell>{formatDate(m.date)}</TableCell>
                <TableCell><Chip label={m.type} size="small" /></TableCell>
                <TableCell>{formatNumber(m.value)}</TableCell>
                <TableCell>{m.unit}</TableCell>
                <TableCell>{m.notes || '-'}</TableCell>
                <TableCell>
                  <IconButton size="small" onClick={() => onEdit(m)}><Edit /></IconButton>
                  <IconButton size="small" onClick={() => deleteMeasurement(m.id)}><Delete /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};

export default History;