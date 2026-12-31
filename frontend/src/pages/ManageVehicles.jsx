import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import { formatCurrency, getVehicleImage } from '../utils/formatters';
import './ManageVehicles.css';

const ManageVehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchVehicles = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/vehicles');
      setVehicles(data?.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load vehicles.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleAvailabilityChange = async (vehicleId, newStatus) => {
    setBusyId(vehicleId);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.put(`/vehicles/${vehicleId}`, {
        availabilityStatus: newStatus,
      });
      setVehicles((prev) =>
        prev.map((v) => (v._id === vehicleId ? data.data : v))
      );
      setSuccess(`Updated availability to ${newStatus}.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update availability.'));
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (vehicle) => {
    const confirmed = window.confirm(
      `Delete "${vehicle.vehicleName}" (${vehicle.registrationNumber})? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBusyId(vehicle._id);
    setError('');
    setSuccess('');
    try {
      await api.delete(`/vehicles/${vehicle._id}`);
      setVehicles((prev) => prev.filter((v) => v._id !== vehicle._id));
      setSuccess(`Deleted ${vehicle.vehicleName} successfully.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to delete vehicle.'));
    } finally {
      setBusyId('');
    }
  };

  const filteredVehicles = vehicles.filter((v) => {
    const matchesType = typeFilter === 'All' || v.vehicleType === typeFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      v.vehicleName.toLowerCase().includes(q) ||
      v.registrationNumber.toLowerCase().includes(q) ||
      v.vehicleType.toLowerCase().includes(q);
    return matchesType && matchesQuery;
  });

  return (
    <div className="container page-wrapper fade-in">
      <div className="page-header">
        <div>
          <h1>Manage Vehicles</h1>
          <p>Add new cabs, update details, change availability, or remove retired vehicles.</p>
        </div>
        <div className="page-header-actions">
          <Link to="/admin/dashboard" className="btn btn-outline">
            Dashboard
          </Link>
          <Link to="/admin/vehicles/add" className="btn btn-primary">
            + Add Vehicle
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card manage-toolbar">
        <input
          type="text"
          className="form-control"
          placeholder="Search by vehicle name or registration number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-control manage-select"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="All">All Types</option>
          <option value="Mini">Mini</option>
          <option value="Sedan">Sedan</option>
          <option value="SUV">SUV</option>
          <option value="Luxury">Luxury</option>
        </select>
      </div>

      {loading ? (
        <Loader text="Loading fleet..." />
      ) : filteredVehicles.length === 0 ? (
        <div className="empty-state">
          <h3>No vehicles match your filters</h3>
          <p>Add a new vehicle or adjust your search criteria.</p>
          <Link to="/admin/vehicles/add" className="btn btn-primary">
            + Add Vehicle
          </Link>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Type</th>
                  <th>Reg. No.</th>
                  <th>Seats</th>
                  <th>Rate / Km</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredVehicles.map((vehicle) => (
                  <tr key={vehicle._id}>
                    <td>
                      <div className="vehicle-table-cell">
                        <img
                          src={getVehicleImage(vehicle.image, vehicle.vehicleType)}
                          alt={vehicle.vehicleName}
                          className="vehicle-thumb"
                        />
                        <span className="cell-strong">{vehicle.vehicleName}</span>
                      </div>
                    </td>
                    <td>
                      <span className="pill-tag">{vehicle.vehicleType}</span>
                    </td>
                    <td className="mono-reg">{vehicle.registrationNumber}</td>
                    <td>{vehicle.seatingCapacity}</td>
                    <td className="cell-strong">{formatCurrency(vehicle.pricePerKm)}</td>
                    <td>
                      <div className="status-control-cell">
                        <StatusBadge status={vehicle.availabilityStatus} />
                        <select
                          className="inline-select"
                          aria-label={`Change availability for ${vehicle.vehicleName}`}
                          value={vehicle.availabilityStatus}
                          disabled={busyId === vehicle._id}
                          onChange={(e) =>
                            handleAvailabilityChange(vehicle._id, e.target.value)
                          }
                        >
                          <option value="Available">Available</option>
                          <option value="Unavailable">Unavailable</option>
                          <option value="Maintenance">Maintenance</option>
                        </select>
                      </div>
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link
                          to={`/admin/vehicles/edit/${vehicle._id}`}
                          className="btn btn-outline btn-sm"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          disabled={busyId === vehicle._id}
                          onClick={() => handleDelete(vehicle)}
                        >
                          Delete
                        </button>
                      </div>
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

export default ManageVehicles;
