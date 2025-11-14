import React, { useState } from 'react';
import { Outlet, NavLink, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  AlertCircle, 
  BarChart3, 
  MapPin,
  Menu,
  X,
  Shield,
  Activity
} from 'lucide-react';
import './Layout.css';

const Layout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/emergencies', icon: AlertCircle, label: 'Live Feed' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/coverage', icon: MapPin, label: 'Coverage' },
  ];

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <div className="layout">
      <header className="header">
        <div className="header-content">
          <div className="header-brand">
            <Shield className="brand-icon" size={32} />
            <div>
              <h1 className="brand-title">SafeX</h1>
              <p className="brand-subtitle">AI-Powered Emergency Response</p>
            </div>
          </div>
          
          <Link to="/monitor" className="switch-mode-btn">
            <Activity size={16} />
            <span>Monitor</span>
          </Link>

          <button 
            className="mobile-menu-button"
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <nav className={`nav-desktop ${isMobileMenuOpen ? 'nav-mobile-open' : ''}`}>
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer-content">
          <p>&copy; 2024 SafeX. Protecting Nigeria through AI.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
