import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiRefreshCw, FiSearch } from "react-icons/fi";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/dashboard/")
      .then(({ data }) => {
        if (!cancelled) setStats(data);
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load dashboard stats");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const { data } = await api.get("/dashboard/");
      setStats(data);
      toast.success("Dashboard refreshed");
    } catch {
      toast.error("Failed to load dashboard stats");
    } finally {
      setRefreshing(false);
    }
  };

  const openCommandPalette = () => {
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "k",
        ctrlKey: true,
        bubbles: true,
      })
    );
  };

  if (loading) return <p>Loading dashboard...</p>;

  const statusData = [
    { name: "Todo", count: stats?.by_status?.TODO ?? 0, color: "#0038a8" },
    { name: "In Progress", count: stats?.by_status?.IN_PROGRESS ?? 0, color: "#e61c67" },
    { name: "In Review", count: stats?.by_status?.IN_REVIEW ?? 0, color: "#ffec00" },
    { name: "Done", count: stats?.by_status?.DONE ?? 0, color: "#15803d" },
  ];

  const priorityData = [
    { name: "High", count: stats?.by_priority?.HIGH ?? 0, color: "#e61c67" },
    { name: "Medium", count: stats?.by_priority?.MEDIUM ?? 0, color: "#ffec00" },
    { name: "Low", count: stats?.by_priority?.LOW ?? 0, color: "#0038a8" },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.first_name || user?.username}</h1>
          <p>Overview of your teams, projects, and active issues</p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={openCommandPalette}
          >
            <FiSearch /> Search (Ctrl+K)
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <FiRefreshCw className={refreshing ? "spin" : ""} />{" "}
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="label">Total Teams</div>
          <div className="value">{stats?.total_teams ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="label">Total Projects</div>
          <div className="value">{stats?.total_projects ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="label">Total Issues</div>
          <div className="value">{stats?.total_tasks ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="label">Completed</div>
          <div className="value">{stats?.completed_tasks ?? 0}</div>
        </div>
      </div>

      <div
        className="card-grid"
        style={{ gridTemplateColumns: "1fr 1fr", marginBottom: "1.5rem" }}
      >
        <div className="card">
          <h3>Issues by Status</h3>
          <div style={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <BarChart
                data={statusData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#d8c3a3" />
                <XAxis dataKey="name" tick={{ fill: "#0f172a", fontSize: 12 }} />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#0f172a", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 0,
                    border: "1.5px solid #0038a8",
                    background: "#ffffff",
                  }}
                />
                <Bar dataKey="count" radius={[0, 0, 0, 0]}>
                  {statusData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                      stroke="#0038a8"
                      strokeWidth={1}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3>Issues by Priority</h3>
          <div style={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <BarChart
                data={priorityData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#d8c3a3" />
                <XAxis dataKey="name" tick={{ fill: "#0f172a", fontSize: 12 }} />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#0f172a", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 0,
                    border: "1.5px solid #0038a8",
                    background: "#ffffff",
                  }}
                />
                <Bar dataKey="count" radius={[0, 0, 0, 0]}>
                  {priorityData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                      stroke="#0038a8"
                      strokeWidth={1}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Recent Activity</h3>
        {stats?.recent_activity?.length ? (
          <div className="feed-list">
            {stats.recent_activity.map((item) => (
              <div key={item.id} className="feed-item">
                <strong>{item.actor?.username || "Someone"}</strong>{" "}
                {item.action_text}
                <div className="feed-time">
                  {new Date(item.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
            No activity yet. Create a team and project to get started.
          </p>
        )}
      </div>
    </div>
  );
}