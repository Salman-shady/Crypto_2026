import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchChartData, fetchCoinData } from "../services/api";
import { formatMarketCap, formatPrice } from "../utils/formatter";
import { useTheme } from "../context/ThemeContext";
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
 * Full coin detail page — reachable via /coin/:id
 * Shows price, 7-day chart, key market stats, ATH/ATL.
 */
export const CoinDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const [coin, setCoin] = useState(null);
  const [rawPrices, setRawPrices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [coinRes, chartRes] = await Promise.all([
        fetchCoinData(id),
        fetchChartData(id),
      ]);
      setCoin(coinRes);
      setRawPrices(chartRes.prices);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Memoize chart formatting — only recomputes when rawPrices changes
  const chartData = useMemo(
    () =>
      rawPrices.map(([ts, price]) => ({
        time: new Date(ts).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        price: parseFloat(price.toFixed(2)),
      })),
    [rawPrices]
  );

  const priceChange = coin?.market_data?.price_change_percentage_24h ?? 0;
  const isPositive = priceChange >= 0;

  /* ── Loading state ── */
  if (isLoading) {
    return (
      <div className="app">
        <div className="loading">
          <div className="spinner" />
          <p>Loading coin data…</p>
        </div>
      </div>
    );
  }

  /* ── Error state ── */
  if (error) {
    return (
      <div className="app">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h3 className="error-title">Failed to load coin</h3>
          <p className="error-text">{error}</p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
            <button className="retry-btn" onClick={loadData}>🔄 Retry</button>
            <button className="retry-btn" onClick={() => navigate("/")}>← Go Home</button>
          </div>
        </div>
      </div>
    );
  }

  /* ── No data ── */
  if (!coin) {
    return (
      <div className="app">
        <div className="no-results">
          <p>Coin not found.</p>
          <button className="retry-btn" onClick={() => navigate("/")}>← Go Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <h1>🚀 CryptoTrack</h1>
            <p>Real-time cryptocurrency prices &amp; market data</p>
          </div>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <button className="back-button" onClick={() => navigate("/")}>
              ← Back to List
            </button>
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {isDark ? "☀️" : "🌙"}
            </button>
          </div>
        </div>
      </header>

      <div className="coin-detail">
        {/* ── Coin title row ── */}
        <div className="coin-header">
          <div className="coin-title">
            <img src={coin.image.large} alt={coin.name} />
            <div>
              <h1>{coin.name}</h1>
              <p className="symbol">{coin.symbol.toUpperCase()}</p>
            </div>
          </div>
          <span className="rank">Rank #{coin.market_data.market_cap_rank}</span>
        </div>

        {/* ── Price section ── */}
        <div className="coin-price-section">
          <div className="current-price">
            <h2>{formatPrice(coin.market_data.current_price.usd)}</h2>
            <span className={`change-badge ${isPositive ? "positive" : "negative"}`}>
              {isPositive ? "▲" : "▼"} {Math.abs(priceChange).toFixed(2)}%
            </span>
          </div>
          <div className="price-ranges">
            <div className="price-range">
              <span className="range-label">24h High</span>
              <span className="range-value positive-text">
                {formatPrice(coin.market_data.high_24h.usd)}
              </span>
            </div>
            <div className="price-range">
              <span className="range-label">24h Low</span>
              <span className="range-value negative-text">
                {formatPrice(coin.market_data.low_24h.usd)}
              </span>
            </div>
          </div>
        </div>

        {/* ── Chart ── */}
        {chartData.length > 0 && (
          <div className="chart-section">
            <h3>Price Chart (7 Days)</h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                <XAxis dataKey="time" stroke="#9ca3af" style={{ fontSize: "12px" }} />
                <YAxis
                  stroke="#9ca3af"
                  style={{ fontSize: "12px" }}
                  domain={["auto", "auto"]}
                  width={80}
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

        {/* ── Stats grid ── */}
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Market Cap</span>
            <span className="stat-value">${formatMarketCap(coin.market_data.market_cap.usd)}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Volume (24h)</span>
            <span className="stat-value">${formatMarketCap(coin.market_data.total_volume.usd)}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Circulating Supply</span>
            <span className="stat-value">
              {coin.market_data.circulating_supply?.toLocaleString() ?? "N/A"}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Supply</span>
            <span className="stat-value">
              {coin.market_data.total_supply?.toLocaleString() ?? "∞"}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-label">All-Time High</span>
            <span className="stat-value">{formatPrice(coin.market_data.ath.usd)}</span>
            <span className="stat-sub negative">
              {coin.market_data.ath_change_percentage.usd?.toFixed(1)}% from ATH
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-label">All-Time Low</span>
            <span className="stat-value">{formatPrice(coin.market_data.atl.usd)}</span>
            <span className="stat-sub positive">
              +{coin.market_data.atl_change_percentage.usd?.toFixed(1)}% from ATL
            </span>
          </div>
        </div>

        {/* ── Description ── */}
        {coin.description?.en && (
          <div className="coin-description">
            <h3>About {coin.name}</h3>
            <p
              dangerouslySetInnerHTML={{
                __html: coin.description.en.split(". ").slice(0, 4).join(". ") + ".",
              }}
            />
          </div>
        )}
      </div>

      <footer className="footer">
        <p>Data provided by CoinGecko API · Updated live</p>
      </footer>
    </div>
  );
};