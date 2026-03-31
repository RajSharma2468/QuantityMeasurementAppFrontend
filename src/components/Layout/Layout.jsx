import React, { useState } from 'react';
import { Box, AppBar, Toolbar, Typography, IconButton, Avatar, Menu, MenuItem, Tooltip, Drawer, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import { Menu as MenuIcon, Logout, Dashboard, ShowChart, History, Assessment } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const drawerWidth = 260;

const Layout = ({ children, onAddMeasurement }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
    { text: 'Measurements', icon: <ShowChart />, path: '/measurements' },
    { text: 'History', icon: <History />, path: '/history' },
    { text: 'Reports', icon: <Assessment />, path: '/reports' },
  ];

  const drawerContent = (
    <div>
      <div style={{ padding: '24px 16px', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white' }}>
        <Typography variant="h6">QtyMeasure</Typography>
      </div>
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} onClick={() => { navigate(item.path); setMobileOpen(false); }} sx={{ borderRadius: 2, mx: 1, my: 0.5, cursor: 'pointer', bgcolor: location.pathname === item.path ? 'rgba(102, 126, 234, 0.1)' : 'transparent' }}>
            <ListItemIcon sx={{ color: location.pathname === item.path ? '#667eea' : '#718096' }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
    </div>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: 1200, background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
        <Toolbar>
          <IconButton color="inherit" onClick={() => setMobileOpen(true)} sx={{ display: { xs: 'inline-flex', md: 'none' }, mr: 2 }}><MenuIcon /></IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>QtyMeasure</Typography>
          <Tooltip title="Account">
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}><Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>{user?.username?.charAt(0)?.toUpperCase() || 'U'}</Avatar></IconButton>
          </Tooltip>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            <MenuItem disabled><Typography variant="body2">{user?.email}</Typography></MenuItem>
            <MenuItem onClick={() => { logout(); navigate('/login'); setAnchorEl(null); }}><Logout fontSize="small" sx={{ mr: 1 }} /> Logout</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} sx={{ '& .MuiDrawer-paper': { width: drawerWidth } }}>{drawerContent}</Drawer>
      <Drawer variant="permanent" sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: drawerWidth, position: 'relative' } }} open>{drawerContent}</Drawer>
      <Box component="main" sx={{ flexGrow: 1, bgcolor: '#f7fafc', minHeight: '100vh' }}>
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
};

export default Layout;