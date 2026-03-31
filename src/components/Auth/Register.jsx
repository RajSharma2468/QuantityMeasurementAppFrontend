import React, { useState } from 'react';
import { Container, Paper, TextField, Button, Typography, Box, Alert, CircularProgress } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '', firstName: '', lastName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.email || !formData.password) {
      setError('Please fill all required fields');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    const success = await register(formData);
    setLoading(false);
    if (success) {
      navigate('/login');
    } else {
      setError('Registration failed');
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Paper sx={{ p: 4, borderRadius: 3, width: '100%' }}>
          <Typography variant="h5" textAlign="center" gutterBottom>Create Account</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <form onSubmit={handleSubmit}>
            <TextField fullWidth margin="normal" label="Username" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} required />
            <TextField fullWidth margin="normal" label="Email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
            <TextField fullWidth margin="normal" label="Password" type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
            <TextField fullWidth margin="normal" label="Confirm Password" type="password" value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} required />
            <Button fullWidth type="submit" variant="contained" disabled={loading} sx={{ mt: 3, py: 1.5, background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
              {loading ? <CircularProgress size={24} /> : 'Register'}
            </Button>
          </form>
          <Typography textAlign="center" sx={{ mt: 2 }}>
            Already have an account? <Button onClick={() => navigate('/login')}>Login</Button>
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default Register;