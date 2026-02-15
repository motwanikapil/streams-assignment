import React from 'react';
import { useSanctions } from '../context/SanctionsContext';
import './StatisticsDashboard.css';

const StatisticsDashboard = () => {
  const { sanctions, screeningHistory } = useSanctions();

  // Calculate statistics
  const totalSanctionedIndividuals = sanctions ? sanctions.length : 0;
  const totalScreenings = screeningHistory.length;
  const totalMatches = screeningHistory.filter(record => record.isMatch).length;
  const matchRate = totalScreenings > 0 ? ((totalMatches / totalScreenings) * 100).toFixed(2) : 0;

  return (
    <div className="statistics-dashboard">
      <h2>Statistics Dashboard</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Sanctioned Individuals</h3>
          <p className="stat-number">{totalSanctionedIndividuals}</p>
        </div>
        <div className="stat-card">
          <h3>Total Screenings Performed</h3>
          <p className="stat-number">{totalScreenings}</p>
        </div>
        <div className="stat-card">
          <h3>Total Matches Found</h3>
          <p className="stat-number">{totalMatches}</p>
        </div>
        <div className="stat-card">
          <h3>Match Rate</h3>
          <p className="stat-number">{matchRate}%</p>
        </div>
      </div>
    </div>
  );
};

export default StatisticsDashboard;