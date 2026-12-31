import React, { useState, useEffect } from 'react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import { formatDate } from '../utils/formatters';
import './UserProfile.css';

const UserProfile = () => {
  const { updateUserState } = useAuth();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/users/profile');
        setProfile(data.user);
        setStats(data.stats);
        setFormData((prev) => ({
          ...prev,
          name: data.user.name || '',
          email: data.user.email || '',
          phone: data.user.phone || '',
        }));
      } catch (err) {
        setError(getApiErrorMessage(err, 'Unable to load profile.'));
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setError('Name must be at least 2 characters long.');
      return;
    }

    if (formData.newPassword || formData.currentPassword || formData.confirmNewPassword) {
      if (!formData.currentPassword || !formData.newPassword || !formData.confirmNewPassword) {
        setError('Please complete all three password fields to change your password.');
        return;
      }
      if (formData.newPassword.length < 6) {
        setError('New password must be at least 6 characters long.');
        return;
      }
      if (formData.newPassword !== formData.confirmNewPassword) {
        setError('New password and confirm password do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      };
      if (formData.newPassword) {
        payload.currentPassword = formData.currentPassword;
        payload.newPassword = formData.newPassword;
        payload.confirmNewPassword = formData.confirmNewPassword;
      }

      const { data } = await api.put('/users/profile', payload);
      setProfile(data.user);
      updateUserState(data.user);
      setSuccess(data.message || 'Profile updated successfully.');
      setFormData((prev) => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      }));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-wrapper">
        <Loader text="Loading profile..." fullPage />
      </div>
    );
  }

  return (
    <div className="container page-wrapper fade-in">
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p>Update your personal information and account password.</p>
        </div>
      </div>

      <div className="profile-layout">
        <aside className="card profile-summary-card">
          <div className="profile-avatar-large">
            {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <h2>{profile?.name}</h2>
          <p className="profile-email">{profile?.email}</p>
          <span className={`pill-tag ${profile?.role}`}>{profile?.role}</span>

          <div className="profile-meta-list">
            <div className="profile-meta-row">
              <span>Phone</span>
              <strong>{profile?.phone}</strong>
            </div>
            <div className="profile-meta-row">
              <span>Member Since</span>
              <strong>{formatDate(profile?.createdAt)}</strong>
            </div>
            <div className="profile-meta-row">
              <span>Total Bookings</span>
              <strong>{stats?.totalBookings ?? 0}</strong>
            </div>
            <div className="profile-meta-row">
              <span>Completed Rides</span>
              <strong>{stats?.completedBookings ?? 0}</strong>
            </div>
          </div>
        </aside>

        <div className="card profile-form-card">
          <h3>Personal Details</h3>

          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group full-width">
                <label className="form-label" htmlFor="profile-name">
                  Full Name <span>*</span>
                </label>
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-email">
                  Email Address <span>*</span>
                </label>
                <input
                  id="profile-email"
                  name="email"
                  type="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-phone">
                  Phone Number <span>*</span>
                </label>
                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  className="form-control"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="profile-password-section">
              <h3>Change Password (Optional)</h3>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label className="form-label" htmlFor="currentPassword">
                    Current Password
                  </label>
                  <input
                    id="currentPassword"
                    name="currentPassword"
                    type="password"
                    className="form-control"
                    placeholder="Enter current password"
                    value={formData.currentPassword}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="newPassword">
                    New Password
                  </label>
                  <input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    className="form-control"
                    placeholder="Min. 6 characters"
                    value={formData.newPassword}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="confirmNewPassword">
                    Confirm New Password
                  </label>
                  <input
                    id="confirmNewPassword"
                    name="confirmNewPassword"
                    type="password"
                    className="form-control"
                    placeholder="Re-enter new password"
                    value={formData.confirmNewPassword}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="profile-form-footer">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Updating...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
