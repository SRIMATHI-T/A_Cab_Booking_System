import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import VehicleForm from '../components/VehicleForm';

const AddVehicle = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      await api.post('/vehicles', payload);
      navigate('/admin/vehicles', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to add vehicle.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-wrapper fade-in">
      <Link to="/admin/vehicles" className="back-link">
        &larr; Back to Manage Vehicles
      </Link>

      <div className="page-header">
        <div>
          <h1>Add New Vehicle</h1>
          <p>Register a cab into the SwiftCab fleet with pricing, capacity, and availability.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <VehicleForm
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel="Add Vehicle"
        onCancel={() => navigate('/admin/vehicles')}
      />
    </div>
  );
};

export default AddVehicle;
