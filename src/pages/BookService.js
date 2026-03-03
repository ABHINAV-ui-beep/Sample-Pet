import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';
import api from '../utils/api';

const BookService = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const isAdmin = user?.role === 'admin';
  
  const [booking, setBooking] = useState({
    petName: '',
    serviceType: 'Grooming',
    date: '',
    time: ''
  });

  const [pets, setPets] = useState([]);
  const [hasPendingBooking, setHasPendingBooking] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (user?.email) {
      // Fetch pets
      api.get('/pets', { params: { ownerEmail: user.email } })
        .then(res => setPets(res.data))
        .catch(() => setPets([]));

      // Check for pending bookings
      api.get('/bookings', { params: { userEmail: user.email } })
        .then(res => {
          const pending = res.data.some(b => b.status === 'Pending');
          setHasPendingBooking(pending);
        })
        .catch(() => setHasPendingBooking(false));
    }
  }, []);

  // Consistency fix: Use window.location.href for logout
  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const handleBooking = (e) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) return alert('Please login first');

    api.post('/bookings', { ...booking, userEmail: user.email })
      .then(() => {
        alert(`Success! Appointment requested for ${booking.petName} on ${booking.date}.`);
        navigate('/dashboard');
      })
      .catch((err) => alert(err?.response?.data?.message || 'Booking failed'));
  };

  return (
    <div className="dashboard-container">
      {/* --- Sidebar UPDATED with all links --- */}
      <aside className="sidebar">
        <h2 className="logo" onClick={() => navigate('/dashboard')} style={{cursor: 'pointer'}}>
          PawScheduler
        </h2>
        <nav>
          <ul>
            <li onClick={() => navigate('/dashboard')}>Dashboard</li>
            <li onClick={() => navigate('/pet-profile')}>My Pets</li>
            <li onClick={() => navigate('/pet-health')}>Pet Health</li>
            <li className="active">Book Service</li>
            <li onClick={() => navigate('/billing')}>Billing</li>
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

      {/* --- Main Content --- */}
      <main className="main-content">
        <header className="dashboard-header">
          <h1>Book a Service</h1>
          <p>Schedule a professional care session for your pet.</p>
        </header>

        <div style={styles.formWrapper}>
          <section className="stat-card" style={styles.formContainer}>
            <h3 style={{ marginBottom: '20px' }}>Request Appointment</h3>
            {hasPendingBooking && (
              <p style={{ color: '#e74c3c', fontWeight: 'bold', marginBottom: '20px' }}>
                You have a pending booking request. Please wait for admin approval before booking new services.
              </p>
            )}
            <form onSubmit={handleBooking} style={styles.form}>
              
              <div style={styles.inputGroup}>
                <label style={styles.label}>Select Your Pet</label>
                <select 
                  required
                  style={styles.select}
                  onChange={(e) => setBooking({...booking, petName: e.target.value})}
                >
                  <option value="">-- Choose Pet --</option>
                  {pets.map(p => (<option key={p._id} value={p.name}>{p.name}</option>))}
                </select>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Service Needed</label>
                <select 
                  style={styles.select}
                  onChange={(e) => setBooking({...booking, serviceType: e.target.value})}
                >
                  <option value="Grooming">Grooming</option>
                  <option value="Walking">Walking</option>
                  <option value="Health Checkup">Health Checkup</option>
                  <option value="Boarding">Boarding</option>
                </select>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Preferred Date</label>
                <input 
                  type="date" 
                  required
                  style={styles.input}
                  min={new Date().toISOString().split("T")[0]} 
                  onChange={(e) => setBooking({...booking, date: e.target.value})}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Preferred Time</label>
                <input 
                  type="time" 
                  style={styles.input}
                  onChange={(e) => setBooking({...booking, time: e.target.value})}
                />
              </div>

              <button type="submit" className="add-btn" style={styles.submitBtn}>
                Submit Request
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
};

const styles = {
  formWrapper: { display: 'flex', justifyContent: 'center', marginTop: '20px' },
  formContainer: { width: '100%', maxWidth: '600px', textAlign: 'left' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
  label: { fontWeight: '600', color: '#555', fontSize: '14px' },
  select: { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', background: '#fff' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #ddd' },
  submitBtn: { padding: '14px', fontSize: '16px', marginTop: '10px' }
};

export default BookService;