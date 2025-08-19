import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import HaltRequestForm from './HaltRequestForm';
import RequestsList from './RequestsList';
import NotificationPanel from './NotificationPanel';
import axios from 'axios';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const response = await axios.get('/api/halt-requests');
      setRequests(response.data);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleRequestCreated = (newRequest) => {
    setRequests([newRequest, ...requests]);
  };

  const handleRequestUpdated = (updatedRequest) => {
    setRequests(requests.map(req => 
      req.id === updatedRequest.id ? updatedRequest : req
    ));
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '30px',
        borderBottom: '1px solid #ddd',
        paddingBottom: '20px'
      }}>
        <div>
          <h1>Trading Halt Portal</h1>
          <p>Welcome, {user.username}!</p>
        </div>
        <button className="btn btn-secondary" onClick={logout}>
          Logout
        </button>
      </div>

      <NotificationPanel />

      <HaltRequestForm onRequestCreated={handleRequestCreated} />

      <RequestsList 
        requests={requests} 
        onRequestUpdated={handleRequestUpdated} 
      />
    </div>
  );
};

export default Dashboard;