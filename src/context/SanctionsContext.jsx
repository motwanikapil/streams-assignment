import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

const initialApiUrl =
  "https://data.opensanctions.org/datasets/20260214/in_mha_banned/names.txt";

const SanctionsContext = createContext();

export const useSanctions = () => {
  const context = useContext(SanctionsContext);
  if (!context) {
    throw new Error("useSanctions must be used within a SanctionsProvider");
  }
  return context;
};

export const SanctionsProvider = ({ children }) => {
  const [sanctions, setSanctions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [screeningHistory, setScreeningHistory] = useState([]);

  // Load sanctions data on initial render if initialApiUrl is provided
  useEffect(() => {
    loadSanctions(initialApiUrl);
  }, []); // Empty dependency array to run only once on mount

  // Load screening history from localStorage on initialization
  useEffect(() => {
    const savedHistory = localStorage.getItem("screeningHistory");
    if (savedHistory) {
      try {
        setScreeningHistory(JSON.parse(savedHistory));
      } catch (err) {
        console.error(
          "Failed to parse screening history from localStorage:",
          err,
        );
        setScreeningHistory([]);
      }
    }
  }, []);

  // Save screening history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("screeningHistory", JSON.stringify(screeningHistory));
  }, [screeningHistory]);

  const loadSanctions = useCallback(async (apiUrl) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Accept: "text/plain",
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      const names = text
        .split("\n")
        .map((name) => name.trim())
        .filter((name) => name.length > 0); // Remove empty lines

      setSanctions(names);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching sanctions:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const screenName = useCallback(
    (queryName) => {
      if (
        !queryName ||
        queryName.trim().length < 2 ||
        queryName.trim().length > 255
      ) {
        return {
          isValid: false,
          error: "Name must be between 2 and 255 characters",
        };
      }

      const normalizedQuery = queryName.trim().toLowerCase();
      const match = sanctions.find(
        (sanctionedName) => sanctionedName.toLowerCase() === normalizedQuery,
      );

      const result = {
        queryName: queryName.trim(),
        isMatch: !!match,
        matchedName: match || null,
        timestamp: new Date().toISOString(),
      };

      // Add to screening history
      setScreeningHistory((prev) => [result, ...prev]);

      return {
        isValid: true,
        isMatch: result.isMatch,
        matchedName: result.matchedName,
      };
    },
    [sanctions],
  );

  const clearHistory = useCallback(() => {
    setScreeningHistory([]);
    localStorage.removeItem("screeningHistory");
  }, []);

  const refreshSanctions = useCallback(async () => {
    await loadSanctions(initialApiUrl);
  }, [loadSanctions]);

  const value = {
    sanctions,
    loading,
    error,
    screeningHistory,
    loadSanctions,
    screenName,
    clearHistory,
    refreshSanctions,
  };

  return (
    <SanctionsContext.Provider value={value}>
      {children}
    </SanctionsContext.Provider>
  );
};
