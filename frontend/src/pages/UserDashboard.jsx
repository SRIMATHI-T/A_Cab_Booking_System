import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import { formatCurrency, formatDate, formatTime } from '../utils/formatters';
import './UserDashboard.css';

const UserDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    completedBookings: 0,
    cancelledBookings: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const [profileRes, bookingsRes] = await Promise.all([
          api.get('/users/profile'),
          api.get('/bookings/my-bookings'),
        ]);
        if (profileRes?.data?.stats) {
          setStats(profileRes.data.stats);
        }
        setRecentBookings((bookingsRes?.data?.data || []).slice(0, 5));
      } catch (err) {
        setError(getApiErrorMessage(err, 'Unable to load dashboard data.'));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="container page-wrapper">
        <Loader text="Loading your dashboard..." fullPage />
      </div>
    );
  }

  return (
    <div className="container page-wrapper fade-in">
      <div className="user-welcome-banner">
        <div>
          <span className="welcome-eyebrow">Passenger Dashboard</span>
          <h1>Welcome back, {user?.name?.split(' ')[0] || 'Traveler'}!</h1>
          <p>
            Track your active rides, review fare summaries, or schedule your next journey in seconds.
          </p>
        </div>
        <div className="welcome-actions">
          <Link to="/book" className="btn btn-primary">
            Book a Cab
          </Link>
          <Link to="/profile" className="btn btn-outline-light">
            Edit Profile
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="dashboard-stats-grid">
        <StatCard
          label="Total Bookings"
          value={stats.totalBookings}
          subtext="All trips booked"
          tone="slate"
          symbol="#"
        />
        <StatCard
          label="Pending Bookings"
          value={stats.pendingBookings}
          subtext="Awaiting confirmation"
          tone="amber"
          symbol="..."
        />
        <StatCard
          label="Confirmed Rides"
          value={stats.confirmedBookings}
          subtext="Scheduled & ready"
          tone="blue"
          symbol=">"
        />
        <StatCard
          label="Completed Trips"
          value={stats.completedBookings}
          subtext="Successfully finished"
          tone="green"
          symbol="OK"
        />
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <h2>Recent Bookings</h2>
          <Link to="/my-bookings" className="btn btn-outline btn-sm">
            View All Bookings
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="dashboard-empty">
            <h3>No bookings yet</h3>
            <p>Pick a cab from our fleet and make your first reservation today.</p>
            <Link to="/book" className="btn btn-primary">
              Book Your First Ride
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Route</th>
                  <th>Date &amp; Time</th>
                  <th>Distance</th>
                  <th>Est. Fare</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>
                      <div className="cell-strong">
                        {booking.vehicleId?.vehicleName || 'Removed Vehicle'}
                      </div>
                      <span className="cell-muted">
                        {booking.vehicleId?.vehicleType || '—'}
                      </span>
                    </td>
                    <td>
                      <div className="route-cell">
                        <span>{booking.pickupLocation}</span>
                        <span className="route-arrow">&rarr;</span>
                        <span>{booking.dropLocation}</span>
                      </div>
                    </td>
                    <td>
                      <div>{formatDate(booking.journeyDate)}</div>
                      <span className="cell-muted">{formatTime(booking.journeyTime)}</span>
                    </td>
                    <td>{booking.distance} km</td>
                    <td className="cell-strong">{formatCurrency(booking.estimatedFare)}</td>
                    <td>
                      <StatusBadge status={booking.bookingStatus} />
                    </td>
                    <td>
                      <Link
                        to={`/bookings/${booking._id}`}
                        className="btn btn-outline btn-sm"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="quick-links-grid">
        <Link to="/vehicles" className="card quick-link-card card-hover">
          <h3>Browse Available Cabs</h3>
          <p>Explore Mini, Sedan, SUV, and Luxury cars with upfront rates.</p>
        </Link>
        <Link to="/my-bookings" className="card quick-link-card card-hover">
          <h3>Booking History</h3>
          <p>Filter bookings by status, inspect invoices, or cancel eligible rides.</p>
        </Link>
        <Link to="/profile" className="card quick-link-card card-hover">
          <h3>Account &amp; Security</h3>
          <p>Keep your contact number, email, and password up to date.</p>
        </Link>
      </div>
    </div>
  );
};

export default UserDashboard;
