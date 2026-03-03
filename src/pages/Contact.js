import React from 'react';
import '../styles/Login.css';

const Contact = () => {
  return (
    <div style={{ padding: '40px', display: 'flex', justifyContent: 'center' }}>
      <div className="login-box" style={{ maxWidth: '600px' }}>
        <h2 className="login-title">Contact Support</h2>
        <p className="login-subtitle">Need help with a booking? Send us a message.</p>
        
        <form className="login-form">
          <div className="input-group">
            <label>Subject</label>
            <input type="text" placeholder="Booking Issue, Account Help, etc." required />
          </div>
          <div className="input-group">
            <label>Message</label>
            <textarea 
              rows="5" 
              placeholder="Describe your issue here..." 
              style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ddd' }}
              required
            ></textarea>
          </div>
          <button type="submit" className="login-button">Send Message</button>
        </form>
      </div>
    </div>
  );
};

export default Contact;