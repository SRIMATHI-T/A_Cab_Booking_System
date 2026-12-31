import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import VehicleForm from '../components/VehicleForm';
import Loader from '../components/Loader';

const EditVehicle = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchVehicle = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/vehicles/${id}`);
        setVehicle(data?.data || null);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Unable to load vehicle details.'));
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
  }, [id]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      await api.put(`/vehicles/${id}`, payload);
      navigate('/admin/vehicles', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update vehicle.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-wrapper">
        <Loader text="Loading vehicle..." fullPage />
      </div>
    );
  }

  return (
    <div className="container page-wrapper fade-in">
      <Link to="/admin/vehicles" className="back-link">
        &larr; Back to Manage Vehicles
      </Link>

      <div className="page-header">
        <div>
          <h1>Edit Vehicle</h1>
          <p>Update details, per-km pricing, description, or availability status.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {vehicle && (
        <VehicleForm
          initialData={vehicle}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel="Update Vehicle"
          onCancel={() => navigate('/admin/vehicles')}
        />
      )}
    </div>
  );
};

export default EditVehicle;
