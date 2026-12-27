import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiGrid,
  FiUsers,
  FiFolder,
  FiMessageSquare,
  FiArrowRight,
} from "react-icons/fi";
import api from "../api/axios";

const QUICK_NAV = [
  { label: "Dashboard", path: "/", icon: FiGrid },
  { label: "Teams", path: "/teams", icon: FiUsers },
  { label: "Projects", path: "/projects", icon: FiFolder },
  { label: "Team Chat", path: "/chat", icon: FiMessageSquare },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const closePalette = () => {
    setOpen(false);
    setQuery("");
  };

  // Global Ctrl+K / Cmd+K and Escape listener
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) setQuery("");
          return next;
        });
      } else if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Auto-focus search input when opened
  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(id);
  }, [open]);

  // Debounced search against projects & tasks
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      const q = query.trim();
      api
        .get("/projects/")
        .then(({ data }) => {
          if (cancelled) return;
          const list = data.results || data;
          setProjects(
            q
              ? list.filter((p) =>
                  p.name.toLowerCase().includes(q.toLowerCase())
                )
              : list.slice(0, 4)
          );
        })
        .catch(() => {});

      api
        .get("/tasks/", { params: q ? { search: q } : {} })
        .then(({ data }) => {
          if (cancelled) return;
          const list = data.results || data;
          setTasks(list.slice(0, 5));
        })
        .catch(() => {});
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, query]);

  if (!open) return null;

  const go = (path) => {
    closePalette();
    navigate(path);
  };

  const filteredNav = QUICK_NAV.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="cmd-backdrop" onClick={closePalette}>
      <div className="cmd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-search-row">
          <FiSearch size={18} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Jump to a page, project, or issue..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span className="cmd-kbd">ESC</span>
        </div>

        <div className="cmd-results">
          {filteredNav.length > 0 && (
            <div className="cmd-group">
              <div className="cmd-group-label">Navigation</div>
              {filteredNav.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.path}
                    type="button"
                    className="cmd-item"
                    onClick={() => go(item.path)}
                  >
                    <span className="cmd-item-left">
                      <Icon size={15} /> {item.label}
                    </span>
                    <FiArrowRight size={14} />
                  </button>
                );
              })}
            </div>
          )}

          {projects.length > 0 && (
            <div className="cmd-group">
              <div className="cmd-group-label">Projects</div>
              {projects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="cmd-item"
                  onClick={() => go(`/projects/${p.id}`)}
                >
                  <span className="cmd-item-left">
                    <FiFolder size={15} /> {p.name}
                  </span>
                  <span className="cmd-meta">{p.team_name}</span>
                </button>
              ))}
            </div>
          )}

          {tasks.length > 0 && (
            <div className="cmd-group">
              <div className="cmd-group-label">Issues</div>
              {tasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="cmd-item"
                  onClick={() => go(`/projects/${t.project}`)}
                >
                  <span className="cmd-item-left">
                    <span className={`badge badge-${t.type.toLowerCase()}`}>
                      {t.type}
                    </span>
                    {t.title}
                  </span>
                  <span className="cmd-meta">{t.status}</span>
                </button>
              ))}
            </div>
          )}

          {!filteredNav.length && !projects.length && !tasks.length && (
            <p className="cmd-empty">No matches for "{query}"</p>
          )}
        </div>
      </div>
    </div>
  );
}