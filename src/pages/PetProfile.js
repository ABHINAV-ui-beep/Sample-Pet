import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';
import api from '../utils/api';

const PetProfile = () => {
  const navigate = useNavigate();
  
  const user = JSON.parse(localStorage.getItem('user'));
  const isAdmin = user?.role === 'admin';

  const [pets, setPets] = useState([]);

  const [newPet, setNewPet] = useState({ name: '', species: '', breed: '', age: '' });

  const getBreedOptions = (species) => {
    if (species === 'Dog') {
      // full list requested by user
      return [
        'Labrador Retriever', 'German Shepherd', 'Golden Retriever',
        'French Bulldog', 'Bulldog', 'Poodle', 'Beagle', 'Rottweiler',
        'German Shorthaired Pointer', 'Pembroke Welsh Corgi', 'Dachshund',
        'Siberian Husky', 'Boxer', 'Doberman Pinscher', 'Great Dane',
        'Shih Tzu', 'Cane Corso', 'Pomeranian', 'Cavalier King Charles Spaniel',
        'Boston Terrier', 'Shetland Sheepdog', 'Border Collie',
        'Bernese Mountain Dog', 'Havanese'
      ];
    } else if (species === 'Cat') {
      return [
        'Maine Coon', 'Ragdoll', 'Persian', 'Siamese', 'Exotic Shorthair',
        'British Shorthair', 'Abyssinian', 'American Shorthair', 'Sphynx',
        'Burmese', 'Bengal', 'Scottish Fold', 'Birman', 'Devon Rex',
        'Himalayan', 'Siberian', 'Russian Blue', 'Norwegian Forest Cat',
        'Tonkinese', 'Ocicat', 'Cornish Rex', 'Japanese Bobtail',
        'Manx', 'Oriental Shorthair'
      ];
    } else if (species === 'Bird') {
      return [
        'Budgerigar (Budgie)', 'Cockatiel', 'African Grey Parrot', 'Conure',
        'Lovebird', 'Amazon Parrot', 'Canary', 'Cockatoo', 'Finch', 'Macaw',
        'Parrotlet', 'Quaker Parrot', 'Eclectus Parrot', 'Lorikeet', 'Caique',
        'Indian Ringneck Parakeet', 'Senegal Parrot', 'Dove'
      ];
    }
    return [];
  };

  // Use the refresh method to ensure App.js and Navbar stay in sync
  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/login'; 
  };

  const handleAddPet = (e) => {
    e.preventDefault();
    if (!newPet.name || !newPet.species) return; 
    if ((newPet.species === 'Dog' || newPet.species === 'Cat') && !newPet.breed) return alert('Please select a breed');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) return alert('Please login first');

    api.post('/pets', { ...newPet, ownerEmail: user.email })
      .then(res => {
        setPets([...pets, res.data]);
        setNewPet({ name: '', species: '', breed: '', age: '' });
        // notify other parts of the app to refresh their data without a full reload
        window.dispatchEvent(new Event('petsUpdated'));
        navigate('/dashboard');
      })
      .catch(() => alert('Add pet failed'));
  };

  const removePet = (id) => {
    api.delete(`/pets/${id}`)
      .then(() => setPets(pets.filter(p => p._id !== id)))
      .catch(() => alert('Remove failed'));
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (user?.email) {
      api.get('/pets', { params: { ownerEmail: user.email } })
        .then(res => setPets(res.data))
        .catch(() => setPets([]));
    }
  }, []);

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <h2 className="logo" onClick={() => navigate('/dashboard')} style={{cursor: 'pointer'}}>
          PawScheduler
        </h2>
        <nav>
          <ul>
            {/* ADDED ALL LINKS TO MATCH DASHBOARD */}
            <li onClick={() => navigate('/dashboard')}>Dashboard</li>
            <li className="active">My Pets</li>
            <li onClick={() => navigate('/pet-health')}>Pet Health</li>
            <li onClick={() => navigate('/book-service')}>Book Service</li>
            <li onClick={() => navigate('/billing')}>Billing</li>
            {isAdmin && <li onClick={() => navigate('/history')}>History</li>}
            <li onClick={handleLogout} style={{ color: '#e74c3c', cursor: 'pointer', marginTop: '20px' }}>
              Logout
            </li>
          </ul>
        </nav>
      </aside>

      <main className="main-content">
        <header className="dashboard-header">
          <h1>My Furry Friends</h1>
          <p>Managing pets for {user?.name || 'Pet Parent'}</p>
        </header>

        <section className="stat-card" style={{ width: '100%', textAlign: 'left', marginBottom: '30px', boxSizing: 'border-box' }}>
          <h3>Add a New Pet</h3>
          <form onSubmit={handleAddPet} style={styles.formGrid}>
            <input 
              type="text" placeholder="Pet Name" required 
              value={newPet.name} onChange={(e) => setNewPet({...newPet, name: e.target.value})}
              style={styles.input}
            />
            <select 
              required 
              value={newPet.species} onChange={(e) => setNewPet({...newPet, species: e.target.value, breed: ''})}
              style={styles.input}
            >
              <option value="">Select Species</option>
              <option value="Dog">Dog</option>
              <option value="Cat">Cat</option>
              <option value="Bird">Bird</option>
              <option value="Other">Other</option>
            </select>
            {(newPet.species === 'Dog' || newPet.species === 'Cat' || newPet.species === 'Bird') ? (
              <select 
                value={newPet.breed} onChange={(e) => setNewPet({...newPet, breed: e.target.value})}
                style={styles.input}
                required
              >
                <option value="">Select Breed</option>
                {getBreedOptions(newPet.species).map(breed => (
                  <option key={breed} value={breed}>{breed}</option>
                ))}
              </select>
            ) : (
              <input 
                type="text" placeholder="Breed" 
                value={newPet.breed} onChange={(e) => setNewPet({...newPet, breed: e.target.value})}
                style={styles.input}
              />
            )}
            <input 
              type="number" placeholder="Age" 
              value={newPet.age} onChange={(e) => setNewPet({...newPet, age: e.target.value})}
              style={styles.input}
            />
            <button type="submit" className="add-btn" style={{ gridColumn: 'span 2' }}>Add Pet</button>
          </form>
        </section>

        <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {pets.map(pet => (
            <div key={pet.id} className="stat-card" style={styles.petCard}>
              <div style={styles.avatar}>{pet.species === 'Dog' ? '🐶' : pet.species === 'Cat' ? '🐱' : '🐾'}</div>
              <h3 style={{ margin: '10px 0' }}>{pet.name}</h3>
              <p style={{ color: '#666' }}>{pet.breed} • {pet.age} years old</p>
              <button 
                onClick={() => removePet(pet.id)} 
                style={styles.deleteLink}
              >
                Remove Profile
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

const styles = {
  formGrid: { 
    display: 'grid', 
    gridTemplateColumns: '1fr 1fr', 
    gap: '15px', 
    marginTop: '15px' 
  },
  input: { 
    padding: '12px', 
    borderRadius: '8px', 
    border: '1px solid #ddd',
    fontSize: '14px'
  },
  avatar: { fontSize: '45px', marginBottom: '5px' },
  petCard: { 
    display: 'flex', 
    flexDirection: 'column', 
    alignItems: 'center', 
    position: 'relative',
    padding: '25px' 
  },
  deleteLink: {
    marginTop: '15px',
    background: 'none',
    border: 'none',
    color: '#ff4d4f',
    cursor: 'pointer',
    textDecoration: 'underline',
    fontSize: '12px'
  }
};

export default PetProfile;