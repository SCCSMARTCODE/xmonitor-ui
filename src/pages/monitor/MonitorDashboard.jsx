import React, { useState, useEffect } from 'react';
import { Activity, Cpu, Clock, Wifi, Phone, MessageSquare, Radio, Zap, RefreshCw, Bell } from 'lucide-react';
import { systemStatus, quickStats, liveActivities } from '../../data/monitorData';
import { formatDistanceToNow } from 'date-fns';
import { useOutletContext } from 'react-router-dom';
import './MonitorDashboard.css';

const MonitorDashboard = () => {
  const { addToast } = useOutletContext();
  const [status, setStatus] = useState(systemStatus);
  const [stats, setStats] = useState(quickStats);
  const [activities, setActivities] = useState(liveActivities);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setStatus(prev => ({
        ...prev,
        lastUpdate: new Date(),
        latency: Math.floor(Math.random() * 15) + 18,
        cpu: Math.floor(Math.random() * 15) + 28,
        memory: Math.floor(Math.random() * 10) + 58,
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      addToast('Data refreshed successfully', 'success');
    }, 1000);
  };

  return (
    <div className="monitor-dashboard">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Command Center</h1>
          <p className="dashboard-subtitle">Real-time system monitoring</p>
        </div>
        <div className="header-actions">
          <button className="action-btn refresh-btn" onClick={handleRefresh}>
            <RefreshCw size={18} className={isRefreshing ? 'spinning' : ''} />
          </button>
          <button className="action-btn alert-btn">
            <Bell size={18} />
          </button>
        </div>
      </div>

      <div className="status-card-premium">
        <div className="status-glow"></div>
        <div className="status-header">
          <div className="status-icon-large">
            <Wifi size={28} />
            <span className="pulse-ring"></span>
          </div>
          <div className="status-info">
            <h3>System Online</h3>
            <p className="status-label">All systems operational</p>
          </div>
          <div className="heartbeat-indicator">
            <Activity size={20} className="heartbeat-icon" />
            <span className="heartbeat-text">Live</span>
          </div>
        </div>

        <div className="status-metrics-grid">
          <div className="metric-item">
            <div className="metric-icon-wrapper">
              <Cpu size={18} />
            </div>
            <div className="metric-data">
              <span className="metric-label">CPU</span>
              <div className="metric-value-wrapper">
                <span className="metric-value">{status.cpu}%</span>
                <div className="metric-bar">
                  <div className="metric-fill" style={{ width: `${status.cpu}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="metric-item">
            <div className="metric-icon-wrapper">
              <Zap size={18} />
            </div>
            <div className="metric-data">
              <span className="metric-label">Memory</span>
              <div className="metric-value-wrapper">
                <span className="metric-value">{status.memory}%</span>
                <div className="metric-bar">
                  <div className="metric-fill" style={{ width: `${status.memory}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="metric-item">
            <div className="metric-icon-wrapper">
              <Clock size={18} />
            </div>
            <div className="metric-data">
              <span className="metric-label">Uptime</span>
              <span className="metric-value">{status.uptime}</span>
            </div>
          </div>

          <div className="metric-item">
            <div className="metric-icon-wrapper">
              <Radio size={18} />
            </div>
            <div className="metric-data">
              <span className="metric-label">Latency</span>
              <span className="metric-value">{status.latency}ms</span>
            </div>
          </div>
        </div>

        <div className="status-footer">
          <span className="last-update">
            Updated {formatDistanceToNow(status.lastUpdate, { addSuffix: true })}
          </span>
        </div>
      </div>

      <div className="quick-stats-section">
        <h3 className="section-title">Today's Activity</h3>
        <div className="quick-stats-grid">
          <div className="stat-card-modern">
            <div className="stat-background events"></div>
            <div className="stat-icon events">
              <Activity size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.eventsToday}</div>
              <div className="stat-label">Events Detected</div>
            </div>
          </div>

          <div className="stat-card-modern">
            <div className="stat-background calls"></div>
            <div className="stat-icon calls">
              <Phone size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.callsTriggered}</div>
              <div className="stat-label">Calls Triggered</div>
            </div>
          </div>

          <div className="stat-card-modern">
            <div className="stat-background sms"></div>
            <div className="stat-icon sms">
              <MessageSquare size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.smsSent}</div>
              <div className="stat-label">SMS Sent</div>
            </div>
          </div>

          <div className="stat-card-modern">
            <div className="stat-background detections"></div>
            <div className="stat-icon detections">
              <Zap size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.detectionsHour}</div>
              <div className="stat-label">This Hour</div>
            </div>
          </div>
        </div>
      </div>

      <div className="activity-section">
        <div className="section-header">
          <h3 className="section-title">Live Activity Feed</h3>
          <button className="view-all-btn">View All</button>
        </div>

        <div className="activity-feed">
          {activities.map((activity) => (
            <div key={activity.id} className={`activity-item-modern ${activity.severity}`}>
              <div className="activity-icon-wrapper">
                <span className="activity-emoji">{activity.icon}</span>
              </div>
              <div className="activity-content">
                <p className="activity-message">{activity.message}</p>
                <div className="activity-meta">
                  <span className="activity-time">
                    {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                  </span>
                  <span className={`activity-badge ${activity.severity}`}>
                    {activity.severity}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MonitorDashboard;
