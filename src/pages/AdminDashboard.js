import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';
import api from '../utils/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  
  // 1. Security Check: Redirect if not an admin
  const user = JSON.parse(localStorage.getItem('user'));
  
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login'); // Redirect unauthorized users
    } else {
      // Fetch all bookings for admin with populated data
      const token = localStorage.getItem('token');
      api.get('/admin/bookings', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => {
          const bookings = res.data.map(b => ({
            id: b._id,
            owner: b.user?.name || b.user?.email || 'Unknown', // Use name or email
            pet: b.pet?.name || 'Unknown',
            service: b.service?.name || 'Unknown',
            date: b.date ? `${new Date(b.date).toLocaleDateString()} ${b.time || ''}`.trim() : 'N/A',
            status: b.status || 'Pending',
            userId: b.user?._id
          }));

          // Compute user privilege: can book more if no pending bookings
          const userBookings = {};
          bookings.forEach(b => {
            if (!userBookings[b.userId]) userBookings[b.userId] = [];
            userBookings[b.userId].push(b);
          });
          const userCanBook = {};
          Object.keys(userBookings).forEach(uid => {
            userCanBook[uid] = !userBookings[uid].some(b => b.status === 'Pending');
          });

          setRequests(bookings.map(b => ({ ...b, canBookMore: userCanBook[b.userId] })));
        })
        .catch(() => setRequests([]));
    }
  }, [user, navigate]);

  const handleStatusChange = (id, newStatus) => {
    setRequests(requests.map(req => 
      req.id === id ? { ...req, newStatus } : req
    ));
  };

  const handleUpdateStatus = (id, newStatus) => {
    const token = localStorage.getItem('token');
    api.patch(`/admin/bookings/${id}/status`, { status: newStatus }, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        setRequests(requests.map(r => 
          r.id === id ? { ...r, status: res.data.status } : r
        ));
        alert(`Status updated to ${newStatus}`);
      })
      .catch(() => alert('Failed to update status'));
  };

  // If user is not admin, don't even render the content while redirecting
  if (!user || user.role !== 'admin') return null;

  return (
    <div style={{ padding: '40px' }}>
      <header style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Admin Control Panel</h1>
          <p>Welcome, <strong>{user.name}</strong>. Manage incoming pet care appointments.</p>
        </div>
        <div style={styles.statsContainer}>
            <div style={styles.miniStat}>Pending: {requests.filter(r => r.status === 'Pending').length}</div>
        </div>
      </header>

      <section className="dashboard-section">
        <div className="table-responsive">
          <table className="appointments-table">
            <thead>
              <tr style={{ background: '#f4f4f4' }}>
                <th>Owner</th>
                <th>Pet Name</th>
                <th>Service</th>
                <th>Date</th>
                <th>Status</th>
                <th>Can Book More</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id}>
                  <td>{req.owner}</td>
                  <td>{req.pet}</td>
                  <td>{req.service}</td>
                  <td>{req.date}</td>
                  <td>
                    <span className={`status ${req.status.toLowerCase()}`}>
                      {req.status}
                    </span>
                  </td>
                  <td>
                    <span style={{ color: req.canBookMore ? '#2ecc71' : '#e74c3c', fontWeight: 'bold' }}>
                      {req.canBookMore ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td>
                    <button 
                      onClick={() => handleUpdateStatus(req.id, 'Confirmed')}
                      style={styles.approveBtn}
                      disabled={req.status === 'Confirmed'}
                    >
                      Grant Access
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(req.id, 'Completed')}
                      style={styles.completeBtn}
                      disabled={req.status === 'Completed'}
                    >
                      Mark Complete
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(req.id, 'Cancelled')}
                      style={styles.rejectBtn}
                      disabled={req.status === 'Cancelled'}
                    >
                      Deny Access
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

const styles = {
  statsContainer: { display: 'flex', gap: '20px' },
  miniStat: { 
    background: '#3bc0e9ff', 
    color: 'white', 
    padding: '10px 20px', 
    borderRadius: '8px', 
    fontWeight: 'bold' 
  },
  approveBtn: {
    background: '#2ecc71',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    marginRight: '8px',
    fontWeight: '600'
  },
  completeBtn: {
    background: '#f39c12',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    marginRight: '8px',
    fontWeight: '600'
  },
  rejectBtn: {
    background: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '600'
  }
};

export default AdminDashboard;