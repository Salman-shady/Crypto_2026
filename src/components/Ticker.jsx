import React, { useEffect, useRef } from "react";

/**
 * Scrolling live ticker tape at the very top of the page.
 * Displays coin name + price + 24h change continuously scrolling.
 */
const Ticker = ({ coins }) => {
  const trackRef = useRef(null);

  // Duplicate the list so the scroll loops seamlessly
  const items = [...coins, ...coins];

  return (
    <div className="ticker-wrapper" aria-label="Live price ticker">
      <div className="ticker-label">◈ LIVE</div>
      <div className="ticker-track" ref={trackRef}>
        {items.map((coin, i) => {
          const up = coin.price_change_percentage_24h >= 0;
          return (
            <span key={`${coin.id}-${i}`} className="ticker-item">
              <img src={coin.image} alt={coin.symbol} className="ticker-img" />
              <span className="ticker-symbol">{coin.symbol.toUpperCase()}</span>
              <span className="ticker-price">
                ${coin.current_price.toLocaleString()}
              </span>
              <span className={`ticker-change ${up ? "up" : "down"}`}>
                {up ? "▲" : "▼"}{Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
              </span>
              <span className="ticker-sep">◆</span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

export default React.memo(Ticker);
