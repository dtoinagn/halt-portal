import React, { useState } from 'react';
import axios from 'axios';

const HaltRequestForm = ({ onRequestCreated }) => {
  const [formData, setFormData] = useState({
    stockSymbols: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const stockSymbols = formData.stockSymbols
        .split(',')
        .map(symbol => symbol.trim().toUpperCase())
        .filter(symbol => symbol.length > 0);

      if (stockSymbols.length === 0) {
        setMessage('Please enter at least one stock symbol');
        setLoading(false);
        return;
      }

      const response = await axios.post('/api/halt-requests', {
        stockSymbols,
        reason: formData.reason
      });

      setMessage('Trading halt request created successfully');
      setFormData({ stockSymbols: '', reason: '' });
      
      if (onRequestCreated) {
        onRequestCreated(response.data);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: '30px' }}>
      <h3>Create Trading Halt Request</h3>
      
      {message && (
        <div className="notification">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Stock Symbols (comma-separated):</label>
          <input
            type="text"
            name="stockSymbols"
            value={formData.stockSymbols}
            onChange={handleChange}
            placeholder="e.g., AAPL, MSFT, GOOGL"
            required
          />
          <small>Enter one or more stock symbols separated by commas</small>
        </div>

        <div className="form-group">
          <label>Reason:</label>
          <textarea
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            placeholder="Reason for trading halt request"
            rows="4"
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create Request'}
        </button>
      </form>
    </div>
  );
};

export default HaltRequestForm;