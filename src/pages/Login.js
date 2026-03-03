import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Login.css';
import api from '../utils/api';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    api.post('/login', formData)
      .then(res => {
        const data = res.data;
        if (data.success) {
          const userData = { name: data.name, role: data.role, email: data.email };
          localStorage.setItem('user', JSON.stringify(userData));
          // store auth token for API requests
          if (data.token) localStorage.setItem('token', data.token);
          if (data.role === 'admin') window.location.href = '/admin-dashboard';
          else window.location.href = '/dashboard';
        } else {
          alert(data.message || 'Login failed');
        }
      })
      .catch(err => {
        alert(err.response?.data?.message || 'Login error');
      });
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2 className="login-title">Welcome Back</h2>
        <p className="login-subtitle">Please enter your details to login</p>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label>Email Address</label>
            <input 
              type="email" 
              name="email" 
              placeholder="admin@gmail.com" 
              value={formData.email}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input 
              type="password" 
              name="password" 
              placeholder="••••••••" 
              value={formData.password}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="login-options">
            <label className="remember-me">
              <input type="checkbox" /> Remember me
            </label>
            <Link to="/forgot-password" id="forgot-link">Forgot Password?</Link>
          </div>

          <button type="submit" className="login-button">Login</button>
        </form>

        <p className="signup-text">
          Don't have an account? <Link to="/register">Sign Up</Link>
        </p>
        
        <p style={{marginTop: '20px', fontSize: '12px', color: '#888'}}>
          Admin Hint: admin@gmail.com / admin123
        </p>
      </div>
    </div>
  );
};

export default Login;