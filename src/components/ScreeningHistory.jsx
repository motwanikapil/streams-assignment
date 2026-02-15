import React, { useState, useMemo } from 'react';
import { useSanctions } from '../context/SanctionsContext';
import { debounce } from 'lodash';
import './ScreeningHistory.css';

const ITEMS_PER_PAGE = 50;

const ScreeningHistory = () => {
  const { screeningHistory, clearHistory } = useSanctions();
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'matched', 'not-matched'
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('timestamp'); // 'timestamp', 'queryName', 'status'

  // Debounced search handler
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

  const debouncedSetSearchTerm = useMemo(
    () => debounce((value) => {
      setDebouncedSearchTerm(value);
      setCurrentPage(1); // Reset to first page when searching
    }, 300),
    []
  );

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    debouncedSetSearchTerm(value);
  };

  // Filter and sort history
  const processedHistory = useMemo(() => {
    let result = [...screeningHistory];

    // Apply status filter
    if (statusFilter !== 'all') {
      result = result.filter(record =>
        statusFilter === 'matched' ? record.isMatch : !record.isMatch
      );
    }

    // Apply date range filter
    if (dateRange.start || dateRange.end) {
      result = result.filter(record => {
        const recordDate = new Date(record.timestamp);
        const startDate = dateRange.start ? new Date(dateRange.start) : null;
        const endDate = dateRange.end ? new Date(dateRange.end) : null;

        if (startDate && recordDate < startDate) return false;
        if (endDate && recordDate > endDate) return false;
        return true;
      });
    }

    // Apply search filter
    if (debouncedSearchTerm) {
      const normalizedSearch = debouncedSearchTerm.toLowerCase().trim();
      result = result.filter(record =>
        record.queryName.toLowerCase().includes(normalizedSearch)
      );
    }

    // Apply sorting (by most recent first by default)
    result.sort((a, b) => {
      if (sortBy === 'timestamp') {
        return new Date(b.timestamp) - new Date(a.timestamp); // Most recent first
      } else if (sortBy === 'queryName') {
        return a.queryName.localeCompare(b.queryName);
      } else if (sortBy === 'status') {
        return a.isMatch.toString().localeCompare(b.isMatch.toString());
      }
      return 0;
    });

    return result;
  }, [screeningHistory, statusFilter, dateRange, debouncedSearchTerm, sortBy]);

  // Pagination
  const totalPages = Math.ceil(processedHistory.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, processedHistory.length);
  const currentItems = processedHistory.slice(startIndex, endIndex);

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString();
  };

  const getStatusClass = (isMatch) => {
    return isMatch ? 'status-match' : 'status-no-match';
  };

  const getStatusText = (isMatch) => {
    return isMatch ? 'Match' : 'No Match';
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="screening-history-container">
      <div className="header-section">
        <h2>Screening History</h2>
        {screeningHistory.length > 0 && (
          <button onClick={clearHistory} className="clear-button">
            Clear History
          </button>
        )}
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label htmlFor="status-filter">Status:</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1); // Reset to first page when changing filters
            }}
            className="filter-select"
          >
            <option value="all">All</option>
            <option value="matched">Matched</option>
            <option value="not-matched">Not Matched</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="start-date">Start Date:</label>
          <input
            type="date"
            id="start-date"
            value={dateRange.start}
            onChange={(e) => {
              setDateRange({...dateRange, start: e.target.value});
              setCurrentPage(1); // Reset to first page when changing filters
            }}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label htmlFor="end-date">End Date:</label>
          <input
            type="date"
            id="end-date"
            value={dateRange.end}
            onChange={(e) => {
              setDateRange({...dateRange, end: e.target.value});
              setCurrentPage(1); // Reset to first page when changing filters
            }}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label htmlFor="search-query">Search Query:</label>
          <input
            type="text"
            id="search-query"
            placeholder="Search queries..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="filter-input"
          />
        </div>
      </div>

      {processedHistory.length === 0 ? (
        <div className="empty-state">
          <p>No screening history available.</p>
          <p>Perform name screenings to see them appear here.</p>
        </div>
      ) : (
        <>
          <div className="pagination-info">
            Showing {startIndex + 1}-{endIndex} of {processedHistory.length}
            {processedHistory.length > 0 && ` (Page ${currentPage} of ${totalPages})`}
          </div>

          <div className="table-container">
            <table className="history-table">
              <thead>
                <tr>
                  <th onClick={() => setSortBy('queryName')} className="sortable">
                    Query Name {sortBy === 'queryName' && '↑'}
                  </th>
                  <th onClick={() => setSortBy('status')} className="sortable">
                    Status {sortBy === 'status' && '↑'}
                  </th>
                  <th>Matched Name</th>
                  <th onClick={() => setSortBy('timestamp')} className="sortable">
                    Time {sortBy === 'timestamp' && '↓'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((record, index) => {
                  const globalIndex = startIndex + index;
                  return (
                    <tr key={globalIndex}>
                      <td>{record.queryName}</td>
                      <td>
                        <span className={`status-badge ${getStatusClass(record.isMatch)}`}>
                          {getStatusText(record.isMatch)}
                        </span>
                      </td>
                      <td>{record.matchedName || '-'}</td>
                      <td>{formatDate(record.timestamp)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination-controls">
              <button
                onClick={goToPreviousPage}
                disabled={currentPage === 1}
                className="pagination-button"
              >
                Previous
              </button>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  // Show all pages if total is 5 or less
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  // Show first 5 pages if we're near the beginning
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  // Show last 5 pages if we're near the end
                  pageNum = totalPages - 4 + i;
                } else {
                  // Show 2 before, current, 2 after
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => goToPage(pageNum)}
                    className={`pagination-button ${currentPage === pageNum ? 'active' : ''}`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
                className="pagination-button"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ScreeningHistory;