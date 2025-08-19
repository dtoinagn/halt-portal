import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

// Configure axios base URL
const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8080';
axios.defaults.baseURL = backendUrl;

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const username = localStorage.getItem('username');
        
        if (username) {
          // Set user immediately, SSE connection errors will trigger logout if needed
          setUser({ username });
          console.log('Restored user session for:', username);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, [token]);

  // Setup axios interceptors when we have a token
  useEffect(() => {
    if (token) {
      // Check if axios and its interceptors are properly available
      if (typeof axios === 'object' && axios.interceptors && typeof axios.interceptors.request?.add === 'function' && typeof axios.interceptors.response?.add === 'function') {
        try {
          console.log('Setting up axios interceptors');
          
          // Request interceptor to add Authorization header
          const requestInterceptor = axios.interceptors.request.use(
            (config) => {
              // Get token from localStorage to ensure we have the latest token
              const currentToken = localStorage.getItem('token');
              if (currentToken) {
                config.headers['Authorization'] = `Bearer ${currentToken}`;
              }
              return config;
            },
            (error) => {
              return Promise.reject(error);
            }
          );

          // Response interceptor to handle authentication errors
          const responseInterceptor = axios.interceptors.response.add(
            (response) => response,
            (error) => {
              // Only logout for authentication-specific errors, not general API errors
              const url = error.config?.url || '';
              const isAuthEndpoint = url.includes('/api/auth/login') || url.includes('/api/auth/register');
              
              if (error.response?.status === 401 && !isAuthEndpoint) {
                const errorMessage = error.response?.data?.message || error.response?.data?.error || '';
                
                // Check if it's specifically an authentication/token issue
                if (errorMessage.toLowerCase().includes('token') || 
                    errorMessage.toLowerCase().includes('expired') ||
                    errorMessage.toLowerCase().includes('unauthorized') ||
                    error.response?.data?.error === 'Unauthorized') {
                  console.log('Authentication token issue detected, logging out user:', errorMessage);
                  logout(true);
                } else {
                  console.log('401 error but not token-related:', errorMessage);
                }
              } else if (isAuthEndpoint) {
                console.log('401 error on auth endpoint (normal for failed login attempts)');
              }
              return Promise.reject(error);
            }
          );
          
          // Clean up interceptors when component unmounts or token changes
          return () => {
            if (axios.interceptors?.request && typeof axios.interceptors.request.eject === 'function') {
              axios.interceptors.request.eject(requestInterceptor);
            }
            if (axios.interceptors?.response && typeof axios.interceptors.response.eject === 'function') {
              axios.interceptors.response.eject(responseInterceptor);
            }
          };
        } catch (error) {
          console.error('Failed to set up axios interceptors:', error);
        }
      } else {
        console.warn('Axios interceptors not available or not properly structured');
      }
    }
  }, [token]);

  const login = async (username, password) => {
    try {
      const response = await axios.post('/api/auth/login', {
        username,
        password
      });

      const { token: newToken, username: responseUsername } = response.data;
      
      setToken(newToken);
      setUser({ username: responseUsername });
      localStorage.setItem('token', newToken);
      localStorage.setItem('username', responseUsername);
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const register = async (username, password, email) => {
    try {
      await axios.post('/api/auth/register', {
        username,
        password,
        email
      });
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed' 
      };
    }
  };

  const logout = (showMessage = false) => {
    console.log('Logging out user');
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    delete axios.defaults.headers.common['Authorization'];
    
    if (showMessage) {
      alert('Your session has expired. Please log in again.');
    }
  };

  const value = {
    user,
    token,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};