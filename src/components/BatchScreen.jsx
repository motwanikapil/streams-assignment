import React, { useState } from 'react';
import { useSanctions } from '../context/SanctionsContext';
import './BatchScreen.css';

const BatchScreen = () => {
  const { sanctions, screenName } = useSanctions();
  const [inputText, setInputText] = useState('');
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(null);

  const handleBatchScreen = () => {
    if (!inputText.trim()) {
      alert('Please enter names to screen');
      return;
    }

    // Split input by new lines and remove empty lines
    const names = inputText
      .split('\n')
      .map(name => name.trim())
      .filter(name => name.length > 0);

    // Remove duplicates
    const uniqueNames = [...new Set(names)];

    // Process each name
    const batchResults = uniqueNames.map(name => {
      // Validate the name
      if (name.length < 2 || name.length > 255) {
        return {
          queryName: name,
          isValid: false,
          error: 'Name must be between 2 and 255 characters'
        };
      }

      // Perform screening
      const screeningResult = screenName(name);
      return {
        queryName: name,
        ...screeningResult
      };
    });

    // Calculate summary
    const matchCount = batchResults.filter(result => result.isValid && result.isMatch).length;
    const totalCount = batchResults.length;

    setResults(batchResults);
    setSummary({
      matchCount,
      totalCount,
      noMatchCount: totalCount - matchCount
    });
  };

  const clearResults = () => {
    setResults([]);
    setSummary(null);
    setInputText('');
  };

  return (
    <div className="batch-screen-container">
      <h2>Batch Screen</h2>

      <div className="input-section">
        <label htmlFor="batch-input">Enter names to screen (one per line):</label>
        <textarea
          id="batch-input"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter names, one per line&#10;Example:&#10;John Doe&#10;Jane Smith&#10;Bob Johnson"
          rows={10}
          className="batch-input"
        />
        <div className="button-group">
          <button onClick={handleBatchScreen} className="screen-button" disabled={!sanctions || sanctions.length === 0}>
            Screen Names
          </button>
          <button onClick={clearResults} className="clear-button">
            Clear
          </button>
        </div>
      </div>

      {summary && (
        <div className="summary-section">
          <h3>Summary: {summary.matchCount} out of {summary.totalCount} names matched</h3>
          <p>Matches: {summary.matchCount} | No Matches: {summary.noMatchCount}</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="results-section">
          <h3>Screening Results</h3>
          <div className="table-container">
            <table className="results-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Matched Name</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, index) => (
                  <tr key={index}>
                    <td>{result.queryName}</td>
                    <td>
                      {result.isValid === false ? (
                        <span className="invalid-status">{result.error}</span>
                      ) : result.isMatch ? (
                        <span className="match-status">MATCH</span>
                      ) : (
                        <span className="no-match-status">NO MATCH</span>
                      )}
                    </td>
                    <td>{result.isValid !== false && result.matchedName ? result.matchedName : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!sanctions || sanctions.length === 0 ? (
        <div className="no-data-warning">
          <p>No sanctions data loaded. Please refresh the sanctions list first.</p>
        </div>
      ) : (
        <div className="sanctions-info">
          <p>Total sanctioned individuals: {sanctions.length}</p>
        </div>
      )}
    </div>
  );
};

export default BatchScreen;