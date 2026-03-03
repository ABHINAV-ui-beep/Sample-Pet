import React from 'react';
import { Link } from 'react-router-dom';
import walkIcon from '../assets/walking.svg';
import groomIcon from '../assets/grooming.svg';
import vetIcon from '../assets/vet.svg';

const Home = () => {
  return (
    <div style={styles.container}>
      {/* Hero Section */}
      <header style={styles.hero}>
        <h1 style={styles.title}>Expert Care for Your Best Friend</h1>
        <p style={styles.subtitle}>
          The all-in-one platform to schedule grooming, walking, and vet visits with ease.
        </p>
        <div style={styles.buttonGroup}>
          <Link to="/book-service">
            <button style={styles.primaryBtn}>Book a Service</button>
          </Link>
          <button style={styles.secondaryBtn}>Learn More</button>
        </div>
      </header>

      {/* Quick Services Section */}
      <section style={styles.services}>
        <div style={styles.card}>
          <img src={walkIcon} alt="Pet Walking" style={styles.icon} />
          <h3>Pet Walking</h3>
          <p>Daily exercise for your energetic pups.</p>
        </div>
        <div style={styles.card}>
          <img src={groomIcon} alt="Grooming" style={styles.icon} />
          <h3>Grooming</h3>
          <p>Full-service spa treatments for all breeds.</p>
        </div>
        <div style={styles.card}>
          <img src={vetIcon} alt="Vet Consults" style={styles.icon} />
          <h3>Vet Consults</h3>
          <p>Easy scheduling for routine checkups.</p>
        </div>
      </section>
    </div>
  );
};

const styles = {
  container: { fontFamily: 'Arial, sans-serif', color: '#333' },
  hero: { textAlign: 'center', padding: '100px 20px', background: '#f8f9fa' },
  title: { fontSize: '3rem', marginBottom: '10px' },
  subtitle: { fontSize: '1.2rem', color: '#666', maxWidth: '600px', margin: '0 auto 30px' },
  buttonGroup: { display: 'flex', justifyContent: 'center', gap: '15px' },
  primaryBtn: { padding: '15px 30px', background: '#3bc0e9ff', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
  secondaryBtn: { padding: '15px 30px', background: '#fff', border: '2px solid #3bc0e9ff', color: '#3bc0e9ff', borderRadius: '5px', cursor: 'pointer' },
  services: { display: 'flex', justifyContent: 'center', gap: '30px', padding: '50px' },
  card: { padding: '24px', border: '1px solid #eee', borderRadius: '12px', width: '260px', textAlign: 'center', boxShadow: '0 6px 18px rgba(0,0,0,0.06)', background: '#fff' },
  icon: { width: '64px', height: '64px', marginBottom: '12px' }
};

export default Home;