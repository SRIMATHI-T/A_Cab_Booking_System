import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import { formatCurrency, formatDate, formatTime } from '../utils/formatters';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/admin/dashboard');
        setStats(data.stats);
        setRecentBookings(data.recentBookings || []);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Unable to load admin dashboard metrics.'));
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="container page-wrapper">
        <Loader text="Loading admin dashboard..." fullPage />
      </div>
    );
  }

  return (
    <div className="container page-wrapper fade-in">
      <div className="admin-hero-bar">
        <div>
          <span className="admin-eyebrow">Admin Control Center</span>
          <h1>Fleet &amp; Booking Overview</h1>
          <p>Monitor live system metrics, manage vehicles, approve rides, and track user activity.</p>
        </div>
        <div className="admin-hero-actions">
          <Link to="/admin/vehicles/add" className="btn btn-primary">
            + Add Vehicle
          </Link>
          <Link to="/admin/bookings" className="btn btn-outline-light">
            Manage Bookings
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {stats && (
        <div className="admin-stats-grid">
          <StatCard
            label="Total Users"
            value={stats.totalUsers}
            subtext={`${stats.totalCustomers} customer accounts`}
            tone="blue"
            symbol="U"
          />
          <StatCard
            label="Total Vehicles"
            value={stats.totalVehicles}
            subtext="Registered in fleet"
            tone="slate"
            symbol="V"
          />
          <StatCard
            label="Available Vehicles"
            value={stats.availableVehicles}
            subtext="Ready for booking"
            tone="green"
            symbol="AV"
          />
          <StatCard
            label="Total Bookings"
            value={stats.totalBookings}
            subtext="All-time reservations"
            tone="slate"
            symbol="B"
          />
          <StatCard
            label="Pending Bookings"
            value={stats.pendingBookings}
            subtext="Need confirmation"
            tone="amber"
            symbol="!"
          />
          <StatCard
            label="Confirmed Bookings"
            value={stats.confirmedBookings}
            subtext="Scheduled trips"
            tone="blue"
            symbol="CF"
          />
          <StatCard
            label="Completed Bookings"
            value={stats.completedBookings}
            subtext={`Revenue: ${formatCurrency(stats.totalRevenue)}`}
            tone="green"
            symbol="OK"
          />
          <StatCard
            label="Cancelled Bookings"
            value={stats.cancelledBookings}
            subtext="User or admin cancelled"
            tone="rose"
            symbol="X"
          />
        </div>
      )}

      <div className="admin-nav-grid">
        <Link to="/admin/vehicles" className="card admin-nav-card card-hover">
          <h3>Manage Vehicles</h3>
          <p>Add, edit, delete, or change vehicle availability across all categories.</p>
          <span className="admin-nav-link">Open Fleet &rarr;</span>
        </Link>
        <Link to="/admin/bookings" className="card admin-nav-card card-hover">
          <h3>Manage Bookings</h3>
          <p>Review all customer reservations and update Pending, Confirmed, or Completed status.</p>
          <span className="admin-nav-link">Open Bookings &rarr;</span>
        </Link>
        <Link to="/admin/users" className="card admin-nav-card card-hover">
          <h3>View Users</h3>
          <p>Inspect all registered users, roles, contact info, and total bookings.</p>
          <span className="admin-nav-link">Open Directory &rarr;</span>
        </Link>
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <h2>Recent Bookings</h2>
          <Link to="/admin/bookings" className="btn btn-outline btn-sm">
            View All Bookings
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="dashboard-empty">
            <h3>No bookings recorded yet</h3>
            <p>Incoming customer cab reservations will appear here.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Passenger</th>
                  <th>Vehicle</th>
                  <th>Route</th>
                  <th>Date &amp; Time</th>
                  <th>Fare</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>
                      <div className="cell-strong">{booking.userId?.name || 'Unknown'}</div>
                      <span className="cell-muted">{booking.userId?.email || '—'}</span>
                    </td>
                    <td>
                      <div className="cell-strong">
                        {booking.vehicleId?.vehicleName || 'Removed'}
                      </div>
                      <span className="cell-muted">
                        {booking.vehicleId?.vehicleType || '—'}
                      </span>
                    </td>
                    <td>
                      <div className="route-stack">
                        <span>{booking.pickupLocation}</span>
                        <span className="cell-muted">&rarr; {booking.dropLocation}</span>
                      </div>
                    </td>
                    <td>
                      <div>{formatDate(booking.journeyDate)}</div>
                      <span className="cell-muted">{formatTime(booking.journeyTime)}</span>
                    </td>
                    <td className="cell-strong">{formatCurrency(booking.estimatedFare)}</td>
                    <td>
                      <StatusBadge status={booking.bookingStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
