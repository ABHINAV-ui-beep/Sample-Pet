import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import '../styles/Dashboard.css';

const Billing = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user?.role === 'admin';
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      const response = await api.get('/invoices', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setInvoices(response.data);
    } catch (err) {
      console.error('Error fetching invoices:', err);
      setError('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  // Use href for logout to ensure global state (Navbar/Sidebar) resets correctly
  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  const handlePayment = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await api.put(`/invoices/${id}/pay`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Refresh invoices after payment
      fetchInvoices();
      console.log("Payment Successful!");
    } catch (err) {
      console.error('Error processing payment:', err);
      setError('Failed to process payment');
    }
  };

  const downloadPDF = (inv) => {
    try {
      if (!window.jspdf || !window.jspdf.jsPDF) {
        alert('PDF library not loaded. Please refresh the page.');
        return;
      }

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      const adminName = (currentUser && currentUser.role === 'admin') ? currentUser.name || 'Admin' : 'PawScheduler Admin';

      let y = 20;
      doc.setFontSize(18);
      doc.text('PawScheduler - Service Invoice', 14, y);
      y += 10;

      doc.setFontSize(11);
      doc.text(`Invoice ID: ${inv._id || 'N/A'}`, 14, y);
      doc.text(`Date: ${inv.createdAt ? new Date(inv.createdAt).toLocaleString() : 'N/A'}`, 120, y);
      y += 8;

      doc.text(`Billed To: ${currentUser.name || currentUser.email || 'Customer'}`, 14, y);
      doc.text(`Processed By: ${adminName}`, 120, y);
      y += 10;

      doc.setDrawColor(200);
      doc.line(14, y, 196, y);
      y += 8;

      doc.setFontSize(12);
      doc.text('Service Details', 14, y);
      y += 8;

      const serviceName = inv.booking?.service?.name || inv.booking?.serviceType || 'Service';
      const serviceDesc = inv.booking?.service?.description || '';
      const petName = inv.booking?.pet?.name || inv.booking?.petName || '';
      const bookingDate = inv.booking?.date ? new Date(inv.booking.date).toLocaleString() : (inv.booking?.time || 'N/A');

      doc.setFontSize(10);
      doc.text(`Service: ${serviceName}`, 14, y);
      y += 6;
      if (serviceDesc) { doc.text(`Description: ${serviceDesc}`, 14, y); y += 6; }
      doc.text(`Pet: ${petName}`, 14, y);
      y += 6;
      doc.text(`Appointment: ${bookingDate}`, 14, y);
      y += 10;

      doc.setFontSize(12);
      doc.text('Billing Statement', 14, y);
      y += 8;

      doc.setFontSize(10);
      doc.text(`Amount: $${inv.amount ? inv.amount.toFixed(2) : '0.00'}`, 14, y);
      y += 6;
      doc.text(`Status: ${inv.status || 'unpaid'}`, 14, y);
      y += 12;

      doc.setFontSize(9);
      doc.text('Notes:', 14, y);
      y += 6;
      doc.text('This invoice reflects the services provided. Keep this document for your records.', 14, y);

      // Save file
      const fileName = `invoice_${(inv._id || '').slice(-8)}.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error('PDF generation failed', err);
      alert('Failed to generate PDF');
    }
  };

  const totalOutstanding = invoices
    .filter(inv => inv.status !== 'Paid')
    .reduce((sum, inv) => sum + (inv.amount || 0), 0);

  return (
    <div className="dashboard-container">
      {/* Sidebar Navigation - FULLY SYNCHRONIZED */}
      <aside className="sidebar">
        <h2 className="logo" onClick={() => navigate('/dashboard')} style={{cursor: 'pointer'}}>
          PawScheduler
        </h2>
        <nav>
          <ul>
            <li onClick={() => navigate('/dashboard')}>Dashboard</li>
            <li onClick={() => navigate('/pet-profile')}>My Pets</li>
            <li onClick={() => navigate('/pet-health')}>Pet Health</li>
            <li onClick={() => navigate('/book-service')}>Book Service</li>
            <li className="active">Billing</li>
            {isAdmin && <li onClick={() => navigate('/history')}>History</li>}
            <li 
              onClick={handleLogout} 
              style={{ color: '#e74c3c', cursor: 'pointer', marginTop: '20px' }}
            >
              Logout
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="dashboard-header">
          <div>
            <h1>Billing & Invoices</h1>
            <p>Manage your payments and download service receipts.</p>
          </div>
        </header>

        <section className="dashboard-section">
          <div className="table-responsive">
            <table className="appointments-table">
              <thead>
                <tr style={{ background: '#f4f4f4' }}>
                  <th>Invoice ID</th>
                  <th>Service Details</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center' }}>Loading invoices...</td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: 'red' }}>{error}</td>
                  </tr>
                ) : invoices.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center' }}>No invoices found</td>
                  </tr>
                ) : (
                  invoices.map((inv) => (
                    <tr key={inv._id}>
                      <td style={{ fontWeight: 'bold' }}>{inv._id ? inv._id.slice(-8).toUpperCase() : 'N/A'}</td>
                      <td>{inv.booking ? `${inv.booking.service?.name || 'Unknown Service'} (${inv.booking.pet?.name || 'Unknown Pet'})` : 'No Booking Details'}</td>
                      <td>{inv.createdAt ? new Date(inv.createdAt).toLocaleDateString() : 'N/A'}</td>
                      <td>${inv.amount ? inv.amount.toFixed(2) : '0.00'}</td>
                      <td>
                        <span className={`status ${inv.status?.toLowerCase() || 'unknown'}`}>
                          {inv.status || 'Unknown'}
                        </span>
                      </td>
                          <td>
                            {String(inv.status || '').toLowerCase() !== 'paid' ? (
                              inv.booking && String(inv.booking.status || '').toLowerCase() === 'confirmed' ? (
                                <button 
                                  onClick={() => handlePayment(inv._id)} 
                                  style={styles.payBtn}
                                >
                                  Pay Now
                                </button>
                              ) : (
                                <button style={{...styles.payBtn, opacity: 0.6, cursor: 'not-allowed'}} disabled>
                                  Awaiting Admin Approval
                                </button>
                              )
                            ) : (
                              <button style={styles.downloadBtn} onClick={() => downloadPDF(inv)}>Download PDF</button>
                            )}
                          </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div style={styles.summaryBox}>
          <h3>Total Outstanding: ${totalOutstanding.toFixed(2)}</h3>
          {totalOutstanding > 0 && (
             <p style={{ color: '#e74c3c', fontSize: '14px' }}>You have pending payments.</p>
          )}
        </div>
      </main>
    </div>
  );
};

const styles = {
  payBtn: {
    background: '#2ecc71',
    color: 'white',
    border: 'none',
    padding: '8px 15px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  downloadBtn: {
    background: '#3498db',
    color: 'white',
    border: 'none',
    padding: '8px 15px',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  summaryBox: {
    marginTop: '30px',
    padding: '20px',
    background: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
    textAlign: 'right'
  }
};

export default Billing;