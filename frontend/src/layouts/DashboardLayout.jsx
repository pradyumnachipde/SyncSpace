import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  FiGrid,
  FiUsers,
  FiFolder,
  FiLogOut,
  FiLayers,
  FiMessageSquare,
  FiMoon,
  FiSun,
} from "react-icons/fi";
import { useAuth } from "../context/useAuth";
import CommandPalette from "../components/CommandPalette";

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    const theme = darkMode ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [darkMode]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <FiLayers size={22} />
          <span>SyncTrack</span>
        </div>

        <div className="cmd-hint">Press Ctrl + K to jump</div>

        <nav className="nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <FiGrid /> Dashboard
          </NavLink>
          <NavLink
            to="/teams"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <FiUsers /> Teams
          </NavLink>
          <NavLink
            to="/projects"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <FiFolder /> Projects
          </NavLink>
          <NavLink
            to="/chat"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <FiMessageSquare /> Team Chat
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn-secondary theme-toggle-btn"
            onClick={() => setDarkMode((prev) => !prev)}
          >
            {darkMode ? <FiSun size={15} /> : <FiMoon size={15} />}
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>

          <div className="user-pill">
            <div className="avatar">{user?.username?.[0]?.toUpperCase()}</div>
            <div className="user-info">
              <span className="user-name">{user?.username}</span>
              <span className="user-email">{user?.email || "Member"}</span>
            </div>
          </div>
          <button className="btn-ghost logout-btn" onClick={handleLogout}>
            <FiLogOut /> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>

      <CommandPalette />
    </div>
  );
}