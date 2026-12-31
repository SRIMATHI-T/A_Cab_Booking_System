import React from 'react';
import './StatusBadge.css';

const StatusBadge = ({ status }) => {
  const key = (status || '').toLowerCase().replace(/\s+/g, '-');
  return (
    <span className={`status-badge status-${key}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
};

export default StatusBadge;
