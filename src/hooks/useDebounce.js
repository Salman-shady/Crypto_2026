import { useEffect, useState } from "react";

/**
 * Debounces a value by the given delay (ms).
 * Prevents excessive filtering/API calls on rapid input.
 */
export const useDebounce = (value, delay = 300) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};
