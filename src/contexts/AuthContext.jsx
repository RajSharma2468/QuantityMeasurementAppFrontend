// import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
// import { authService } from '../services/api';
// import { formatDate, formatNumber } from '../utils/helpers';

// const AuthContext = createContext();

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) throw new Error('useAuth must be used within AuthProvider');
//   return context;
// };

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [isAuthenticated, setIsAuthenticated] = useState(false);

//   const checkAuth = useCallback(async () => {
//     const token = localStorage.getItem('token');
//     if (!token) {
//       setLoading(false);
//       return;
//     }
//     try {
//       const response = await authService.getCurrentUser();
//       if (response.success) {
//         setUser(response.data);
//         setIsAuthenticated(true);
//       } else {
//         localStorage.removeItem('token');
//       }
//     } catch (error) {
//       console.log('Auth check error:', error);
//       localStorage.removeItem('token');
//     }
//     setLoading(false);
//   }, []);

//   useEffect(() => {
//     checkAuth();
//   }, [checkAuth]);

//   const login = async (email, password) => {
//     try {
//       const response = await authService.login({ email, password });
//       if (response.success) {
//         setUser(response.data?.user);
//         setIsAuthenticated(true);
//         return true;
//       }
//       return false;
//     } catch (error) {
//       console.log('Login error:', error);
//       return false;
//     }
//   };

//   const register = async (userData) => {
//     try {
//       const response = await authService.register(userData);
//       if (response.success) {
//         return true;
//       }
//       return false;
//     } catch (error) {
//       console.log('Register error:', error);
//       return false;
//     }
//   };

//   const logout = () => {
//     authService.logout();
//     setUser(null);
//     setIsAuthenticated(false);
//   };

//   return (
//     <AuthContext.Provider value={{ user, loading, isAuthenticated, login, register, logout }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

import React, { createContext, useState, useContext, useEffect, useCallback } from "react";
import { authService } from "../services/api";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await authService.getCurrentUser();

      if (response.success) {
        setUser(response.data);
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem("token");
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.log("Auth check error:", error);
      localStorage.removeItem("token");
      setUser(null);
      setIsAuthenticated(false);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (email, password) => {
    try {
      const response = await authService.login({ email, password });

      if (response.success) {

        // store JWT token
        localStorage.setItem("token", response.data.token);

        // set user info
        setUser({
          id: response.data.userId,
          username: response.data.username,
          email: response.data.email,
          firstName: response.data.firstName,
          lastName: response.data.lastName
        });

        setIsAuthenticated(true);

        return true;
      }

      return false;
    } catch (error) {
      console.log("Login error:", error);
      return false;
    }
  };

  const register = async (userData) => {
    try {
      const response = await authService.register(userData);
      return response.success;
    } catch (error) {
      console.log("Register error:", error);
      return false;
    }
  };

  const logout = () => {
    authService.logout();
    localStorage.removeItem("token");
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};