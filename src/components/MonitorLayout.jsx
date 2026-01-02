import React, { useState, useEffect } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { LayoutDashboard, Radio, AlertCircle, FileText, Settings as SettingsIcon } from 'lucide-react';
import { useFeed, FeedProvider } from '../context/FeedContext';
import { analyticsAPI } from '../services/api';

import CameraSwitcher from './CameraSwitcher';
import Toast from './Toast';
import './MonitorLayout.css';

const MonitorLayoutContent = ({ addToast }) => {
  const { selectedFeedId } = useFeed();
  const [activeAlerts, setActiveAlerts] = useState(0);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const statsRes = await analyticsAPI.quickStats(selectedFeedId);
        setActiveAlerts(statsRes.data?.active_alerts || 0);
      } catch (error) {
        console.error('Failed to fetch alert count', error);
      }
    };

    fetchAlerts();
    const interval = setInterval(fetchAlerts, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, [selectedFeedId]);

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/live', icon: Radio, label: 'Live' },
    { path: '/alerts', icon: AlertCircle, label: 'Alerts', badge: activeAlerts > 0 ? activeAlerts : null },
    { path: '/history', icon: FileText, label: 'History' },
    { path: '/settings', icon: SettingsIcon, label: 'Settings' },
  ];

  return (
    <div className="monitor-layout">
      <div className="monitor-top-bar">
        <svg className="xmonitor-logo" viewBox="0 0 100 100">
          <defs>
            <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#66BB6A" />
              <stop offset="100%" stopColor="#388E3C" />
            </linearGradient>
          </defs>
          <path d="M50 10 C25 10, 10 25, 10 50 C10 62, 15 72, 25 80 L50 95 L75 80 C85 72, 90 62, 90 50 C90 25, 75 10, 50 10 Z" fill="url(#logoGradient)" />
          <path d="M50 30 L50 50 L70 50 M30 50 L50 50" stroke="#0A0E1A" strokeWidth="6" strokeLinecap="round" />
        </svg>

        <div className="monitor-brand">
          <h2>XMonitor</h2>
          <span className="live-badge">LIVE</span>
        </div>

        <CameraSwitcher />
      </div>

      <main className="monitor-main">
        <Outlet context={{ addToast }} />
      </main>

      <nav className="monitor-bottom-nav">
        {navItems.map((item) => (
          <NavLink key={item.path} to={item.path} className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}>
            <div className="nav-icon-wrapper">
              <item.icon size={24} />
              {item.badge && <span className="nav-badge">{item.badge}</span>}
            </div>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

const MonitorLayout = () => {
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  useEffect(() => {
    setTimeout(() => {
      addToast('System connected successfully', 'success');
    }, 500);
  }, []);

  return (
    <FeedProvider>
      <MonitorLayoutContent addToast={addToast} />
      <div className="toast-container">
        {toasts.map(toast => (
          <Toast key={toast.id} message={toast.message} type={toast.type} onClose={() => removeToast(toast.id)} />
        ))}
      </div>
    </FeedProvider>
  );
};

export default MonitorLayout;
