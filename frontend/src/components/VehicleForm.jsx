import React, { useState, useEffect } from 'react';
import { DEFAULT_VEHICLE_IMAGES } from '../utils/formatters';
import './VehicleForm.css';

const VEHICLE_TYPES = ['Mini', 'Sedan', 'SUV', 'Luxury'];
const STATUS_OPTIONS = ['Available', 'Unavailable', 'Maintenance'];

const VehicleForm = ({ initialData, onSubmit, submitting, submitLabel = 'Save Vehicle', onCancel }) => {
  const [formData, setFormData] = useState({
    vehicleName: '',
    vehicleType: 'Sedan',
    registrationNumber: '',
    seatingCapacity: 4,
    pricePerKm: 15,
    image: DEFAULT_VEHICLE_IMAGES.Sedan,
    description: '',
    availabilityStatus: 'Available',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        vehicleName: initialData.vehicleName || '',
        vehicleType: initialData.vehicleType || 'Sedan',
        registrationNumber: initialData.registrationNumber || '',
        seatingCapacity: initialData.seatingCapacity ?? 4,
        pricePerKm: initialData.pricePerKm ?? 15,
        image: initialData.image || DEFAULT_VEHICLE_IMAGES[initialData.vehicleType] || '/images/sedan.jpg',
        description: initialData.description || '',
        availabilityStatus: initialData.availabilityStatus || 'Available',
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      // If user switches type and is still using one of our default images, auto-update preview image
      if (name === 'vehicleType' && Object.values(DEFAULT_VEHICLE_IMAGES).includes(prev.image)) {
        updated.image = DEFAULT_VEHICLE_IMAGES[value];
      }
      return updated;
    });

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.vehicleName.trim() || formData.vehicleName.trim().length < 2) {
      nextErrors.vehicleName = 'Enter a valid vehicle name (at least 2 characters)';
    }
    if (!formData.registrationNumber.trim() || !/^[A-Za-z0-9-]{4,20}$/.test(formData.registrationNumber.trim())) {
      nextErrors.registrationNumber = 'Use 4–20 alphanumeric characters or hyphens';
    }
    if (Number(formData.seatingCapacity) < 1 || Number(formData.seatingCapacity) > 12) {
      nextErrors.seatingCapacity = 'Seating capacity must be between 1 and 12';
    }
    if (Number(formData.pricePerKm) <= 0) {
      nextErrors.pricePerKm = 'Price per km must be greater than 0';
    }
    if (!formData.image.trim()) {
      nextErrors.image = 'Provide an image URL or path';
    }
    if (!formData.description.trim() || formData.description.trim().length < 10) {
      nextErrors.description = 'Description should be at least 10 characters';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...formData,
      vehicleName: formData.vehicleName.trim(),
      registrationNumber: formData.registrationNumber.trim().toUpperCase(),
      seatingCapacity: Number(formData.seatingCapacity),
      pricePerKm: Number(formData.pricePerKm),
      image: formData.image.trim(),
      description: formData.description.trim(),
    });
  };

  return (
    <form className="vehicle-form-layout" onSubmit={handleSubmit} noValidate>
      <div className="card vehicle-form-card">
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="vehicleName">
              Vehicle Name <span>*</span>
            </label>
            <input
              id="vehicleName"
              name="vehicleName"
              type="text"
              className={`form-control ${errors.vehicleName ? 'is-invalid' : ''}`}
              placeholder="e.g., Honda City Executive"
              value={formData.vehicleName}
              onChange={handleChange}
            />
            {errors.vehicleName && <span className="form-error">{errors.vehicleName}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="vehicleType">
              Vehicle Type <span>*</span>
            </label>
            <select
              id="vehicleType"
              name="vehicleType"
              className="form-control"
              value={formData.vehicleType}
              onChange={handleChange}
            >
              {VEHICLE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="registrationNumber">
              Registration Number <span>*</span>
            </label>
            <input
              id="registrationNumber"
              name="registrationNumber"
              type="text"
              className={`form-control ${errors.registrationNumber ? 'is-invalid' : ''}`}
              placeholder="e.g., KA01AB1234"
              value={formData.registrationNumber}
              onChange={handleChange}
            />
            {errors.registrationNumber && (
              <span className="form-error">{errors.registrationNumber}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="availabilityStatus">
              Availability Status <span>*</span>
            </label>
            <select
              id="availabilityStatus"
              name="availabilityStatus"
              className="form-control"
              value={formData.availabilityStatus}
              onChange={handleChange}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="seatingCapacity">
              Seating Capacity <span>*</span>
            </label>
            <input
              id="seatingCapacity"
              name="seatingCapacity"
              type="number"
              min="1"
              max="12"
              className={`form-control ${errors.seatingCapacity ? 'is-invalid' : ''}`}
              value={formData.seatingCapacity}
              onChange={handleChange}
            />
            {errors.seatingCapacity && (
              <span className="form-error">{errors.seatingCapacity}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pricePerKm">
              Price Per Km (₹) <span>*</span>
            </label>
            <input
              id="pricePerKm"
              name="pricePerKm"
              type="number"
              min="1"
              step="0.5"
              className={`form-control ${errors.pricePerKm ? 'is-invalid' : ''}`}
              value={formData.pricePerKm}
              onChange={handleChange}
            />
            {errors.pricePerKm && <span className="form-error">{errors.pricePerKm}</span>}
          </div>

          <div className="form-group full-width">
            <label className="form-label" htmlFor="image">
              Image URL or Local Asset Path <span>*</span>
            </label>
            <input
              id="image"
              name="image"
              type="text"
              className={`form-control ${errors.image ? 'is-invalid' : ''}`}
              placeholder="/images/sedan.jpg"
              value={formData.image}
              onChange={handleChange}
            />
            <span className="form-hint">
              Built-in presets: /images/mini.jpg, /images/sedan.jpg, /images/suv.jpg, /images/luxury.jpg
            </span>
            {errors.image && <span className="form-error">{errors.image}</span>}
          </div>

          <div className="form-group full-width">
            <label className="form-label" htmlFor="description">
              Description <span>*</span>
            </label>
            <textarea
              id="description"
              name="description"
              className={`form-control ${errors.description ? 'is-invalid' : ''}`}
              placeholder="Highlight comfort, luggage space, AC, and ideal trip types..."
              value={formData.description}
              onChange={handleChange}
              rows={4}
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>
        </div>

        <div className="vehicle-form-actions">
          <button type="button" className="btn btn-outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : submitLabel}
          </button>
        </div>
      </div>

      <aside className="card vehicle-preview-card">
        <h3>Live Preview</h3>
        <div className="preview-image-box">
          <img
            src={formData.image || DEFAULT_VEHICLE_IMAGES[formData.vehicleType]}
            alt="Vehicle preview"
            onError={(e) => {
              e.currentTarget.src = DEFAULT_VEHICLE_IMAGES[formData.vehicleType];
            }}
          />
        </div>
        <div className="preview-info">
          <span className="pill-tag">{formData.vehicleType}</span>
          <h4>{formData.vehicleName || 'Vehicle Name'}</h4>
          <p className="preview-reg">
            {formData.registrationNumber ? formData.registrationNumber.toUpperCase() : 'REG-NUMBER'}
          </p>
          <div className="preview-stats">
            <span>{formData.seatingCapacity || 0} Seats</span>
            <strong>₹{formData.pricePerKm || 0}/km</strong>
          </div>
        </div>
      </aside>
    </form>
  );
};

export default VehicleForm;
