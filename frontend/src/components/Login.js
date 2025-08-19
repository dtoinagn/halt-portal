import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: ''
  });
  const [isRegister, setIsRegister] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const { user, login, register } = useAuth();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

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
      let result;
      if (isRegister) {
        result = await register(formData.username, formData.password, formData.email);
        if (result.success) {
          setMessage('Registration successful! Please log in.');
          setIsRegister(false);
          setFormData({ username: formData.username, password: '', email: '' });
        } else {
          setMessage(result.message);
        }
      } else {
        result = await login(formData.username, formData.password);
        if (!result.success) {
          setMessage(result.message);
        }
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '400px', marginTop: '100px' }}>
      <h2>{isRegister ? 'Register' : 'Login'}</h2>
      
      {message && (
        <div className={`notification ${message.includes('successful') ? '' : 'error'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Username:</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Password:</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        {isRegister && (
          <div className="form-group">
            <label>Email:</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Processing...' : (isRegister ? 'Register' : 'Login')}
        </button>
      </form>

      <p style={{ marginTop: '20px' }}>
        {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
        <button 
          type="button" 
          className="btn btn-secondary" 
          onClick={() => {
            setIsRegister(!isRegister);
            setMessage('');
            setFormData({ username: '', password: '', email: '' });
          }}
        >
          {isRegister ? 'Login' : 'Register'}
        </button>
      </p>
    </div>
  );
};

export default Login;