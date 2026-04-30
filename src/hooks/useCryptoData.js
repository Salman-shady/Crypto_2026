import { useCallback, useEffect, useRef, useState } from "react";
import { fetchCryptos } from "../services/api";

const REFRESH_INTERVAL = 60_000; // 60 seconds

/**
 * Custom hook to fetch & auto-refresh the crypto list.
 * Returns { data, isLoading, error, lastUpdated, refetch }
 */
export const useCryptoData = () => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const intervalRef = useRef(null);

  const refetch = useCallback(async (showSpinner = false) => {
    if (showSpinner) setIsLoading(true);
    setError(null);
    try {
      const result = await fetchCryptos();
      setData(result);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch(true);
    intervalRef.current = setInterval(() => refetch(false), REFRESH_INTERVAL);
    return () => clearInterval(intervalRef.current);
  }, [refetch]);

  return { data, isLoading, error, lastUpdated, refetch };
};
