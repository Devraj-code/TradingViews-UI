import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const LINKS = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/analysis", label: "Run Analysis" },
  { to: "/watchlist", label: "Watchlist" },
  { to: "/history", label: "History" },
  { to: "/reports", label: "Reports" },
  { to: "/schedules", label: "Schedules" },
  { to: "/profile", label: "Profile" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">📈 TVAI Assistant</div>
        <nav className="nav">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="spacer" />
        <div className="muted" style={{ fontSize: 13 }}>
          {user?.email}
          <br />
          <span className="badge neutral">{user?.role}</span>
        </div>
      </aside>
      <main className="main">
        <div className="topbar">
          <h2 style={{ margin: 0 }}>AI TradingView Analysis</h2>
          <div className="flex">
            <button className="ghost" onClick={toggle}>
              {dark ? "☀ Light" : "🌙 Dark"}
            </button>
            <button className="ghost" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
