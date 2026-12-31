import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import { formatCurrency, formatDate, formatTime } from '../utils/formatters';
import './ManageBookings.css';

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = statusFilter !== 'All' ? `?status=${statusFilter}` : '';
      const { data } = await api.get(`/admin/bookings${query}`);
      setBookings(data?.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load bookings.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusChange = async (bookingId, bookingStatus) => {
    setUpdatingId(bookingId);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.put(`/admin/bookings/${bookingId}/status`, {
        bookingStatus,
      });
      setBookings((prev) => {
        if (statusFilter !== 'All' && bookingStatus !== statusFilter) {
          return prev.filter((item) => item._id !== bookingId);
        }
        return prev.map((item) => (item._id === bookingId ? data.data : item));
      });
      setSuccess(`Booking status updated to ${bookingStatus}.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update booking status.'));
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="container page-wrapper fade-in">
      <div className="page-header">
        <div>
          <h1>Manage Bookings</h1>
          <p>View all customer cab bookings and update their fulfillment status.</p>
        </div>
        <Link to="/admin/dashboard" className="btn btn-outline">
          Dashboard
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="admin-booking-filters">
        {['All', ...STATUS_OPTIONS].map((status) => (
          <button
            key={status}
            type="button"
            className={`filter-pill-btn ${statusFilter === status ? 'is-active' : ''}`}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader text="Loading all bookings..." />
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <h3>No {statusFilter !== 'All' ? statusFilter.toLowerCase() : ''} bookings found</h3>
          <p>Select a different status filter or check back as new rides come in.</p>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Passenger</th>
                  <th>Vehicle</th>
                  <th>Route</th>
                  <th>Journey</th>
                  <th>Distance</th>
                  <th>Fare</th>
                  <th>Status Control</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>
                      <div className="cell-strong">{booking.userId?.name || 'Unknown'}</div>
                      <span className="cell-muted">{booking.userId?.phone || '—'}</span>
                    </td>
                    <td>
                      <div className="cell-strong">
                        {booking.vehicleId?.vehicleName || 'Removed'}
                      </div>
                      <span className="cell-muted">
                        {booking.vehicleId?.registrationNumber || '—'}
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
                    <td>{booking.distance} km</td>
                    <td className="cell-strong">{formatCurrency(booking.estimatedFare)}</td>
                    <td>
                      <div className="status-control-cell">
                        <StatusBadge status={booking.bookingStatus} />
                        <select
                          className="inline-select"
                          aria-label={`Update booking status for ${booking._id}`}
                          value={booking.bookingStatus}
                          disabled={updatingId === booking._id}
                          onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td>
                      <Link
                        to={`/bookings/${booking._id}`}
                        className="btn btn-outline btn-sm"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBookings;
