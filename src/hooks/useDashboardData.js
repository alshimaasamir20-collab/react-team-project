
import { useCallback, useEffect, useState } from "react";
import { getDashboardStats } from "../api/dashboardService.api";

function useDashboardData(enabled = true) {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setError("");

      const data = await getDashboardStats();

      setDashboardData(data);
    } catch (err) {
      console.error("Failed to fetch dashboard:", err);

      if (err.response?.status === 401) {
        setError("Please log in to access the dashboard.");
      } else if (err.response?.status === 403) {
        setError("You don't have permission to access this dashboard.");
      } else {
        setError("Failed to refresh dashboard data. Check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setDashboardData(null);
      setError("");
      setLoading(false);
      return;
    }

    setLoading(true);

    fetchDashboard();

    const intervalId = setInterval(fetchDashboard, 30000);

    return () => clearInterval(intervalId);
  }, [enabled, fetchDashboard]);

  return {
    dashboardData,
    loading,
    error,
    fetchDashboard,
  };
}

export default useDashboardData;

