import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import { formatCurrency, getVehicleImage, previewFare } from '../utils/formatters';
import './VehicleDetails.css';

const VehicleDetails = () => {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sampleDistance, setSampleDistance] = useState(20);

  useEffect(() => {
    const fetchVehicle = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/vehicles/${id}`);
        setVehicle(data?.data || null);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Vehicle details could not be loaded.'));
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
  }, [id]);

  if (loading) {
    return (
      <div className="container page-wrapper">
        <Loader text="Loading vehicle details..." fullPage />
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="container page-wrapper">
        <div className="alert alert-error">{error || 'Vehicle not found.'}</div>
        <Link to="/vehicles" className="btn btn-dark">
          Back to Vehicles
        </Link>
      </div>
    );
  }

  const isAvailable = vehicle.availabilityStatus === 'Available';
  const estimated = previewFare(sampleDistance, vehicle.pricePerKm);

  return (
    <div className="container page-wrapper fade-in">
      <Link to="/vehicles" className="back-link">
        &larr; Back to Available Vehicles
      </Link>

      <div className="vehicle-detail-grid">
        <div className="vehicle-detail-media card">
          <img
            src={getVehicleImage(vehicle.image, vehicle.vehicleType)}
            alt={vehicle.vehicleName}
          />
        </div>

        <div className="vehicle-detail-info card">
          <div className="detail-badges">
            <span className="pill-tag">{vehicle.vehicleType}</span>
            <StatusBadge status={vehicle.availabilityStatus} />
          </div>

          <h1>{vehicle.vehicleName}</h1>
          <p className="detail-reg">Registration No: {vehicle.registrationNumber}</p>

          <p className="detail-desc">{vehicle.description}</p>

          <div className="detail-specs">
            <div className="spec-box">
              <span className="spec-label">Vehicle Type</span>
              <strong>{vehicle.vehicleType}</strong>
            </div>
            <div className="spec-box">
              <span className="spec-label">Seating Capacity</span>
              <strong>{vehicle.seatingCapacity} Passengers</strong>
            </div>
            <div className="spec-box">
              <span className="spec-label">Rate Per Km</span>
              <strong className="accent-price">{formatCurrency(vehicle.pricePerKm)}/km</strong>
            </div>
            <div className="spec-box">
              <span className="spec-label">Availability</span>
              <strong>{vehicle.availabilityStatus}</strong>
            </div>
          </div>

          <div className="fare-estimator-box">
            <div className="estimator-header">
              <span>Quick Fare Estimator</span>
              <small>Distance &times; Rate</small>
            </div>
            <div className="estimator-controls">
              <label htmlFor="sampleDistance">Distance (km)</label>
              <input
                id="sampleDistance"
                type="number"
                min="1"
                max="5000"
                className="form-control"
                value={sampleDistance}
                onChange={(e) => setSampleDistance(e.target.value)}
              />
            </div>
            <div className="estimator-output">
              <span>
                {Number(sampleDistance) > 0 ? sampleDistance : 0} km &times;{' '}
                {formatCurrency(vehicle.pricePerKm)}
              </span>
              <strong>{formatCurrency(estimated)}</strong>
            </div>
          </div>

          <div className="detail-actions">
            {isAvailable ? (
              <Link to={`/book?vehicleId=${vehicle._id}`} className="btn btn-primary btn-lg btn-block">
                Book This Cab Now
              </Link>
            ) : (
              <button type="button" className="btn btn-dark btn-lg btn-block" disabled>
                Currently {vehicle.availabilityStatus}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleDetails;
