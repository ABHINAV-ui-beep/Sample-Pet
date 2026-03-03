import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';
import api from '../utils/api';

const ManageUsers = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/users')
      .then(res => setUsers(res.data))
      .catch(() => setUsers([]));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const deleteUser = (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    api.delete(`/users/${id}`)
      .then(() => setUsers(users.filter(u => u._id !== id)))
      .catch(() => alert('Delete failed'));
  };

  const toggleRole = (id) => {
    api.put(`/users/${id}/role`)
      .then(res => {
        setUsers(users.map(u => u._id === id ? { ...u, role: res.data.role } : u));
      })
      .catch(() => alert('Role update failed'));
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">PawScheduler</h2>
        <nav>
          <ul>
            <li onClick={() => navigate('/admin-dashboard')}>Admin Panel</li>
            <li className="active">Manage Users</li>
            <li onClick={() => navigate('/search')}>Find Services</li>
            <li onClick={handleLogout} style={{ color: '#e74c3c', cursor: 'pointer' }}>Logout</li>
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="dashboard-header">
          <div>
            <h1>User Management</h1>
            <p>View, edit roles, or remove registered members from the platform.</p>
          </div>
          <div className="stat-card" style={{ padding: '10px 20px', margin: 0 }}>
             <strong>Total Users: {users.length}</strong>
          </div>
        </header>

        <section className="dashboard-section">
          <div className="table-responsive">
            <table className="appointments-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`status ${u.role === 'admin' ? 'confirmed' : 'pending'}`}>
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td>{u.joined}</td>
                    <td>
                      <button 
                        onClick={() => toggleRole(u.id)}
                        style={styles.roleBtn}
                      >
                        Change Role
                      </button>
                      <button 
                        onClick={() => deleteUser(u.id)}
                        style={styles.deleteBtn}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};

const styles = {
  roleBtn: {
    background: '#f1f1f1',
    border: '1px solid #ddd',
    padding: '5px 10px',
    borderRadius: '4px',
    cursor: 'pointer',
    marginRight: '10px',
    fontSize: '12px'
  },
  deleteBtn: {
    background: 'none',
    border: 'none',
    color: '#ff4d4f',
    cursor: 'pointer',
    textDecoration: 'underline',
    fontSize: '12px'
  }
};

export default ManageUsers;