import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Login.css'; // Using your existing styles
import api from '../utils/api';

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');

  const isStrongPassword = (password) => {
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const minLength = password.length >= 8;
    return hasUpper && hasLower && hasDigit && hasSpecial && minLength;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (name === 'password') {
      setPasswordError(isStrongPassword(value) ? '' : 'Give a strong password');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isStrongPassword(formData.password)) {
      setPasswordError('Give a strong password');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    api.post('/register', { name: formData.fullName, email: formData.email, password: formData.password })
      .then(() => {
        console.log('Registered successfully. Please login.');
        window.location.href = '/login';
      })
      .catch(err => {
        console.error('Registration failed:', err.response?.data?.message || err.message);
        alert(err.response?.data?.message || 'Registration failed');
      });
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2 className="login-title">Create Account</h2>
        <p className="login-subtitle">Join our community of pet lovers</p>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label>Full Name</label>
            <input 
              type="text" 
              name="fullName" 
              placeholder="John Doe" 
              onChange={handleChange}
              required 
            />
          </div>

          <div className="input-group">
            <label>Email Address</label>
            <input 
              type="email" 
              name="email" 
              placeholder="name@example.com" 
              onChange={handleChange}
              required 
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input 
              type="password" 
              name="password" 
              placeholder="Min. 8 characters" 
              onChange={handleChange}
              required 
            />
            {passwordError && <p style={{ color: 'red', fontSize: '12px', marginTop: '5px' }}>{passwordError}</p>}
          </div>

          <div className="input-group">
            <label>Confirm Password</label>
            <input 
              type="password" 
              name="confirmPassword" 
              placeholder="Repeat password" 
              onChange={handleChange}
              required 
            />
          </div>

          <button type="submit" className="login-button">Sign Up</button>
        </form>

        <p className="signup-text">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;