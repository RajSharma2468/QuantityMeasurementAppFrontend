import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { useMeasurements } from './hooks/useMeasurements';
import Layout from './components/Layout/Layout';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './components/Dashboard/Dashboard';
import MeasurementList from './components/Measurements/MeasurementList';
import MeasurementModal from './components/Measurements/MeasurementModal';
import History from './components/History/History';
import Reports from './components/Reports/Reports';
import PrivateRoute from './components/Common/PrivateRoute';
import LoadingSpinner from './components/Common/LoadingSpinner';

const theme = createTheme({
  palette: { primary: { main: '#667eea' }, secondary: { main: '#764ba2' } },
  typography: { fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif' },
  shape: { borderRadius: 12 },
});

function AppContent() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMeasurement, setEditingMeasurement] = useState(null);
  const { addMeasurement, updateMeasurement } = useMeasurements();
  const { isAuthenticated, loading } = useAuth();

  const handleAdd = () => { setEditingMeasurement(null); setModalOpen(true); };
  const handleEdit = (m) => { setEditingMeasurement(m); setModalOpen(true); };
  const handleSave = async (data) => {
    let success;
    if (editingMeasurement) success = await updateMeasurement(editingMeasurement.id, data);
    else success = await addMeasurement(data);
    if (success) setModalOpen(false);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
        <Route path="/dashboard" element={<PrivateRoute><Layout onAddMeasurement={handleAdd}><Dashboard onAddMeasurement={handleAdd} /></Layout></PrivateRoute>} />
        <Route path="/measurements" element={<PrivateRoute><Layout onAddMeasurement={handleAdd}><MeasurementList onEdit={handleEdit} /></Layout></PrivateRoute>} />
        <Route path="/history" element={<PrivateRoute><Layout onAddMeasurement={handleAdd}><History onEdit={handleEdit} /></Layout></PrivateRoute>} />
        <Route path="/reports" element={<PrivateRoute><Layout onAddMeasurement={handleAdd}><Reports /></Layout></PrivateRoute>} />
      </Routes>
      <MeasurementModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSave} editingMeasurement={editingMeasurement} />
    </>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;