import React from 'react';

const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div style={styles.content}>
        <div>
          <h3 style={{ color: '#ff6b6b' }}>PawScheduler</h3>
          <p>Professional care for your furry friends.</p>
        </div>
        <div style={styles.links}>
          <p>© 2026 PetCare Inc.</p>
          <p>Privacy Policy</p>
          <p>Terms of Service</p>
        </div>
      </div>
    </footer>
  );
};

const styles = {
  footer: { background: '#2d3436', color: '#fff', padding: '40px 50px', marginTop: '50px' },
  content: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' },
  links: { textAlign: 'right', fontSize: '14px', color: '#ccc' }
};

export default Footer;