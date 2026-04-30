import React from "react";

/**
 * Displays a user-friendly error message with a retry button.
 */
const ErrorMessage = ({ message, onRetry }) => (
  <div className="error-container">
    <div className="error-icon">⚠️</div>
    <h3 className="error-title">Oops! Something went wrong</h3>
    <p className="error-text">{message || "Failed to load data. Please check your connection."}</p>
    {onRetry && (
      <button className="retry-btn" onClick={onRetry}>
        🔄 Try Again
      </button>
    )}
  </div>
);

export default React.memo(ErrorMessage);
