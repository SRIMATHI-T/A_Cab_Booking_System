import React, { useState, useEffect } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import {
  formatCurrency,
  formatDate,
  formatTime,
  getVehicleImage,
} from '../utils/formatters';
import './BookingDetails.css';

const BookingDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const { isAdmin } = useAuth();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(
    location.state?.justBooked ? 'Your cab booking has been created successfully!' : ''
  );

  useEffect(() => {
    const fetchBooking = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/bookings/${id}`);
        setBooking(data?.data || null);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Unable to load booking details.'));
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [id]);

  const handleCancel = async () => {
    const ok = window.confirm('Are you sure you want to cancel this booking?');
    if (!ok) return;

    setCancelling(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.put(`/bookings/${id}/cancel`);
      setBooking(data.data);
      setSuccess('Booking cancelled successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to cancel booking.'));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-wrapper">
        <Loader text="Loading booking details..." fullPage />
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="container page-wrapper">
        <div className="alert alert-error">{error}</div>
        <Link to={isAdmin ? '/admin/bookings' : '/my-bookings'} className="btn btn-dark">
          Back to Bookings
        </Link>
      </div>
    );
  }

  const canCancel =
    booking.bookingStatus === 'Pending' || booking.bookingStatus === 'Confirmed';
  const vehicle = booking.vehicleId;

  return (
    <div className="container page-wrapper fade-in">
      <Link to={isAdmin ? '/admin/bookings' : '/my-bookings'} className="back-link">
        &larr; Back to {isAdmin ? 'Manage Bookings' : 'My Bookings'}
      </Link>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="booking-detail-header card">
        <div>
          <span className="booking-id-label">Booking ID: {booking._id}</span>
          <h1>Trip Summary</h1>
          <p>Booked on {formatDate(booking.createdAt)}</p>
        </div>
        <div className="booking-detail-header-right">
          <StatusBadge status={booking.bookingStatus} />
          {canCancel && (
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling ? 'Cancelling...' : 'Cancel Booking'}
            </button>
          )}
        </div>
      </div>

      <div className="booking-detail-grid">
        <div className="card detail-section-card">
          <h2>Journey Information</h2>
          <div className="route-timeline">
            <div className="timeline-point">
              <span className="timeline-dot start" />
              <div>
                <small>Pickup Location</small>
                <strong>{booking.pickupLocation}</strong>
              </div>
            </div>
            <div className="timeline-point">
              <span className="timeline-dot end" />
              <div>
                <small>Drop Location</small>
                <strong>{booking.dropLocation}</strong>
              </div>
            </div>
          </div>

          <div className="info-grid-2">
            <div className="info-tile">
              <small>Journey Date</small>
              <strong>{formatDate(booking.journeyDate)}</strong>
            </div>
            <div className="info-tile">
              <small>Pickup Time</small>
              <strong>{formatTime(booking.journeyTime)}</strong>
            </div>
            <div className="info-tile">
              <small>Distance</small>
              <strong>{booking.distance} km</strong>
            </div>
            <div className="info-tile highlight">
              <small>Estimated Fare</small>
              <strong>{formatCurrency(booking.estimatedFare)}</strong>
            </div>
          </div>

          {booking.userId && (
            <div className="passenger-box">
              <h3>Passenger Details</h3>
              <p>
                <strong>{booking.userId.name}</strong> &bull; {booking.userId.email} &bull;{' '}
                {booking.userId.phone}
              </p>
            </div>
          )}
        </div>

        <aside className="card detail-vehicle-card">
          <h2>Assigned Vehicle</h2>
          {vehicle ? (
            <>
              <div className="detail-vehicle-img">
                <img
                  src={getVehicleImage(vehicle.image, vehicle.vehicleType)}
                  alt={vehicle.vehicleName}
                />
              </div>
              <div className="detail-vehicle-meta">
                <span className="pill-tag">{vehicle.vehicleType}</span>
                <h3>{vehicle.vehicleName}</h3>
                <p className="vehicle-reg-line">{vehicle.registrationNumber}</p>
                <div className="fare-breakdown-box">
                  <div className="breakdown-row">
                    <span>Rate Per Km</span>
                    <strong>{formatCurrency(vehicle.pricePerKm)}/km</strong>
                  </div>
                  <div className="breakdown-row">
                    <span>Distance</span>
                    <strong>{booking.distance} km</strong>
                  </div>
                  <div className="breakdown-row total">
                    <span>Total Fare</span>
                    <strong>{formatCurrency(booking.estimatedFare)}</strong>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <p className="cell-muted">This vehicle record is no longer in the active fleet.</p>
          )}
        </aside>
      </div>
    </div>
  );
};

export default BookingDetails;
