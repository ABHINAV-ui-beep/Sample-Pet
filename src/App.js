import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Components
import Navbar from './components/Navbar'; 

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PetProfile from './pages/PetProfile';
import AdminDashboard from './pages/AdminDashboard';
import ManageUsers from './pages/ManageUsers';
import PetHealth from './pages/PetHealth';
import BookService from './pages/BookService';
import Billing from './pages/Billing';
import History from './pages/history';

// --- PROTECTED ROUTE COMPONENT ---
// This handles the logic for both "logged in" and "admin only" checks.
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const user = JSON.parse(localStorage.getItem('user'));
  
  // 1. If no user is logged in, redirect to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 2. If the page is restricted to Admin and user is just a 'user', redirect to User Dashboard
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  // 3. Otherwise, show the requested page
  return children;
};

function App() {
  return (
    <Router>
      <div className="App">
        {/* Navbar is outside Routes so it shows on every page */}
        <Navbar /> 

        <Routes>
          {/* --- PUBLIC ROUTES --- */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* --- PROTECTED USER ROUTES --- */}
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="/pet-profile" element={
            <ProtectedRoute><PetProfile /></ProtectedRoute>
          } />
          <Route path="/pet-health" element={
            <ProtectedRoute><PetHealth /></ProtectedRoute>
          } />
          <Route path="/book-service" element={
            <ProtectedRoute><BookService /></ProtectedRoute>
          } />
          <Route path="/billing" element={
            <ProtectedRoute><Billing /></ProtectedRoute>
          } />
          <Route path="/history" element={
            <ProtectedRoute adminOnly={true}><History /></ProtectedRoute>
          } />

          {/* --- PROTECTED ADMIN ROUTES --- */}
          <Route 
            path="/admin-dashboard" 
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/all-users" 
            element={
              <ProtectedRoute adminOnly={true}>
                <ManageUsers />
              </ProtectedRoute>
            } 
          />

          {/* --- FALLBACK (404) --- */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;