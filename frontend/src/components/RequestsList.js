import React from 'react';
import axios from 'axios';

const RequestsList = ({ requests, onRequestUpdated }) => {
  const handleCancel = async (requestId) => {
    try {
      const response = await axios.put(`/api/halt-requests/${requestId}/cancel`);
      if (onRequestUpdated) {
        onRequestUpdated(response.data);
      }
    } catch (error) {
      console.error('Failed to cancel request:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusClass = (status) => {
    return `status-${status.toLowerCase()}`;
  };

  const canCancel = (request) => {
    return request.status === 'SENT' || request.status === 'SCHEDULED';
  };

  return (
    <div>
      <h3>Trading Halt Requests History</h3>
      
      {requests.length === 0 ? (
        <p>No requests found.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Stock Symbols</th>
              <th>Status</th>
              <th>Created</th>
              <th>Scheduled</th>
              <th>Executed</th>
              <th>Released</th>
              <th>Reason</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id}>
                <td>{request.id}</td>
                <td>{request.stockSymbols.join(', ')}</td>
                <td className={getStatusClass(request.status)}>
                  {request.status}
                </td>
                <td>{formatDate(request.createdAt)}</td>
                <td>{request.scheduledAt ? formatDate(request.scheduledAt) : '-'}</td>
                <td>{request.executedAt ? formatDate(request.executedAt) : '-'}</td>
                <td>{request.releasedAt ? formatDate(request.releasedAt) : '-'}</td>
                <td title={request.reason}>
                  {request.reason.length > 50 
                    ? request.reason.substring(0, 50) + '...' 
                    : request.reason
                  }
                </td>
                <td>
                  {canCancel(request) && (
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleCancel(request.id)}
                      style={{ fontSize: '12px', padding: '5px 10px' }}
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default RequestsList;