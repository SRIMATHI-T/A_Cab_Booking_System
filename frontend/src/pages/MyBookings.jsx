import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import { formatCurrency, formatDate, formatTime } from '../utils/formatters';
import './MyBookings.css';

const STATUS_TABS = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [activeStatus, setActiveStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [cancellingId, setCancellingId] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/bookings/my-bookings');
      setBookings(data?.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load bookings.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm('Are you sure you want to cancel this booking?');
    if (!confirmed) return;

    setCancellingId(bookingId);
    setError('');
    setActionMessage('');
    try {
      const { data } = await api.put(`/bookings/${bookingId}/cancel`);
      setBookings((prev) =>
        prev.map((item) => (item._id === bookingId ? data.data : item))
      );
      setActionMessage('Booking cancelled successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to cancel booking.'));
    } finally {
      setCancellingId('');
    }
  };

  const filteredBookings =
    activeStatus === 'All'
      ? bookings
      : bookings.filter((b) => b.bookingStatus === activeStatus);

  return (
    <div className="container page-wrapper fade-in">
      <div className="page-header">
        <div>
          <h1>My Bookings</h1>
          <p>Review your booking history, check live ride statuses, or cancel eligible trips.</p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book a Cab
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}

      <div className="booking-status-tabs">
        {STATUS_TABS.map((status) => {
          const count =
            status === 'All'
              ? bookings.length
              : bookings.filter((b) => b.bookingStatus === status).length;
          return (
            <button
              key={status}
              type="button"
              className={`status-tab ${activeStatus === status ? 'is-active' : ''}`}
              onClick={() => setActiveStatus(status)}
            >
              {status} <span className="tab-count">{count}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <Loader text="Loading booking history..." />
      ) : filteredBookings.length === 0 ? (
        <div className="empty-state">
          <h3>No {activeStatus !== 'All' ? activeStatus.toLowerCase() : ''} bookings found</h3>
          <p>
            {activeStatus === 'All'
              ? 'You have not booked any cabs yet. Start by choosing a vehicle.'
              : 'Try switching to another status tab to see your other trips.'}
          </p>
          <Link to="/book" className="btn btn-primary">
            Book a Cab
          </Link>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Pickup &rarr; Drop</th>
                  <th>Journey</th>
                  <th>Distance</th>
                  <th>Estimated Fare</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking) => {
                  const canCancel =
                    booking.bookingStatus === 'Pending' ||
                    booking.bookingStatus === 'Confirmed';

                  return (
                    <tr key={booking._id}>
                      <td>
                        <div className="cell-strong">
                          {booking.vehicleId?.vehicleName || 'Removed Vehicle'}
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
                        <StatusBadge status={booking.bookingStatus} />
                      </td>
                      <td>
                        <div className="table-actions">
                          <Link
                            to={`/bookings/${booking._id}`}
                            className="btn btn-outline btn-sm"
                          >
                            View
                          </Link>
                          {canCancel && (
                            <button
                              type="button"
                              className="btn btn-danger-outline btn-sm"
                              disabled={cancellingId === booking._id}
                              onClick={() => handleCancel(booking._id)}
                            >
                              {cancellingId === booking._id ? '...' : 'Cancel'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
