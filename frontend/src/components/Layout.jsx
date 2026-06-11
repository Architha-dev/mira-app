import { Outlet, NavLink } from "react-router-dom";

function SidebarLink({ to, children, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
    >
      {children}
    </NavLink>
  );
}

export default function Layout() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-row">
            <span className="logo-icon">M</span>
            <div>
              <p className="logo-title">MIRA</p>
              <p className="logo-subtitle">Medical Intelligence</p>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-label">Menu</p>
          <SidebarLink to="/" end>
            <svg className="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Dashboard
          </SidebarLink>
        </nav>
      </aside>

      <main className="main-content">
        <header className="top-header">
          <h1>Medical Intelligence Robotic Automation</h1>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
