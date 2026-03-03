import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';
import api from '../utils/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [myPets, setMyPets] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Parse ONCE per render but depend on stable primitives (email/token)
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  }, []);
  const isAdmin = user?.role === 'admin';

  const token = useMemo(() => localStorage.getItem('token'), []);
  const userEmail = user?.email || '';
  const userName = user?.name || 'Pet Parent';

  const headers = useMemo(() => {
    return token ? { Authorization: `Bearer ${token}` } : undefined;
  }, [token]);

  const fetchData = useCallback(async (signal) => {
    if (!userEmail) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const [petsRes, bookingsRes] = await Promise.all([
        api.get('/pets', {
          params: { ownerEmail: userEmail },
          headers,
          signal
        }),
        api.get('/bookings', {
          params: { userEmail },
          headers,
          signal
        })
      ]);

      setMyPets(Array.isArray(petsRes.data) ? petsRes.data : []);

      const mapped = (Array.isArray(bookingsRes.data) ? bookingsRes.data : []).map((b) => ({
        id: b._id,
        pet: b.pet?.name || b.petName || '',
        service: b.service?.name || b.serviceType || '',
        time: b.date ? new Date(b.date).toLocaleString() : (b.time || ''),
        status: b.status || 'pending'
      }));

      setAppointments(mapped);
    } catch (err) {
      // ignore abort errors
      if (err?.name !== 'CanceledError' && err?.name !== 'AbortError') {
        setMyPets([]);
        setAppointments([]);
      }
    } finally {
      setLoading(false);
    }
  }, [userEmail, headers]);

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);

    const handler = () => fetchData(controller.signal);
    window.addEventListener('petsUpdated', handler);

    return () => {
      controller.abort();
      window.removeEventListener('petsUpdated', handler);
    };
  }, [fetchData]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo" onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
          PawScheduler
        </h2>
        <nav>
          <ul>
            <li className="active" onClick={() => navigate('/dashboard')}>Dashboard</li>
            <li onClick={() => navigate('/pet-profile')}>My Pets</li>
            <li onClick={() => navigate('/pet-health')}>Pet Health</li>
            <li onClick={() => navigate('/book-service')}>Book Service</li>
            <li onClick={() => navigate('/billing')}>Billing</li>
            {isAdmin && <li onClick={() => navigate('/history')}>History</li>}
            <li className="logout-li">
              <button onClick={handleLogout} className="sidebar-logout-btn">Logout</button>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="dashboard-header">
          <h1>Welcome back, {userName}!</h1>
          <button className="add-btn" onClick={() => navigate('/book-service')}>
            + Book New Service
          </button>
        </header>

        {loading ? (
          <div style={{ padding: 20, color: '#666' }}>Loading dashboard...</div>
        ) : (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <h3>{myPets.length}</h3>
                <p>Pets Registered</p>
              </div>
              <div className="stat-card">
                <h3>{appointments.length}</h3>
                <p>Upcoming Tasks</p>
              </div>
            </section>

            <section className="dashboard-section">
              <h2>Upcoming Appointments</h2>
              <div className="table-responsive">
                <table className="appointments-table">
                  <thead>
                    <tr>
                      <th>Pet</th>
                      <th>Service</th>
                      <th>Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((app) => (
                      <tr key={app.id}>
                        <td>{app.pet}</td>
                        <td>{app.service}</td>
                        <td>{app.time}</td>
                        <td>
                          <span className={`status ${String(app.status).toLowerCase()}`}>
                            {app.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {appointments.length === 0 && (
                  <div style={{ padding: 20, color: '#888' }}>
                    No bookings yet.
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;