import React, { useState, useEffect } from 'react';
import { Activity, Cpu, Clock, Wifi, Phone, MessageSquare, Radio, Zap, RefreshCw, Bell } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useOutletContext } from 'react-router-dom';
import { analyticsAPI } from '../../services/api';
import './MonitorDashboard.css';

const MonitorDashboard = () => {
  const { addToast } = useOutletContext();
  const [status, setStatus] = useState(null);
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [statusRes, statsRes, activityRes] = await Promise.all([
        analyticsAPI.systemStatus(),
        analyticsAPI.quickStats(),
        analyticsAPI.activityFeed(20)
      ]);

      setStatus(statusRes.data);
      setStats(statsRes.data);
      setActivities(activityRes.data.activities);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      addToast('Failed to load dashboard data', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDashboardData();
    setIsRefreshing(false);
    addToast('Data refreshed successfully', 'success');
  };

  if (loading) {
    return (
      <div className="monitor-dashboard">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading dashboard data...</p>
        </div>
      </div>
    );
  }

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

      <div className="section-header" style={{ marginBottom: '20px' }}>
        <div>
          <h3>System Status</h3>
          <p className="status-subtitle">Active agents performance</p>
        </div>
        <div className="global-stats">
          <span className="global-stat">Avg CPU: {status?.global_cpu_usage}%</span>
          <span className="global-stat">Avg Mem: {status?.global_memory_usage}%</span>
        </div>
      </div>

      <div className="feeds-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        {status?.feeds?.map((feed) => (
          <div key={feed.feed_id} className="status-card-premium" style={{ marginBottom: 0 }}>
            {/* <div className="status-glow"></div> */}
            <div className="status-header">
              <div className="status-icon-large">
                <Wifi size={24} />
                <span className="pulse-ring"></span>
              </div>
              <div style={{ flex: 1 }}>
                <h2 className="status-title" style={{ fontSize: '18px' }}>{feed.feed_name}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className={`status-badge ${feed.status}`} style={{
                    fontSize: '12px',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    background: feed.status === 'active' ? 'rgba(76, 175, 80, 0.2)' : 'rgba(255, 82, 82, 0.2)',
                    color: feed.status === 'active' ? '#4caf50' : '#ff5252'
                  }}>
                    {feed.status.toUpperCase()}
                  </span>
                  <span className="status-subtitle">{Math.floor(feed.uptime / 3600)}h uptime</span>
                </div>
              </div>
            </div>

            <div className="status-grid">
              <div className="status-metric">
                <div className="metric-icon cpu">
                  <Cpu size={18} />
                </div>
                <div>
                  <p className="metric-label">CPU</p>
                  <p className="metric-value">{feed.cpu_usage?.toFixed(1)}%</p>
                </div>
              </div>

              <div className="status-metric">
                <div className="metric-icon memory">
                  <Activity size={18} />
                </div>
                <div>
                  <p className="metric-label">Mem</p>
                  <p className="metric-value">{feed.memory_usage?.toFixed(1)}%</p>
                </div>
              </div>

              <div className="status-metric">
                <div className="metric-icon latency">
                  <Zap size={18} />
                </div>
                <div>
                  <p className="metric-label">Ping</p>
                  <p className="metric-value">{feed.network_latency?.toFixed(0) || 0}ms</p>
                </div>
              </div>
            </div>
          </div>
        ))}
        {(!status?.feeds || status.feeds.length === 0) && (
          <div className="empty-state-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', background: 'rgba(255,255,255,0.05)', borderRadius: '16px' }}>
            <p>No active camera feeds connected.</p>
          </div>
        )}
      </div>

      <div className="quick-stats-grid">
        <div className="stat-card-modern">
          <div className="stat-background events"></div>
          <div className="stat-icon events">
            <Activity size={24} />
          </div>
          <span className="stat-value">{stats?.events_today || 0}</span>
          <span className="stat-label">Events Today</span>

          <div className="status-footer" style={{ marginTop: '12px' }}>
            <span className="stat-trend" style={{ fontSize: '11px', color: '#4caf50' }}>↑ 12% vs yesterday</span>
          </div>
        </div>

        <div className="stat-card-modern">
          <div className="stat-background calls"></div>
          <div className="stat-icon calls">
            <Phone size={24} />
          </div>
          <span className="stat-value">{stats?.calls_triggered || 0}</span>
          <span className="stat-label">Calls Triggered</span>

          <div className="status-footer" style={{ marginTop: '12px' }}>
            <span className="stat-trend" style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Active responses</span>
          </div>
        </div>

        <div className="stat-card-modern">
          <div className="stat-background sms"></div>
          <div className="stat-icon sms">
            <MessageSquare size={24} />
          </div>
          <span className="stat-value">{stats?.sms_sent || 0}</span>
          <span className="stat-label">SMS Sent</span>

          <div className="status-footer" style={{ marginTop: '12px' }}>
            <span className="stat-trend" style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Notifications</span>
          </div>
        </div>

        <div className="stat-card-modern">
          <div className="stat-background detections"></div>
          <div className="stat-icon detections">
            <Radio size={24} />
          </div>
          <span className="stat-value">{stats?.detections_this_hour || 0}</span>
          <span className="stat-label">Detections (1h)</span>

          <div className="status-footer" style={{ marginTop: '12px' }}>
            <span className="stat-trend" style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>AI processed</span>
          </div>
        </div>
      </div>

      <div className="activity-feed">
        <div className="section-header">
          <h3>Live Activity Feed</h3>
          <span className="live-indicator">
            <span className="live-dot"></span>
            LIVE
          </span>
        </div>

        <div className="activity-list">
          {activities.length === 0 ? (
            <div className="empty-state">No recent activity</div>
          ) : (
            activities.map((activity) => (
              <div key={activity.id} className={`activity-item-modern ${activity.severity || 'info'}`}>
                <div className="activity-icon-wrapper">
                  {activity.type === 'detection' && <Radio size={20} />}
                  {activity.type === 'alert' && <Bell size={20} />}
                  {activity.type === 'log' && <Activity size={20} />}
                </div>
                <div className="activity-content">
                  <div className="activity-header" style={{ marginBottom: '4px' }}>
                    <span className="activity-title" style={{ fontWeight: 600, fontSize: '14px' }}>{activity.title}</span>
                  </div>
                  <p className="activity-message">{activity.description}</p>
                  <div className="activity-meta">
                    <span className="activity-time">
                      {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                    </span>
                    {activity.severity && (
                      <span className={`activity-badge ${activity.severity}`}>
                        {activity.severity}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MonitorDashboard;
