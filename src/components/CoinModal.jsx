import React, { useCallback, useEffect, useState } from "react";
import { formatMarketCap, formatPrice } from "../utils/formatter";
import { fetchCoinData, fetchChartData } from "../services/api";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/**
 * Modal/drawer showing detailed coin information when a card is clicked.
 * Fetches coin detail + chart data lazily (only when opened).
 */
const CoinModal = ({ coinId, coinName, coinImage, onClose }) => {
  const [coin, setCoin] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [coinRes, chartRes] = await Promise.all([
        fetchCoinData(coinId),
        fetchChartData(coinId),
      ]);
      setCoin(coinRes);
      setChartData(
        chartRes.prices.map(([ts, price]) => ({
          time: new Date(ts).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          price: parseFloat(price.toFixed(2)),
        }))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [coinId]);

  useEffect(() => {
    loadData();
    // Close on Escape key
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loadData, onClose]);

  const priceChange = coin?.market_data?.price_change_percentage_24h ?? 0;
  const isPositive = priceChange >= 0;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-drawer" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title">
            <img src={coinImage} alt={coinName} className="modal-coin-img" />
            <span className="modal-coin-name">{coinName}</span>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          {isLoading && (
            <div className="modal-loading">
              <div className="spinner" />
              <p>Loading details…</p>
            </div>
          )}

          {error && !isLoading && (
            <div className="modal-error">
              <p>⚠️ {error}</p>
              <button className="retry-btn" onClick={loadData}>Retry</button>
            </div>
          )}

          {coin && !isLoading && (
            <>
              {/* Price */}
              <div className="modal-price-row">
                <h2 className="modal-price">
                  {formatPrice(coin.market_data.current_price.usd)}
                </h2>
                <span className={`change-badge ${isPositive ? "positive" : "negative"}`}>
                  {isPositive ? "▲" : "▼"} {Math.abs(priceChange).toFixed(2)}%
                </span>
              </div>

              {/* Chart */}
              {chartData.length > 0 && (
                <div className="modal-chart">
                  <h4 className="modal-section-title">7-Day Price Chart</h4>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                      <XAxis dataKey="time" stroke="#9ca3af" style={{ fontSize: "11px" }} />
                      <YAxis
                        stroke="#9ca3af"
                        style={{ fontSize: "11px" }}
                        domain={["auto", "auto"]}
                        width={70}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card-bg)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          color: "var(--text-primary)",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="price"
                        stroke={isPositive ? "#2ed573" : "#ff4757"}
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Stats grid */}
              <div className="modal-stats-grid">
                <StatItem label="24h High" value={formatPrice(coin.market_data.high_24h.usd)} />
                <StatItem label="24h Low" value={formatPrice(coin.market_data.low_24h.usd)} />
                <StatItem label="Market Cap" value={`$${formatMarketCap(coin.market_data.market_cap.usd)}`} />
                <StatItem label="Volume (24h)" value={`$${formatMarketCap(coin.market_data.total_volume.usd)}`} />
                <StatItem
                  label="Circulating Supply"
                  value={coin.market_data.circulating_supply?.toLocaleString() ?? "N/A"}
                />
                <StatItem
                  label="Total Supply"
                  value={coin.market_data.total_supply?.toLocaleString() ?? "∞"}
                />
                <StatItem
                  label="All-Time High"
                  value={formatPrice(coin.market_data.ath.usd)}
                  sub={`${coin.market_data.ath_change_percentage.usd?.toFixed(1)}% from ATH`}
                  subClass={coin.market_data.ath_change_percentage.usd >= 0 ? "positive" : "negative"}
                />
                <StatItem
                  label="All-Time Low"
                  value={formatPrice(coin.market_data.atl.usd)}
                  sub={`+${coin.market_data.atl_change_percentage.usd?.toFixed(1)}% from ATL`}
                  subClass="positive"
                />
              </div>

              {/* Description */}
              {coin.description?.en && (
                <div className="modal-description">
                  <h4 className="modal-section-title">About {coin.name}</h4>
                  <p
                    dangerouslySetInnerHTML={{
                      __html: coin.description.en.split(". ").slice(0, 3).join(". ") + ".",
                    }}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* Small helper component */
const StatItem = ({ label, value, sub, subClass }) => (
  <div className="modal-stat-card">
    <span className="stat-label">{label}</span>
    <span className="stat-value">{value}</span>
    {sub && <span className={`stat-sub ${subClass}`}>{sub}</span>}
  </div>
);

export default React.memo(CoinModal);
