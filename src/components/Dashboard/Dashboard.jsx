import React from 'react';
import { Grid, Card, CardContent, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Box, Avatar, LinearProgress } from '@mui/material';
import { Add as AddIcon, TrendingUp, Category, Speed, Assignment, Delete, Edit } from '@mui/icons-material';
import { useMeasurements } from '../../hooks/useMeasurements';
import { formatDate, formatNumber } from '../../utils/helpers';

const Dashboard = ({ onAddMeasurement }) => {
  const { stats, loading, deleteMeasurement } = useMeasurements();

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2, textAlign: 'center' }}>Loading dashboard...</Typography>
      </Box>
    );
  }

  // Get recent measurements for display
  const recentMeasurements = stats.recent || [];

  const statCards = [
    { title: 'Total Measurements', value: stats.total, icon: <Assignment sx={{ fontSize: 40 }} />, color: '#667eea', gradient: 'linear-gradient(135deg, #667eea, #764ba2)' },
    { title: 'Measurement Types', value: Object.keys(stats.byType).length, icon: <Category sx={{ fontSize: 40 }} />, color: '#48bb78', gradient: 'linear-gradient(135deg, #48bb78, #38a169)' },
    { title: 'Latest Value', value: recentMeasurements[0] ? formatNumber(recentMeasurements[0].value) : 'N/A', icon: <Speed sx={{ fontSize: 40 }} />, color: '#ed8936', gradient: 'linear-gradient(135deg, #ed8936, #dd6b20)' },
    { title: 'Trend', value: stats.total > 0 ? '+12%' : '0%', icon: <TrendingUp sx={{ fontSize: 40 }} />, color: '#38b2ac', gradient: 'linear-gradient(135deg, #38b2ac, #319795)' },
  ];

  return (
    <Box sx={{ p: 3, bgcolor: '#f0f4f8', minHeight: '100vh' }}>
      {/* Header Section */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1a202c' }}>Dashboard</Typography>
          <Typography variant="body2" sx={{ color: '#718096' }}>Welcome back! Here's your measurement overview</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onAddMeasurement}
          sx={{
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            borderRadius: 2,
            px: 3,
            py: 1,
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 }
          }}
        >
          Add Measurement
        </Button>
      </Box>

      {/* Stat Cards Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              sx={{
                background: card.gradient,
                color: 'white',
                borderRadius: 3,
                transition: 'transform 0.3s, box-shadow 0.3s',
                '&:hover': { transform: 'translateY(-5px)', boxShadow: 8 }
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.8, textTransform: 'uppercase', letterSpacing: 1 }}>
                      {card.title}
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 700, mt: 1 }}>
                      {card.value}
                    </Typography>
                    {card.title === 'Latest Value' && recentMeasurements[0] && (
                      <Typography variant="caption" sx={{ opacity: 0.8 }}>
                        {recentMeasurements[0].unit}
                      </Typography>
                    )}
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 56, height: 56 }}>
                    {card.icon}
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Recent Measurements Table */}
      <Card sx={{ borderRadius: 3, boxShadow: 4, overflow: 'hidden' }}>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#1a202c' }}>
              📊 Recent Measurements
            </Typography>
            <Button size="small" onClick={() => window.location.href = '/measurements'} sx={{ textTransform: 'none' }}>
              View All →
            </Button>
          </Box>
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: '#f7fafc' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Date & Time</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Value</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Unit</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Notes</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentMeasurements.length > 0 ? (
                  recentMeasurements.map((measurement) => (
                    <TableRow key={measurement.id} sx={{ '&:hover': { bgcolor: '#f7fafc' } }}>
                      <TableCell>{formatDate(measurement.date)}</TableCell>
                      <TableCell>
                        <Box
                          sx={{
                            display: 'inline-block',
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 2,
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            background: measurement.type === 'weight' ? '#fed7d7' : measurement.type === 'length' ? '#c6f6d5' : '#bee3f8',
                            color: measurement.type === 'weight' ? '#c53030' : measurement.type === 'length' ? '#276749' : '#2c5282',
                          }}
                        >
                          {measurement.type}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{formatNumber(measurement.value)}</TableCell>
                      <TableCell>{measurement.unit}</TableCell>
                      <TableCell>{measurement.notes || '-'}</TableCell>
                      <TableCell>
                        <Button size="small" sx={{ minWidth: 'auto', mr: 1 }} onClick={() => window.location.href = `/measurements?edit=${measurement.id}`}>
                          <Edit fontSize="small" />
                        </Button>
                        <Button size="small" sx={{ minWidth: 'auto', color: '#f56565' }} onClick={() => deleteMeasurement(measurement.id)}>
                          <Delete fontSize="small" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Typography variant="body1" color="text.secondary">
                        No measurements yet. Click "Add Measurement" to get started!
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Bottom Stats Section */}
      {Object.keys(stats.byType).length > 0 && (
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {Object.entries(stats.byType).map(([type, items]) => (
            <Grid item xs={12} sm={6} md={3} key={type}>
              <Card sx={{ borderRadius: 3, textAlign: 'center', transition: 'transform 0.3s', '&:hover': { transform: 'translateY(-3px)' } }}>
                <CardContent>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: '#667eea' }}>{items.length}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>{type} Measurements</Typography>
                  <LinearProgress
                    variant="determinate"
                    value={(items.length / stats.total) * 100}
                    sx={{ mt: 2, height: 6, borderRadius: 3, bgcolor: '#e2e8f0', '& .MuiLinearProgress-bar': { background: 'linear-gradient(90deg, #667eea, #764ba2)' } }}
                  />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default Dashboard;