import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import VehicleCard from '../components/VehicleCard';
import Loader from '../components/Loader';
import './Home.css';

const WHY_CHOOSE_US = [
  {
    number: '01',
    title: 'Transparent Pricing',
    description:
      'Know your exact fare upfront with our simple formula: Distance multiplied by Price Per Km. Zero surge surprises.',
  },
  {
    number: '02',
    title: 'Verified Chauffeurs',
    description:
      'Every driver undergoes thorough background verification, route training, and vehicle safety inspections.',
  },
  {
    number: '03',
    title: '24/7 Punctual Pickup',
    description:
      'Early morning airport transfer or late-night city commute — our fleet operates round the clock on schedule.',
  },
  {
    number: '04',
    title: 'Clean, Diverse Fleet',
    description:
      'Choose from nimble Mini hatchbacks, executive Sedans, spacious 7-seater SUVs, and flagship Luxury cars.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Pick Your Vehicle',
    description: 'Browse available cabs by type, seating capacity, and transparent per-km rate.',
  },
  {
    step: '2',
    title: 'Enter Trip Details',
    description: 'Provide pickup and drop locations, journey date, time, and trip distance.',
  },
  {
    step: '3',
    title: 'Review Estimated Fare',
    description: 'Get an instant, backend-validated fare estimate before confirming your ride.',
  },
  {
    step: '4',
    title: 'Ride & Track Status',
    description: 'Track Pending, Confirmed, and Completed bookings right from your dashboard.',
  },
];

const Home = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFeaturedVehicles = async () => {
      try {
        const { data } = await api.get('/vehicles?availabilityStatus=Available');
        setVehicles((data?.data || []).slice(0, 4));
      } catch {
        setError('Unable to load featured vehicles right now.');
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedVehicles();
  }, []);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-overlay" />
        <div className="container hero-content">
          <span className="hero-eyebrow">Smart City &amp; Outstation Mobility</span>
          <h1 className="hero-title">
            Your Ride, Ready When <span>You Are</span>
          </h1>
          <p className="hero-subtitle">
            Book well-maintained cabs in seconds with transparent per-kilometre pricing,
            verified chauffeurs, and real-time booking management.
          </p>

          <div className="hero-cta-group">
            <Link to="/book" className="btn btn-primary btn-lg">
              Book a Cab
            </Link>
            <Link to="/vehicles" className="btn btn-outline-light btn-lg">
              Explore Fleet
            </Link>
          </div>

          <div className="hero-metrics">
            <div className="hero-metric">
              <strong>4 Classes</strong>
              <span>Mini, Sedan, SUV &amp; Luxury</span>
            </div>
            <div className="hero-metric">
              <strong>24 / 7</strong>
              <span>Always-On Dispatch</span>
            </div>
            <div className="hero-metric">
              <strong>100%</strong>
              <span>Upfront Fare Clarity</span>
            </div>
          </div>
        </div>
      </section>

      {/* Available Vehicles Section */}
      <section className="home-section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Our Fleet</span>
            <h2 className="section-title">Available Vehicles</h2>
            <p className="section-subtitle">
              Hand-picked, thoroughly sanitized cars ready for your next city commute or highway drive.
            </p>
          </div>

          {loading ? (
            <Loader text="Loading available cabs..." />
          ) : error ? (
            <div className="alert alert-error">{error}</div>
          ) : vehicles.length === 0 ? (
            <div className="empty-state">
              <h3>No cabs available right now</h3>
              <p>Please check back shortly or browse our full fleet listing.</p>
              <Link to="/vehicles" className="btn btn-primary">
                View All Vehicles
              </Link>
            </div>
          ) : (
            <>
              <div className="home-vehicles-grid">
                {vehicles.map((vehicle) => (
                  <VehicleCard key={vehicle._id} vehicle={vehicle} />
                ))}
              </div>
              <div className="section-footer-cta">
                <Link to="/vehicles" className="btn btn-dark btn-lg">
                  View All Vehicles
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="home-section section-tinted">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Why SwiftCab</span>
            <h2 className="section-title">Why Choose Us</h2>
            <p className="section-subtitle">
              Engineered around reliability, safety, and honest pricing on every single kilometre.
            </p>
          </div>

          <div className="features-grid">
            {WHY_CHOOSE_US.map((item) => (
              <div key={item.number} className="feature-card card-hover">
                <span className="feature-number">{item.number}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="home-section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Simple Process</span>
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">
              From selecting your preferred cab to arriving comfortably at your destination.
            </p>
          </div>

          <div className="steps-grid">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="step-card">
                <div className="step-circle">{item.step}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div>
              <h2>Ready to plan your next ride?</h2>
              <p>
                Create an account in under a minute and enjoy effortless cab booking with full trip history.
              </p>
            </div>
            <div className="cta-actions">
              <Link to="/book" className="btn btn-primary btn-lg">
                Book a Cab Now
              </Link>
              <Link to="/register" className="btn btn-outline-light btn-lg">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
