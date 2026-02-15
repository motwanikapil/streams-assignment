import React, { useState, useMemo } from "react";
import { useSanctions } from "../context/SanctionsContext";
import { debounce } from "lodash";
import "./SanctionsList.css";

const ITEMS_PER_PAGE = 50;

const SanctionsList = () => {
  const { sanctions, loading, error, refreshSanctions } = useSanctions();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("asc"); // 'asc' or 'desc'
  const [currentPage, setCurrentPage] = useState(1);

  // Debounced search handler
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

  const debouncedSetSearchTerm = useMemo(
    () =>
      debounce((value) => {
        setDebouncedSearchTerm(value);
        setCurrentPage(1); // Reset to first page when searching
      }, 300),
    [],
  );

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    debouncedSetSearchTerm(value);
  };

  // Filter and sort sanctions
  const processedSanctions = useMemo(() => {
    let result = [...sanctions];

    // Apply search filter
    if (debouncedSearchTerm) {
      const normalizedSearch = debouncedSearchTerm.toLowerCase().trim();
      result = result.filter((name) =>
        name.toLowerCase().includes(normalizedSearch),
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      if (sortOrder === "asc") {
        return a.localeCompare(b);
      } else {
        return b.localeCompare(a);
      }
    });

    return result;
  }, [sanctions, debouncedSearchTerm, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(processedSanctions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(
    startIndex + ITEMS_PER_PAGE,
    processedSanctions.length,
  );
  const currentItems = processedSanctions.slice(startIndex, endIndex);

  const handleSortToggle = () => {
    setSortOrder(sortOrder === "asc" ? "desc" : "asc");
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

  if (loading) {
    return (
      <div className="sanctions-list-container">
        <h2>Sanctions List</h2>
        <div className="loading-spinner">Loading sanctions data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="sanctions-list-container">
        <h2>Sanctions List</h2>
        <div className="error-message">
          <p>Error loading sanctions data: {error}</p>
          <button onClick={refreshSanctions} className="retry-button">
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!sanctions || sanctions.length === 0) {
    return (
      <div className="sanctions-list-container">
        <h2>Sanctions List</h2>
        <div className="empty-state">
          <p>No sanctions data loaded.</p>
          <button onClick={refreshSanctions} className="load-button">
            Load Sanctions Data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sanctions-list-container">
      <div className="header-section">
        <h2>Sanctions List</h2>
        <div className="controls">
          <input
            type="text"
            placeholder="Search names..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
          <button onClick={handleSortToggle} className="sort-button">
            Sort: {sortOrder === "asc" ? "A-Z" : "Z-A"}
          </button>
          <button onClick={refreshSanctions} className="refresh-button">
            Refresh Data
          </button>
        </div>
      </div>

      <div className="info-bar">
        <p>Total sanctioned individuals: {sanctions.length}</p>
        {debouncedSearchTerm && (
          <p>
            Showing {processedSanctions.length} of {sanctions.length} results
          </p>
        )}
      </div>

      <div className="pagination-info">
        Showing {startIndex + 1}-{endIndex} of {processedSanctions.length}
        {processedSanctions.length > 0 &&
          ` (Page ${currentPage} of ${totalPages})`}
      </div>

      <div className="table-container">
        <table className="sanctions-table">
          <thead>
            <tr>
              <th>Index</th>
              <th>Name</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((name, index) => {
              const globalIndex = startIndex + index;
              return (
                <tr key={globalIndex}>
                  <td>{globalIndex + 1}</td>
                  <td>{name}</td>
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
                className={`pagination-button ${currentPage === pageNum ? "active" : ""}`}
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
    </div>
  );
};

export default SanctionsList;
