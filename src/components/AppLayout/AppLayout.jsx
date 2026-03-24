import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { User, Home, BarChart2 } from 'lucide-react';
import './AppLayout.css';

export default function AppLayout() {
  return (
    <div className="app-layout">
      <nav className="side-nav">
        <div className="nav-logo">🤍</div>
        <div className="nav-links">
          <NavLink to="/app/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Profile">
            <User size={24} />
          </NavLink>
          <NavLink to="/app/home" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Home">
            <Home size={24} />
          </NavLink>
          <NavLink to="/app/log" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Log & Heatmap">
            <BarChart2 size={24} />
          </NavLink>
        </div>
      </nav>
      <div className="app-content">
        <Outlet />
      </div>
    </div>
  );
}
