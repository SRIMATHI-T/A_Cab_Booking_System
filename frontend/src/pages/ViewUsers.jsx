import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import Loader from '../components/Loader';
import { formatDate } from '../utils/formatters';
import './ViewUsers.css';

const ViewUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/admin/users');
        setUsers(data?.data || []);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Unable to load users.'));
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  return (
    <div className="container page-wrapper fade-in">
      <div className="page-header">
        <div>
          <h1>Registered Users</h1>
          <p>Browse all customer and admin accounts along with their booking counts.</p>
        </div>
        <Link to="/admin/dashboard" className="btn btn-outline">
          Dashboard
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card users-toolbar">
        <input
          type="text"
          className="form-control"
          placeholder="Search by name, email, or phone number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-control users-role-select"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="All">All Roles</option>
          <option value="user">Users</option>
          <option value="admin">Admins</option>
        </select>
        <span className="users-count-badge">
          {filteredUsers.length} account{filteredUsers.length === 1 ? '' : 's'}
        </span>
      </div>

      {loading ? (
        <Loader text="Loading users..." />
      ) : filteredUsers.length === 0 ? (
        <div className="empty-state">
          <h3>No matching users found</h3>
          <p>Try clearing your search or changing the role filter.</p>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Total Bookings</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="user-row-cell">
                        <span className="user-row-avatar">
                          {u.name?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                        <span className="cell-strong">{u.name}</span>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td>
                      <span className={`pill-tag ${u.role}`}>{u.role}</span>
                    </td>
                    <td className="cell-strong">{u.bookingCount ?? 0}</td>
                    <td>{formatDate(u.createdAt)}</td>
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

export default ViewUsers;
