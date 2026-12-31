import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import Loader from '../components/Loader';
import {
  formatCurrency,
  getTodayDateInput,
  getVehicleImage,
  previewFare,
} from '../utils/formatters';
import './Booking.css';

const BookCab = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedId = searchParams.get('vehicleId') || '';

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formErrors, setFormErrors] = useState({});

  const [formData, setFormData] = useState({
    vehicleId: preselectedId,
    pickupLocation: '',
    dropLocation: '',
    journeyDate: getTodayDateInput(),
    journeyTime: '10:00',
    distance: 20,
  });

  useEffect(() => {
    const fetchAvailableVehicles = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/vehicles?availabilityStatus=Available');
        const list = data?.data || [];
        setVehicles(list);

        setFormData((prev) => {
          const validPreselected = list.find((v) => v._id === preselectedId);
          if (validPreselected) {
            return { ...prev, vehicleId: validPreselected._id };
          }
          if (!prev.vehicleId && list.length > 0) {
            return { ...prev, vehicleId: list[0]._id };
          }
          return prev;
        });
      } catch (err) {
        setError(getApiErrorMessage(err, 'Unable to load available vehicles.'));
      } finally {
        setLoading(false);
      }
    };

    fetchAvailableVehicles();
  }, [preselectedId]);

  const selectedVehicle = vehicles.find((v) => v._id === formData.vehicleId) || null;
  const estimatedFare = selectedVehicle
    ? previewFare(formData.distance, selectedVehicle.pricePerKm)
    : 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: '' }));
    if (error) setError('');
  };

  const validate = () => {
    const next = {};
    if (!formData.vehicleId) {
      next.vehicleId = 'Please select an available vehicle';
    }
    if (!formData.pickupLocation.trim() || formData.pickupLocation.trim().length < 2) {
      next.pickupLocation = 'Enter a valid pickup location';
    }
    if (!formData.dropLocation.trim() || formData.dropLocation.trim().length < 2) {
      next.dropLocation = 'Enter a valid drop location';
    } else if (
      formData.pickupLocation.trim().toLowerCase() === formData.dropLocation.trim().toLowerCase()
    ) {
      next.dropLocation = 'Drop location must be different from pickup location';
    }
    if (!formData.journeyDate) {
      next.journeyDate = 'Select a journey date';
    }
    if (!formData.journeyTime) {
      next.journeyTime = 'Select a pickup time';
    }
    const dist = Number(formData.distance);
    if (!Number.isFinite(dist) || dist < 1 || dist > 5000) {
      next.distance = 'Distance must be between 1 and 5000 km';
    }
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/bookings', {
        vehicleId: formData.vehicleId,
        pickupLocation: formData.pickupLocation.trim(),
        dropLocation: formData.dropLocation.trim(),
        journeyDate: formData.journeyDate,
        journeyTime: formData.journeyTime,
        distance: Number(formData.distance),
      });
      const createdId = data?.data?._id;
      navigate(createdId ? `/bookings/${createdId}` : '/my-bookings', {
        replace: true,
        state: { justBooked: true },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not complete booking. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-wrapper">
        <Loader text="Loading available cabs..." fullPage />
      </div>
    );
  }

  return (
    <div className="container page-wrapper fade-in">
      <div className="page-header">
        <div>
          <h1>Book a Cab</h1>
          <p>Enter your journey details below to view an instant fare estimate and confirm your ride.</p>
        </div>
        <Link to="/vehicles" className="btn btn-outline">
          Browse Full Fleet
        </Link>
      </div>

      {vehicles.length === 0 ? (
        <div className="empty-state">
          <h3>No cabs currently available</h3>
          <p>All vehicles are temporarily unavailable. Please check back soon.</p>
          <Link to="/vehicles" className="btn btn-dark">
            View Fleet Status
          </Link>
        </div>
      ) : (
        <form className="booking-layout" onSubmit={handleSubmit} noValidate>
          <div className="card booking-form-card">
            <h2>Trip Details</h2>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="form-grid">
              <div className="form-group full-width">
                <label className="form-label" htmlFor="vehicleId">
                  Select Vehicle <span>*</span>
                </label>
                <select
                  id="vehicleId"
                  name="vehicleId"
                  className={`form-control ${formErrors.vehicleId ? 'is-invalid' : ''}`}
                  value={formData.vehicleId}
                  onChange={handleChange}
                >
                  {vehicles.map((v) => (
                    <option key={v._id} value={v._id}>
                      {v.vehicleName} — {v.vehicleType} ({v.seatingCapacity} Seats) • ₹{v.pricePerKm}/km
                    </option>
                  ))}
                </select>
                {formErrors.vehicleId && (
                  <span className="form-error">{formErrors.vehicleId}</span>
                )}
              </div>

              <div className="form-group full-width">
                <label className="form-label" htmlFor="pickupLocation">
                  Pickup Location <span>*</span>
                </label>
                <input
                  id="pickupLocation"
                  name="pickupLocation"
                  type="text"
                  className={`form-control ${formErrors.pickupLocation ? 'is-invalid' : ''}`}
                  placeholder="e.g., Indiranagar Metro Station"
                  value={formData.pickupLocation}
                  onChange={handleChange}
                />
                {formErrors.pickupLocation && (
                  <span className="form-error">{formErrors.pickupLocation}</span>
                )}
              </div>

              <div className="form-group full-width">
                <label className="form-label" htmlFor="dropLocation">
                  Drop Location <span>*</span>
                </label>
                <input
                  id="dropLocation"
                  name="dropLocation"
                  type="text"
                  className={`form-control ${formErrors.dropLocation ? 'is-invalid' : ''}`}
                  placeholder="e.g., Kempegowda International Airport"
                  value={formData.dropLocation}
                  onChange={handleChange}
                />
                {formErrors.dropLocation && (
                  <span className="form-error">{formErrors.dropLocation}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="journeyDate">
                  Journey Date <span>*</span>
                </label>
                <input
                  id="journeyDate"
                  name="journeyDate"
                  type="date"
                  min={getTodayDateInput()}
                  className={`form-control ${formErrors.journeyDate ? 'is-invalid' : ''}`}
                  value={formData.journeyDate}
                  onChange={handleChange}
                />
                {formErrors.journeyDate && (
                  <span className="form-error">{formErrors.journeyDate}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="journeyTime">
                  Journey Time <span>*</span>
                </label>
                <input
                  id="journeyTime"
                  name="journeyTime"
                  type="time"
                  className={`form-control ${formErrors.journeyTime ? 'is-invalid' : ''}`}
                  value={formData.journeyTime}
                  onChange={handleChange}
                />
                {formErrors.journeyTime && (
                  <span className="form-error">{formErrors.journeyTime}</span>
                )}
              </div>

              <div className="form-group full-width">
                <label className="form-label" htmlFor="distance">
                  Estimated Journey Distance (km) <span>*</span>
                </label>
                <input
                  id="distance"
                  name="distance"
                  type="number"
                  min="1"
                  max="5000"
                  step="0.5"
                  className={`form-control ${formErrors.distance ? 'is-invalid' : ''}`}
                  placeholder="Enter distance in km"
                  value={formData.distance}
                  onChange={handleChange}
                />
                <span className="form-hint">
                  Final fare is strictly computed on the server using Distance &times; Vehicle Rate Per Km.
                </span>
                {formErrors.distance && (
                  <span className="form-error">{formErrors.distance}</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block booking-submit-btn"
              disabled={submitting}
            >
              {submitting ? 'Confirming Booking...' : 'Confirm Booking'}
            </button>
          </div>

          {/* Summary Sidebar */}
          <aside className="booking-summary-sidebar">
            {selectedVehicle && (
              <div className="card selected-vehicle-card">
                <div className="selected-vehicle-img">
                  <img
                    src={getVehicleImage(selectedVehicle.image, selectedVehicle.vehicleType)}
                    alt={selectedVehicle.vehicleName}
                  />
                  <span className="vehicle-type-badge">{selectedVehicle.vehicleType}</span>
                </div>
                <div className="selected-vehicle-body">
                  <h3>{selectedVehicle.vehicleName}</h3>
                  <p className="selected-reg">{selectedVehicle.registrationNumber}</p>
                  <div className="selected-specs">
                    <span>{selectedVehicle.seatingCapacity} Seats</span>
                    <strong>{formatCurrency(selectedVehicle.pricePerKm)}/km</strong>
                  </div>
                </div>
              </div>
            )}

            <div className="card fare-summary-card">
              <h3>Fare Estimate</h3>
              <div className="fare-line">
                <span>Distance</span>
                <strong>{Number(formData.distance) > 0 ? formData.distance : 0} km</strong>
              </div>
              <div className="fare-line">
                <span>Rate Per Km</span>
                <strong>
                  {selectedVehicle ? formatCurrency(selectedVehicle.pricePerKm) : '₹0'}
                </strong>
              </div>
              <div className="fare-formula-note">
                {Number(formData.distance) > 0 ? formData.distance : 0} km &times;{' '}
                {selectedVehicle ? formatCurrency(selectedVehicle.pricePerKm) : '₹0'}
              </div>
              <div className="fare-total-row">
                <span>Estimated Fare</span>
                <strong>{formatCurrency(estimatedFare)}</strong>
              </div>
              <p className="fare-disclaimer">
                Booking status starts as <strong>Pending</strong> until confirmed by dispatch.
              </p>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
};

export default BookCab;
