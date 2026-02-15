import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d={d} />
  </svg>
);

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">💰 <span>Expense</span>Tracker</div>
        <nav>
          <NavLink to="/dashboard"    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10" /> Dashboard
          </NavLink>
          <NavLink to="/transactions" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" /> Transactions
          </NavLink>
          <NavLink to="/explorer"     className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon d="M21 21l-4.35-4.35M11 19A8 8 0 103 11a8 8 0 008 8z" /> Explorer
          </NavLink>
        </nav>
        <div className="sidebar-user">
          <strong>{user?.name}</strong>
          {user?.email}
          <button className="sidebar-logout" onClick={handleLogout}>Sign out</button>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
