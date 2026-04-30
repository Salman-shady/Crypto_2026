import { useMemo, useState } from "react";
import { useCryptoData } from "../hooks/useCryptoData";
import { useDebounce } from "../hooks/useDebounce";
import { useTheme } from "../context/ThemeContext";
import { CryptoCard } from "../components/CryptoCard";
import SkeletonCard from "../components/SkeletonCard";
import ErrorMessage from "../components/ErrorMessage";

/**
 * Home page — lists top 100 cryptos with search, sort, view toggle,
 * dark/light mode, auto-refresh, and last-updated indicator.
 */
export const Home = () => {
  const { data: cryptoList, isLoading, error, lastUpdated, refetch } = useCryptoData();
  const { isDark, toggleTheme } = useTheme();

  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("market_cap_rank");
  const [searchQuery, setSearchQuery] = useState("");

  // Debounced search — prevents lag on rapid typing
  const debouncedSearch = useDebounce(searchQuery, 250);

  // Memoized filter + sort
  const filteredList = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    let list = cryptoList.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "name": return a.name.localeCompare(b.name);
        case "price": return a.current_price - b.current_price;
        case "price_desc": return b.current_price - a.current_price;
        case "change": return (a.price_change_percentage_24h ?? 0) - (b.price_change_percentage_24h ?? 0);
        case "market_cap": return (b.market_cap ?? 0) - (a.market_cap ?? 0);
        default: return (a.market_cap_rank ?? 999) - (b.market_cap_rank ?? 999);
      }
    });
  }, [debouncedSearch, sortBy, cryptoList]);

  const updatedLabel = lastUpdated ? formatRelativeTime(lastUpdated) : "";

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <h1>🚀 CryptoTrack</h1>
            <p>Real-time cryptocurrency prices &amp; market data</p>
          </div>

          <div className="search-section">
            <div className="search-wrapper">
              <span className="search-icon">🔍</span>
              <input
                id="search-input"
                type="text"
                placeholder="Search by name or symbol…"
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoComplete="off"
              />
              {searchQuery && (
                <button
                  className="search-clear"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      {/* ── Controls bar ── */}
      <div className="controls">
        <div className="controls-left">
          <div className="filter-group">
            <label htmlFor="sort-select">Sort by:</label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="market_cap_rank">Rank</option>
              <option value="name">Name</option>
              <option value="price">Price ↑ Low → High</option>
              <option value="price_desc">Price ↓ High → Low</option>
              <option value="change">24h Change</option>
              <option value="market_cap">Market Cap</option>
            </select>
          </div>

          {updatedLabel && (
            <span className="updated-label">🟢 {updatedLabel}</span>
          )}
        </div>

        <div className="view-toggle">
          <button
            id="view-grid"
            className={viewMode === "grid" ? "active" : ""}
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
          >
            ⊞ Grid
          </button>
          <button
            id="view-list"
            className={viewMode === "list" ? "active" : ""}
            onClick={() => setViewMode("list")}
            aria-label="List view"
          >
            ☰ List
          </button>
        </div>
      </div>

      {/* ── Results count ── */}
      {!isLoading && !error && (
        <div className="results-meta">
          Showing <strong>{filteredList.length}</strong> of{" "}
          <strong>{cryptoList.length}</strong> assets
        </div>
      )}

      {/* ── Main content ── */}
      <main>
        {isLoading && (
          <div className={`crypto-container ${viewMode}`}>
            {Array.from({ length: 12 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {error && !isLoading && (
          <ErrorMessage message={error} onRetry={() => refetch(true)} />
        )}

        {!isLoading && !error && filteredList.length === 0 && (
          <div className="no-results">
            <p>😕 No results for &quot;{searchQuery}&quot;</p>
            <button className="retry-btn" onClick={() => setSearchQuery("")}>
              Clear Search
            </button>
          </div>
        )}

        {!isLoading && !error && filteredList.length > 0 && (
          <div className={`crypto-container ${viewMode}`}>
            {filteredList.map((crypto) => (
              <CryptoCard key={crypto.id} crypto={crypto} />
            ))}
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="footer">
        <p>Data provided by CoinGecko API · Auto-refreshes every 60 seconds</p>
      </footer>
    </div>
  );
};

function formatRelativeTime(date) {
  const secs = Math.floor((Date.now() - date.getTime()) / 1000);
  if (secs < 5) return "Updated just now";
  if (secs < 60) return `Updated ${secs}s ago`;
  return `Updated ${Math.floor(secs / 60)}m ago`;
}