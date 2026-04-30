import React from "react";

/**
 * Skeleton placeholder card shown while data is loading.
 * Prevents blank screen / layout shift.
 */
const SkeletonCard = () => (
  <div className="skeleton-card">
    <div className="skeleton-header">
      <div className="skeleton-circle" />
      <div className="skeleton-lines">
        <div className="skeleton-line wide" />
        <div className="skeleton-line short" />
      </div>
    </div>
    <div className="skeleton-price" />
    <div className="skeleton-stats">
      <div className="skeleton-line medium" />
      <div className="skeleton-line medium" />
    </div>
  </div>
);

export default React.memo(SkeletonCard);
