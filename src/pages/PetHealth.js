import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';
import api from '../utils/api';

const PetHealth = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const userStr = localStorage.getItem('user');
  const user = useMemo(() => (userStr ? JSON.parse(userStr) : null), [userStr]);
  const isAdmin = user?.role === 'admin';
  const [healthData, setHealthData] = useState([]);
  const [pets, setPets] = useState([]);
  const [newRecord, setNewRecord] = useState({ petId: '', type: '', detail: '', date: '', vet: '' });
  const [showForm, setShowForm] = useState(false);
  const userEmail = user?.email || '';

  useEffect(() => {
    if (!userEmail) return;

    const token = localStorage.getItem('token');
    const headers = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

    const fetchPets = api
      .get('/pets', { params: { ownerEmail: userEmail }, ...headers })
      .then(res => setPets(Array.isArray(res.data) ? res.data : []))
      .catch(() => setPets([]));

    const fetchHealth = api
      .get('/health', { ...headers })
      .then(res => {
        const all = Array.isArray(res.data) ? res.data : [];

        // ✅ Filter health records to ONLY this user's pets
        // Use pets list (ownerEmail) as the source of truth
        // But pets might not be loaded yet on first call, so we temporarily keep all,
        // and we will re-filter after pets are fetched (below).
        setHealthData(all);
      })
      .catch(() => setHealthData([]));

    Promise.all([fetchPets, fetchHealth]).catch(() => {});
  }, [userEmail]);

  // ✅ Re-filter health records once pets are loaded
  const myPetIdSet = useMemo(() => new Set(pets.map(p => p._id)), [pets]);

  const myHealthData = useMemo(() => {
    if (!pets.length) return healthData; // fallback until pets load
    return (healthData || []).filter(r => {
      const pid = r?.petId?._id || r?.petId;
      return myPetIdSet.has(pid);
    });
  }, [healthData, pets, myPetIdSet]);

  const filteredData = useMemo(() => {
    if (filter === 'All') return myHealthData;
    return myHealthData.filter(record => record?.petId?.name === filter);
  }, [filter, myHealthData]);

  const petNames = useMemo(() => {
    const names = myHealthData
      .map(item => item?.petId?.name)
      .filter(Boolean);
    return ['All', ...Array.from(new Set(names))];
  }, [myHealthData]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  const addRecord = async () => {
    if (!newRecord.petId || !newRecord.type || !newRecord.detail || !newRecord.date) {
      return alert('Fill all fields');
    }

    const token = localStorage.getItem('token');
    const headers = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

    try {
      const payload = { ...newRecord, date: new Date(newRecord.date).toISOString() };
      const res = await api.post('/health', payload, { ...headers });

      // ✅ Safer update (functional setState)
      setHealthData(prev => [...prev, res.data]);

      setNewRecord({ petId: '', type: '', detail: '', date: '', vet: '' });
      setShowForm(false);
    } catch (err) {
      console.error('Failed to add health record:', err?.response?.data?.message || err.message);
      alert('Failed to add record: ' + (err?.response?.data?.message || 'Unknown error'));
    }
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
            <li onClick={() => navigate('/dashboard')}>Dashboard</li>
            <li onClick={() => navigate('/pet-profile')}>My Pets</li>
            <li className="active">Pet Health</li>
            <li onClick={() => navigate('/book-service')}>Book Service</li>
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

      {/* Main Content */}
      <main className="main-content">
        <header className="dashboard-header">
          <div>
            <h1>Medical & Health Records</h1>
            <p>Track vaccinations, medications, and vet visits.</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <select
              style={styles.filterSelect}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {petNames.map(name => <option key={name} value={name}>{name}</option>)}
            </select>
            <button className="add-btn" onClick={() => setShowForm(v => !v)}>
              + Add Record
            </button>
          </div>
        </header>

        {showForm && (
          <div style={styles.formContainer}>
            <select
              value={newRecord.petId}
              onChange={(e) => setNewRecord({ ...newRecord, petId: e.target.value })}
              style={styles.input}
            >
              <option value="">Select Pet</option>
              {pets.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>

            <input
              type="text"
              placeholder="Type (e.g., Vaccination)"
              value={newRecord.type}
              onChange={(e) => setNewRecord({ ...newRecord, type: e.target.value })}
              style={styles.input}
            />

            <input
              type="text"
              placeholder="Detail"
              value={newRecord.detail}
              onChange={(e) => setNewRecord({ ...newRecord, detail: e.target.value })}
              style={styles.input}
            />

            <input
              type="date"
              value={newRecord.date}
              onChange={(e) => setNewRecord({ ...newRecord, date: e.target.value })}
              style={styles.input}
            />

            <input
              type="text"
              placeholder="Vet"
              value={newRecord.vet}
              onChange={(e) => setNewRecord({ ...newRecord, vet: e.target.value })}
              style={styles.input}
            />

            <button onClick={addRecord} style={styles.addBtn}>Add</button>
            <button onClick={() => setShowForm(false)} style={styles.cancelBtn}>Cancel</button>
          </div>
        )}

        <div className="stats-grid" style={styles.gridCustom}>
          {filteredData.map((record) => {
            const dateText = record?.date
              ? new Date(record.date).toLocaleDateString()
              : '';

            return (
              <div key={record._id} className="stat-card" style={styles.cardCustom}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3 style={{ margin: 0, color: '#333' }}>{record?.petId?.name || 'Unknown Pet'}</h3>
                  <span style={styles.tag}>{record?.type}</span>
                </div>

                <p style={{ margin: '15px 0 10px 0', fontWeight: 'bold', fontSize: '16px' }}>
                  {record?.detail}
                </p>

                <hr style={{ border: '0', borderTop: '1px solid #eee', marginBottom: '10px' }} />

                <div style={{ fontSize: '14px', color: '#666', lineHeight: '1.6' }}>
                  <p>📅 <strong>Date:</strong> {dateText}</p>
                  <p>🩺 <strong>Vet:</strong> {record?.vet || 'N/A'}</p>
                </div>
              </div>
            );
          })}
        </div>

        {filteredData.length === 0 && (
          <div style={{ textAlign: 'center', marginTop: '50px', color: '#888' }}>
            No health records found for this pet.
          </div>
        )}
      </main>
    </div>
  );
};

const styles = {
  gridCustom: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px'
  },
  cardCustom: {
    textAlign: 'left',
    borderLeft: '5px solid #3bc0e9ff',
    background: '#fff',
    padding: '20px'
  },
  tag: {
    background: '#e1f5fe',
    color: '#0288d1',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: 'bold',
    textTransform: 'uppercase'
  },
  filterSelect: {
    padding: '8px 15px',
    borderRadius: '5px',
    border: '1px solid #ddd',
    fontSize: '14px',
    background: '#fff'
  },
  formContainer: {
    background: '#f9f9f9',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '20px',
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap'
  },
  input: {
    padding: '8px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    flex: 1,
    minWidth: '150px'
  },
  addBtn: {
    background: '#2ecc71',
    color: 'white',
    border: 'none',
    padding: '8px 15px',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  cancelBtn: {
    background: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '8px 15px',
    borderRadius: '4px',
    cursor: 'pointer'
  }
};

export default PetHealth;