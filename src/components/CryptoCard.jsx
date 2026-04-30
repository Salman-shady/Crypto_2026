import React, { useState } from "react";
import { formatMarketCap, formatPrice } from "../utils/formatter";
import CoinModal from "./CoinModal";

/**
 * Individual crypto card (grid or list view).
 * Opens a detail modal on click. Memoized for performance.
 */
const CryptoCardComponent = ({ crypto }) => {
  const [showModal, setShowModal] = useState(false);
  const isPositive = crypto.price_change_percentage_24h >= 0;

  return (
    <>
      <div
        className="crypto-card"
        onClick={() => setShowModal(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && setShowModal(true)}
        aria-label={`View details for ${crypto.name}`}
      >
        {/* Top: identity */}
        <div className="crypto-header">
          <div className="crypto-info">
            <img src={crypto.image} alt={crypto.name} loading="lazy" />
            <div>
              <h3>{crypto.name}</h3>
              <p className="symbol">{crypto.symbol.toUpperCase()}</p>
            </div>
          </div>
          <span className="rank">#{crypto.market_cap_rank}</span>
        </div>

        {/* Price + 24h change */}
        <div className="crypto-price">
          <p className="price">{formatPrice(crypto.current_price)}</p>
          <p className={`change ${isPositive ? "positive" : "negative"}`}>
            {isPositive ? "▲" : "▼"} {Math.abs(crypto.price_change_percentage_24h ?? 0).toFixed(2)}%
          </p>
        </div>

        {/* Stats */}
        <div className="crypto-stats">
          <div className="stat">
            <span className="stat-label">Market Cap</span>
            <span className="stat-value">${formatMarketCap(crypto.market_cap)}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Volume</span>
            <span className="stat-value">${formatMarketCap(crypto.total_volume)}</span>
          </div>
        </div>
      </div>

      {showModal && (
        <CoinModal
          coinId={crypto.id}
          coinName={crypto.name}
          coinImage={crypto.image}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
};

export const CryptoCard = React.memo(CryptoCardComponent);