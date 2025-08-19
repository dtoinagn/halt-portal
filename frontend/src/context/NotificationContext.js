import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Connect to SSE regardless of authentication status
    console.log('Setting up anonymous SSE connection');
    
    const setupSSE = () => {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8080';
      const sseUrl = `${backendUrl}/api/notifications/stream`;
      console.log('Connecting to SSE endpoint:', sseUrl);
      const eventSource = new EventSource(sseUrl);

      eventSource.onopen = () => {
        console.log('SSE connection opened (anonymous)');
      };

      eventSource.addEventListener('notification', (event) => {
        console.log('🔔 NOTIFICATION RECEIVED:', event.data);
        try {
          const data = JSON.parse(event.data);
          addNotification(data.message);
          console.log('✅ Added to UI:', data.message);
        } catch (error) {
          console.error('❌ Parse error:', error);
          addNotification(event.data);
        }
      });

      eventSource.addEventListener('connect', (event) => {
        console.log('🔗 CONNECT EVENT RECEIVED:');
        console.log('   Data:', event.data);
        console.log('   Connection established successfully');
      });

      eventSource.addEventListener('error', (event) => {
        console.log('❌ ERROR EVENT RECEIVED from SSE:');
        console.log('   Data:', event.data);
        // Since we're using anonymous connections, no need to logout on errors
      });

      // Generic event listener to catch any other events
      eventSource.addEventListener('message', (event) => {
        console.log('💬 GENERIC MESSAGE EVENT:');
        console.log('   Data:', event.data);
        console.log('   Type:', event.type);
      });

      eventSource.onerror = (error) => {
        console.error('SSE error:', error);
        console.log('SSE readyState:', eventSource.readyState);
        
        // Don't immediately logout on SSE errors - they can happen for many reasons
        // Only logout if we can confirm it's specifically an authentication issue
        if (eventSource.readyState === EventSource.CLOSED) {
          console.log('SSE connection closed - this is normal and can happen for many reasons (network, server restart, etc.)');
          console.log('Not automatically logging out user. If there are authentication issues, they will be caught by axios interceptors.');
          
          // Optional: You could add a retry mechanism here instead of logging out
          // setTimeout(() => {
          //   console.log('Attempting to reconnect SSE...');
          //   // Recreate the EventSource connection
          // }, 5000);
        }
      };

        return () => {
          console.log('Closing anonymous SSE connection');
          eventSource.close();
        };
      };

      // Setup SSE connection immediately
      return setupSSE();
    
  }, []); // Empty dependency array - connect once when component mounts

  const addNotification = (message) => {
    console.log('📝 ADDING NOTIFICATION TO STATE:');
    console.log('   Message:', message);
    
    const notification = {
      id: Date.now(),
      message,
      timestamp: new Date()
    };
    
    console.log('   Created notification object:', notification);
    
    setNotifications(prev => {
      const newNotifications = [notification, ...prev.slice(0, 9)];
      console.log('   Updated notifications array (length):', newNotifications.length);
      console.log('   Latest notification:', newNotifications[0]);
      return newNotifications;
    });
    
    console.log('✅ Notification state updated successfully');
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const value = {
    notifications,
    addNotification,
    removeNotification,
    clearNotifications
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};