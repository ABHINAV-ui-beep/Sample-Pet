import React, { useState } from "react";
import "../styles/Login.css";
import api from "../utils/api";

function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");

  const sendOtp = () => {
    api.post('/forgot-password', { email })
      .then(res => {
        setMessage(res.data.message);
        setStep(2);
      })
      .catch(err => setMessage(err.response?.data?.message || 'Error sending OTP'));
  };

  const verifyOtp = () => {
    api.post('/verify-otp', { email, otp })
      .then(res => {
        setMessage(res.data.message);
        setStep(3);
      })
      .catch(err => setMessage(err.response?.data?.message || 'Invalid OTP'));
  };

  const resetPassword = () => {
    api.post('/reset-password', { email, otp, newPassword })
      .then(res => {
        alert(res.data.message);
        window.location.href = '/login';
      })
      .catch(err => setMessage(err.response?.data?.message || 'Error resetting password'));
  };

  return (
    <div className="login-container">
      <h2>Forgot Password</h2>

      {step === 1 && (
        <>
          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button onClick={sendOtp}>Send OTP</button>
        </>
      )}

      {step === 2 && (
        <>
          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          <button onClick={verifyOtp}>Verify OTP</button>
        </>
      )}

      {step === 3 && (
        <>
          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <button onClick={resetPassword}>Reset Password</button>
        </>
      )}

      {message && <p className="error">{message}</p>}
    </div>
  );
}

export default ForgotPassword;
