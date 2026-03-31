import React from 'react';
import { Card, CardContent, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { useMeasurements } from '../../hooks/useMeasurements';
import { formatNumber } from '../../utils/helpers';

const Reports = () => {
  const { stats } = useMeasurements();
  const types = Object.keys(stats.byType);
  const maxCount = Math.max(...types.map(t => stats.byType[t].length), 1);

  if (stats.total === 0) {
    return <div style={{ textAlign: 'center', padding: '48px', background: 'white', borderRadius: '12px', margin: '24px' }}>No data available</div>;
  }

  return (
    <div style={{ padding: '24px' }}>
      <Typography variant="h4" sx={{ mb: 3 }}>Reports & Analytics</Typography>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Measurements by Type</Typography>
          {types.map(t => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
              <div style={{ width: '100px', textTransform: 'capitalize', fontWeight: 500 }}>{t}</div>
              <div style={{ flex: 1, background: '#e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                <div style={{ width: `${(stats.byType[t].length / maxCount) * 100}%`, background: 'linear-gradient(90deg, #667eea, #764ba2)', color: 'white', padding: '4px 8px', borderRadius: '8px', fontSize: '12px', fontWeight: 600 }}>
                  {stats.byType[t].length}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Detailed Statistics</Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Type</TableCell>
                  <TableCell>Count</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {types.map(t => (
                  <TableRow key={t}>
                    <TableCell>{t}</TableCell>
                    <TableCell>{stats.byType[t].length}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;