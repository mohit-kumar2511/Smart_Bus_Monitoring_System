import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { apiFetch } from "../lib/api";

const DataContext = createContext(null);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const { session } = useAuth();
  const [buses, setBuses] = useState([]);
  const [guards, setGuards] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [messages, setMessages] = useState([]);

  // Fetch tenant-isolated data when session changes
  useEffect(() => {
    if (!session) {
      setBuses([]);
      setGuards([]);
      setLogs([]);
      setAlerts([]);
      setMessages([]);
      return;
    }

    async function loadData() {
      setLoading(true);
      try {
        const [fetchedBuses, fetchedGuards] = await Promise.all([
          apiFetch("/buses"),
          apiFetch("/guards")
        ]);
        setBuses(fetchedBuses);
        setGuards(fetchedGuards);

        // Fetch logs and alerts if they exist in backend
        const fetchedLogs = await apiFetch("/logs").catch(() => []);
        const fetchedAlerts = await apiFetch("/alerts").catch(() => []);
        const fetchedMessages = await apiFetch("/messages").catch(() => []);
        
        setLogs(fetchedLogs);
        setAlerts(fetchedAlerts);
        setMessages(fetchedMessages);
      } catch (err) {
        console.error("Failed to load Full-Stack SBMS tenant data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [session]);

  const addBus = async (busData) => {
    const newBus = await apiFetch("/buses", {
      method: "POST",
      body: JSON.stringify(busData),
    });
    setBuses((prev) => [...prev, newBus]);
    return newBus;
  };

  const removeBus = async (busNumber) => {
    await apiFetch(`/buses/${busNumber}`, { method: "DELETE" });
    setBuses((prev) => prev.filter((b) => b.busNumber !== busNumber));
  };

  const updateBus = async (busNumber, updates) => {
    const updated = await apiFetch(`/buses/${busNumber}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    setBuses((prev) => prev.map((b) => b.busNumber === busNumber ? updated : b));
    return updated;
  };

  const addGuard = async (guardData) => {
    const res = await apiFetch("/guards", {
      method: "POST",
      body: JSON.stringify(guardData),
    });
    // Add guard to list (res is the guard object returned from backend)
    setGuards((prev) => [...prev, { id: String(res.id), ...res }]);
    return res; // Returns the full JSON response containing credentials
  };

  const removeGuard = async (id) => {
    await apiFetch(`/guards/${id}`, { method: "DELETE" });
    setGuards((prev) => prev.filter((g) => g.id !== id));
  };

  const addAlert = async (alert) => {
    const newAlert = await apiFetch("/alerts", {
      method: "POST",
      body: JSON.stringify(alert),
    });
    setAlerts((prev) => [newAlert, ...prev]);
  };

  const removeAlert = async (id) => {
    await apiFetch(`/alerts/${id}`, { method: "DELETE" });
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const addLog = async (log) => {
    const newLog = await apiFetch("/logs", {
      method: "POST",
      body: JSON.stringify(log),
    });
    setLogs((prev) => [newLog, ...prev]);
  };

  const removeLog = async (id) => {
    await apiFetch(`/logs/${id}`, { method: "DELETE" });
    setLogs((prev) => prev.filter((l) => l.id !== id));
  };

  const addMessage = async (msg) => {
    const newMsg = await apiFetch("/messages", {
      method: "POST",
      body: JSON.stringify(msg),
    });
    setMessages((prev) => [newMsg, ...prev]);
  };

  const value = {
    buses,
    addBus,
    removeBus,
    updateBus,
    guards,
    addGuard,
    removeGuard,
    alerts,
    addAlert,
    removeAlert,
    logs,
    addLog,
    removeLog,
    searchQuery,
    setSearchQuery,
    messages,
    addMessage,
    loading
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};
