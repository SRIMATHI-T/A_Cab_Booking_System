import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import VehicleCard from '../components/VehicleCard';
import Loader from '../components/Loader';
import './VehicleList.css';

const TYPES = ['All', 'Mini', 'Sedan', 'SUV', 'Luxury'];

const VehicleList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type') || 'All';

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedType, setSelectedType] = useState(TYPES.includes(initialType) ? initialType : 'All');
  const [availabilityOnly, setAvailabilityOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (selectedType !== 'All') params.set('vehicleType', selectedType);
      if (availabilityOnly) params.set('availabilityStatus', 'Available');
      if (search.trim()) params.set('search', search.trim());
      if (sortBy !== 'default') params.set('sort', sortBy);

      const queryString = params.toString();
      const { data } = await api.get(`/vehicles${queryString ? `?${queryString}` : ''}`);
      setVehicles(data?.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load vehicles.'));
    } finally {
      setLoading(false);
    }
  }, [selectedType, availabilityOnly, search, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchVehicles();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchVehicles]);

  const handleTypeSelect = (type) => {
    setSelectedType(type);
    if (type === 'All') {
      searchParams.delete('type');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ type });
    }
  };

  const resetFilters = () => {
    setSelectedType('All');
    setAvailabilityOnly(false);
    setSearch('');
    setSortBy('default');
    setSearchParams({});
  };

  return (
    <div className="container page-wrapper fade-in">
      <div className="page-header">
        <div>
          <h1>Available Vehicles</h1>
          <p>Choose from our verified Mini, Sedan, SUV, and Luxury fleet with transparent per-km rates.</p>
        </div>
        <div className="fleet-count-pill">
          {loading ? 'Updating...' : `${vehicles.length} vehicle${vehicles.length === 1 ? '' : 's'} found`}
        </div>
      </div>

      <div className="card filter-panel">
        <div className="type-tabs" role="tablist" aria-label="Filter by vehicle type">
          {TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`type-tab ${selectedType === type ? 'is-active' : ''}`}
              onClick={() => handleTypeSelect(type)}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="filter-controls">
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search by vehicle name, type, or reg. no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="form-control sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort vehicles"
          >
            <option value="default">Sort: Latest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="seats_desc">Seating: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>

          <label className="checkbox-filter">
            <input
              type="checkbox"
              checked={availabilityOnly}
              onChange={(e) => setAvailabilityOnly(e.target.checked)}
            />
            <span>Available only</span>
          </label>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader text="Fetching vehicles..." />
      ) : vehicles.length === 0 ? (
        <div className="empty-state">
          <h3>No matching vehicles found</h3>
          <p>Try clearing your search or selecting a different vehicle category.</p>
          <button type="button" className="btn btn-primary" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="vehicles-grid">
          {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle._id} vehicle={vehicle} />
          ))}
        </div>
      )}
    </div>
  );
};

export default VehicleList;
