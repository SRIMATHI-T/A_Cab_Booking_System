import React from 'react';
import { Link } from 'react-router-dom';
import './About.css';

const About = () => {
  return (
    <div className="about-page fade-in">
      <section className="about-hero">
        <div className="container">
          <span className="section-eyebrow">About SwiftCab</span>
          <h1>Reimagining Everyday &amp; Outstation Travel</h1>
          <p>
            SwiftCab combines a carefully inspected multi-class vehicle fleet with honest
            per-kilometre pricing so every journey feels calm, dependable, and predictable.
          </p>
        </div>
      </section>

      <section className="container about-content">
        <div className="about-grid">
          <div className="card about-story">
            <h2>Our Mission</h2>
            <p>
              We built SwiftCab to eliminate hidden booking fees, unreliable arrival windows, and
              unclear fare estimates. Whether you need a compact Mini for a quick errand, an
              executive Sedan for an airport run, a 7-seater SUV for a weekend family getaway, or a
              Luxury saloon for a milestone event, you see the exact rate before you book.
            </p>
            <p>
              Every fare is calculated transparently using a straightforward formula verified on our
              servers: <strong>Estimated Fare = Distance &times; Price Per Km</strong>.
            </p>
          </div>

          <div className="about-stats-grid">
            <div className="card about-stat">
              <strong>4+</strong>
              <span>Cab Categories</span>
            </div>
            <div className="card about-stat">
              <strong>24/7</strong>
              <span>Booking Availability</span>
            </div>
            <div className="card about-stat">
              <strong>100%</strong>
              <span>Backend Fare Validation</span>
            </div>
            <div className="card about-stat">
              <strong>Fast</strong>
              <span>Instant Status Tracking</span>
            </div>
          </div>
        </div>

        <div className="about-values">
          <div className="section-header">
            <span className="section-eyebrow">Our Standards</span>
            <h2 className="section-title">Built Around Passenger Trust</h2>
          </div>

          <div className="values-grid">
            <div className="card value-card">
              <h3>Safety First</h3>
              <p>
                Regular multi-point vehicle inspections, clean cabins, and verified chauffeurs ensure
                complete peace of mind on every trip.
              </p>
            </div>
            <div className="card value-card">
              <h3>Honest Billing</h3>
              <p>
                No unexpected multipliers. Our backend validates distance against each vehicle&apos;s
                published per-kilometre rate for fair billing.
              </p>
            </div>
            <div className="card value-card">
              <h3>Role-Secured Platform</h3>
              <p>
                JWT authentication, encrypted passwords, and dedicated user and admin dashboards keep
                every booking secure and well managed.
              </p>
            </div>
          </div>
        </div>

        <div className="about-cta card">
          <div>
            <h2>Experience SwiftCab Today</h2>
            <p>Browse our live fleet and book your next ride in less than a minute.</p>
          </div>
          <div className="about-cta-btns">
            <Link to="/vehicles" className="btn btn-dark">
              Browse Vehicles
            </Link>
            <Link to="/book" className="btn btn-primary">
              Book a Cab
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
