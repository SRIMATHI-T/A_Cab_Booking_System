import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand">
              <span className="brand-badge">SC</span>
              <span>
                Swift<span className="accent">Cab</span>
              </span>
            </Link>
            <p className="footer-desc">
              Safe, punctual, and transparently priced cab bookings across city commutes,
              airport transfers, and outstation journeys.
            </p>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/vehicles">Available Vehicles</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/book">Book a Cab</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Vehicle Fleet</h4>
            <ul>
              <li><Link to="/vehicles?type=Mini">Mini Hatchbacks</Link></li>
              <li><Link to="/vehicles?type=Sedan">Executive Sedans</Link></li>
              <li><Link to="/vehicles?type=SUV">Family SUVs</Link></li>
              <li><Link to="/vehicles?type=Luxury">Luxury Chauffeurs</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact Support</h4>
            <ul className="footer-contact">
              <li>support@swiftcab.com</li>
              <li>+91 800-555-0199</li>
              <li>MG Road, Bengaluru, India</li>
              <li>24/7 Dispatch & Support</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} SwiftCab Mobility. All rights reserved.</p>
          <p>Transparent pricing &bull; Verified chauffeurs &bull; Instant confirmation</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
