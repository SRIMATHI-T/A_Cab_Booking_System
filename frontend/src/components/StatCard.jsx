import React from 'react';
import './StatCard.css';

const StatCard = ({ label, value, subtext, tone = 'slate', symbol }) => {
  return (
    <div className={`stat-card tone-${tone}`}>
      <div className="stat-card-content">
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
        {subtext && <span className="stat-subtext">{subtext}</span>}
      </div>
      {symbol && <div className="stat-symbol">{symbol}</div>}
    </div>
  );
};

export default StatCard;
