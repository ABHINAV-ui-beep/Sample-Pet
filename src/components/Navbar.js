import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/Navbar.css';

const Navbar = () => {
  // We parse the user from localStorage to decide which links to show
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => setMenuOpen(open => !open);

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = "/";
  };

  const linkClass = (path) => {
    return location.pathname === path ? 'active-link' : '';
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link to="/">
          <img src="logo.png" alt="PetCare Logo" className="logo-image" />
        </Link>
      </div>

      {/* hamburger for mobile */}
      <button className="menu-toggle" onClick={toggleMenu} aria-label="Menu">
        <span className="bar"></span>
        <span className="bar"></span>
        <span className="bar"></span>
      </button>

      <div className={`navbar-links ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(false)}>
        <Link to="/" className={linkClass('/')}>Home</Link>

        {!user || !user.role ? (
          <>
            <Link to="/login" className={linkClass('/login')}>Login</Link>
            <Link to="/register" className="signup-btn">Sign Up</Link>
          </>
        ) : (
          <>
            {user.role === 'admin' ? (
              <>
                <Link to="/admin-dashboard" className={linkClass('/admin-dashboard')}>Admin Panel</Link>
                <Link to="/all-users" className={linkClass('/all-users')}>Manage Users</Link>
                <Link to="/history" className={linkClass('/history')}>History</Link>
              </>
            ) : (
              <>
                <Link to="/dashboard" className={linkClass('/dashboard')}>Dashboard</Link>
                <Link to="/pet-profile" className={linkClass('/pet-profile')}>My Pets</Link>
              </>
            )}
            <button onClick={handleLogout} className="logout-navbar-btn">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
