import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-badge">SC</span>
          <span className="brand-text">
            Swift<span>Cab</span>
          </span>
        </Link>

        <button
          type="button"
          className={`navbar-toggle ${menuOpen ? 'is-open' : ''}`}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`navbar-menu ${menuOpen ? 'is-open' : ''}`}>
          <div className="navbar-links">
            <NavLink to="/" end onClick={closeMenu}>
              Home
            </NavLink>
            <NavLink to="/vehicles" onClick={closeMenu}>
              Vehicles
            </NavLink>
            <NavLink to="/about" onClick={closeMenu}>
              About
            </NavLink>

            {isAuthenticated && !isAdmin && (
              <>
                <NavLink to="/dashboard" onClick={closeMenu}>
                  Dashboard
                </NavLink>
                <NavLink to="/my-bookings" onClick={closeMenu}>
                  My Bookings
                </NavLink>
                <NavLink to="/book" onClick={closeMenu}>
                  Book a Cab
                </NavLink>
              </>
            )}

            {isAuthenticated && isAdmin && (
              <>
                <NavLink to="/admin/dashboard" onClick={closeMenu}>
                  Admin
                </NavLink>
                <NavLink to="/admin/vehicles" onClick={closeMenu}>
                  Fleet
                </NavLink>
                <NavLink to="/admin/bookings" onClick={closeMenu}>
                  Bookings
                </NavLink>
                <NavLink to="/admin/users" onClick={closeMenu}>
                  Users
                </NavLink>
              </>
            )}
          </div>

          <div className="navbar-actions">
            {isAuthenticated ? (
              <>
                <Link
                  to={isAdmin ? '/admin/dashboard' : '/profile'}
                  className="navbar-user"
                  onClick={closeMenu}
                >
                  <span className="user-avatar">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                  <span className="user-name">{user?.name?.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline-light btn-sm" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
