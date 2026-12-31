import React from 'react';
import './Loader.css';

const Loader = ({ text = 'Loading...', fullPage = false }) => {
  return (
    <div className={`loader-wrapper ${fullPage ? 'full-page' : ''}`} role="status">
      <div className="loader-spinner" />
      {text && <p className="loader-text">{text}</p>}
    </div>
  );
};

export default Loader;
