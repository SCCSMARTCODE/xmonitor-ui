import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import SplashScreen from './components/SplashScreen';
import MonitorLayout from './components/MonitorLayout';
import MonitorDashboard from './pages/monitor/MonitorDashboard';
import LiveMonitor from './pages/monitor/LiveMonitor';
import Alerts from './pages/monitor/Alerts';
import Logs from './pages/monitor/Logs';
import Settings from './pages/monitor/Settings';

function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MonitorLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<MonitorDashboard />} />
          <Route path="live" element={<LiveMonitor />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="logs" element={<Logs />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
