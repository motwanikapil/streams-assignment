import React, { useState } from 'react';
import { useSanctions } from '../context/SanctionsContext';
import './ScreeningForm.css';

const ScreeningForm = () => {
  const { sanctions, screenName } = useSanctions();
  const [inputValue, setInputValue] = useState('');
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});

  const validateInput = (value) => {
    const newErrors = {};

    if (!value || value.trim().length === 0) {
      newErrors.name = 'Name is required';
    } else if (value.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    } else if (value.trim().length > 255) {
      newErrors.name = 'Name must be less than 255 characters';
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = validateInput(inputValue);
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setResult(null);
      return;
    }

    const screeningResult = screenName(inputValue);

    if (screeningResult.isValid) {
      setResult(screeningResult);
    } else {
      setErrors({ name: screeningResult.error });
      setResult(null);
    }
  };

  return (
    <div className="screening-form-container">
      <h2>Screen Individual Name</h2>
      <form onSubmit={handleSubmit} className="screening-form">
        <div className="form-group">
          <label htmlFor="name">Enter Name to Screen:</label>
          <input
            type="text"
            id="name"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className={`form-input ${errors.name ? 'error' : ''}`}
            placeholder="Enter full name"
          />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>

        <button type="submit" className="submit-button" disabled={!sanctions || sanctions.length === 0}>
          Screen Name
        </button>
      </form>

      {result && (
        <div className={`result-container ${result.isMatch ? 'match' : 'no-match'}`}>
          <h3>Screening Result:</h3>
          <p className="result-text">
            {result.isMatch ? (
              <>
                <span className="match-indicator">MATCH FOUND</span> - {result.matchedName}
              </>
            ) : (
              <span className="no-match-indicator">NO MATCH</span>
            )}
          </p>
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

export default ScreeningForm;