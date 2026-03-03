import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Dashboard.css';
import api from '../utils/api';

const ServiceSearch = () => {
  const providers = [
    { id: 1, name: 'Happy Paws Grooming', category: 'Grooming', rating: 4.8, location: 'Downtown' },
    { id: 2, name: 'City Vet Hospital', category: 'Vet', rating: 4.9, location: 'Westside' },
    { id: 3, name: 'Walkies Pet Care', category: 'Walking', rating: 4.5, location: 'East End' },
    { id: 4, name: 'Elite Pet Training', category: 'Training', rating: 4.7, location: 'North Side' },
  ];

  const [providers, setProviders] = useState([]);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    api.get('/services')
      .then(res => setProviders(res.data))
      .catch(() => setProviders([]));
  }, []);

  const filteredProviders = filter === 'All' 
    ? providers 
    : providers.filter(p => p.category === filter);

  return (
    <div style={{ padding: '40px' }}>
      <header style={{ marginBottom: '30px' }}>
        <h1>Find a Service</h1>
        <p>Browse top-rated pet care providers in your area.</p>
        
        {/* Filter Buttons */}
        <div style={styles.filterBar}>
          {['All', 'Grooming', 'Vet', 'Walking', 'Training'].map(cat => (
            <button 
              key={cat} 
              onClick={() => setFilter(cat)}
              style={{
                ...styles.filterBtn,
                background: filter === cat ? '#3bc0e9ff' : '#fff',
                color: filter === cat ? '#fff' : '#333'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
        {filteredProviders.map(p => (
          <div key={p.id} className="stat-card" style={{ textAlign: 'left' }}>
            <div style={styles.categoryBadge}>{p.category}</div>
            <h3>{p.name}</h3>
            <p>📍 {p.location}</p>
            <p>⭐ {p.rating} / 5.0</p>
            <Link to="/book-service">
              <button className="add-btn" style={{ width: '100%', marginTop: '15px' }}>Book Now</button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  filterBar: { display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' },
  filterBtn: { 
    padding: '8px 20px', 
    border: '1px solid #3bc0e9ff', 
    borderRadius: '20px', 
    cursor: 'pointer',
    fontWeight: 'bold',
    transition: '0.3s'
  },
  categoryBadge: {
    display: 'inline-block',
    background: '#f0f0f0',
    padding: '2px 10px',
    borderRadius: '4px',
    fontSize: '12px',
    marginBottom: '10px'
  }
};

export default ServiceSearch;