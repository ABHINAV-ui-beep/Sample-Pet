import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import '../styles/Dashboard.css';

const History = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!isAdmin) {
      navigate('/dashboard');
    }
  }, [isAdmin, navigate]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      // admins retrieve complete history; no filter by email
      const resp = await api.get('/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRecords(Array.isArray(resp.data) ? resp.data : []);
    } catch (err) {
      console.error('Error fetching history:', err);
      setError('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <h2 className="logo" onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
          PawScheduler
        </h2>
        <nav>
          <ul>
            <li onClick={() => navigate('/dashboard')}>Dashboard</li>
            <li onClick={() => navigate('/pet-profile')}>My Pets</li>
            <li onClick={() => navigate('/pet-health')}>Pet Health</li>
            <li onClick={() => navigate('/book-service')}>Book Service</li>
            <li onClick={() => navigate('/billing')}>Billing</li>
            <li className="active">History</li>
            <li
              onClick={handleLogout}
              style={{ color: '#e74c3c', cursor: 'pointer', marginTop: '20px' }}
            >
              Logout
            </li>
          </ul>
        </nav>
      </aside>

      <main className="main-content">
        <header className="dashboard-header">
          <div>
            <h1>Service History</h1>
            <p>Review past appointments and invoices.</p>
          </div>
        </header>

        <section className="dashboard-section">
          <div className="table-responsive">
            <table className="appointments-table">
              <thead>
                <tr style={{ background: '#f4f4f4' }}>
                  <th>ID</th>
                  <th>Owner</th>
                  <th>Pet</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Invoice Amt</th>
                  <th>Invoice Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center' }}>Loading history...</td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', color: 'red' }}>{error}</td>
                  </tr>
                ) : records.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center' }}>No history available</td>
                  </tr>
                ) : (
                  records.map((r) => (
                    <tr key={r._id}>
                      <td style={{ fontWeight: 'bold' }}>{r._id ? r._id.slice(-8).toUpperCase() : 'N/A'}</td>
                      <td>{r.user?.name || r.user?.email || 'N/A'}</td>
                      <td>{r.pet?.name || r.petName || 'N/A'}</td>
                      <td>{r.service?.name || r.serviceType || 'N/A'}</td>
                      <td>{r.date ? new Date(r.date).toLocaleDateString() : 'N/A'}</td>
                      <td>
                        <span className={`status ${String(r.status || '').toLowerCase()}`}>{r.status || 'Unknown'}</span>
                      </td>
                      <td>{r.invoice ? `$${(r.invoice.amount || 0).toFixed(2)}` : '-'}</td>
                      <td>{r.invoice ? (r.invoice.status || '-') : '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};

export default History;
