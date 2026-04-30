const BASE_URL = "https://api.coingecko.com/api/v3";

/**
 * Fetch top 100 cryptocurrencies by market cap
 */
export const fetchCryptos = async () => {
  const response = await fetch(
    `${BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h`
  );
  if (!response.ok) throw new Error(`Failed to fetch cryptos (${response.status})`);
  return response.json();
};

/**
 * Fetch detailed data for a single coin
 */
export const fetchCoinData = async (id) => {
  const response = await fetch(
    `${BASE_URL}/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`
  );
  if (!response.ok) throw new Error(`Failed to fetch coin data (${response.status})`);
  return response.json();
};

/**
 * Fetch 7-day price chart data for a coin
 */
export const fetchChartData = async (id) => {
  const response = await fetch(
    `${BASE_URL}/coins/${id}/market_chart?vs_currency=usd&days=7`
  );
  if (!response.ok) throw new Error(`Failed to fetch chart data (${response.status})`);
  return response.json();
};
