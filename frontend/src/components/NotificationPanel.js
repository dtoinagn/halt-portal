import React from 'react';
import { useNotifications } from '../context/NotificationContext';

const NotificationPanel = () => {
  const { notifications, removeNotification, clearNotifications } = useNotifications();

  const formatTime = (date) => {
    return date.toLocaleTimeString();
  };

  return (
    <div style={{ marginBottom: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>Real-time Notifications</h3>
        {notifications.length > 0 && (
          <button 
            className="btn btn-secondary" 
            onClick={clearNotifications}
            style={{ fontSize: '12px', padding: '5px 10px' }}
          >
            Clear All
          </button>
        )}
      </div>
      
      {notifications.length === 0 ? (
        <p style={{ color: '#666' }}>No notifications yet. Notifications will appear here in real-time.</p>
      ) : (
        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
          {notifications.map((notification) => (
            <div 
              key={notification.id} 
              className="notification"
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '10px'
              }}
            >
              <div>
                <div>{notification.message}</div>
                <small style={{ color: '#666' }}>
                  {formatTime(notification.timestamp)}
                </small>
              </div>
              <button
                onClick={() => removeNotification(notification.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '18px',
                  cursor: 'pointer',
                  color: '#999'
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;