import React from 'react';
import './Navigation.css';

const Navigation = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'screen', label: 'Screen Name' },
    { id: 'list', label: 'Sanctions List' },
    { id: 'history', label: 'Screening History' },
    { id: 'batch', label: 'Batch Screen' }, // Added for medium developer requirement
    { id: 'dashboard', label: 'Statistics Dashboard' } // Added for medium developer requirement
  ];

  return (
    <nav className="navigation">
      <div className="nav-container">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`nav-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Navigation;