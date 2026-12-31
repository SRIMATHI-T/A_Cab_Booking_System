import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { formatCurrency, getVehicleImage } from '../utils/formatters';
import './VehicleCard.css';

const VehicleCard = ({ vehicle }) => {
  const isAvailable = vehicle.availabilityStatus === 'Available';

  return (
    <article className="vehicle-card">
      <div className="vehicle-card-media">
        <img
          src={getVehicleImage(vehicle.image, vehicle.vehicleType)}
          alt={vehicle.vehicleName}
          loading="lazy"
        />
        <span className="vehicle-type-tag">{vehicle.vehicleType}</span>
        <div className="vehicle-status-pos">
          <StatusBadge status={vehicle.availabilityStatus} />
        </div>
      </div>

      <div className="vehicle-card-body">
        <div className="vehicle-card-top">
          <h3>{vehicle.vehicleName}</h3>
          <span className="vehicle-reg">{vehicle.registrationNumber}</span>
        </div>

        <p className="vehicle-card-desc">{vehicle.description}</p>

        <div className="vehicle-meta">
          <div className="meta-item">
            <span className="meta-label">Capacity</span>
            <span className="meta-value">{vehicle.seatingCapacity} Seats</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Fare Rate</span>
            <span className="meta-value price">
              {formatCurrency(vehicle.pricePerKm)}
              <small>/km</small>
            </span>
          </div>
        </div>

        <div className="vehicle-card-actions">
          <Link to={`/vehicles/${vehicle._id}`} className="btn btn-outline btn-sm">
            View Details
          </Link>
          {isAvailable ? (
            <Link to={`/book?vehicleId=${vehicle._id}`} className="btn btn-primary btn-sm">
              Book Now
            </Link>
          ) : (
            <button type="button" className="btn btn-dark btn-sm" disabled>
              Unavailable
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default VehicleCard;
