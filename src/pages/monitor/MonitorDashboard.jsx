import React, { useState, useEffect } from 'react';
import { Phone, MessageSquare, RefreshCw, TrendingUp, AlertTriangle, Mail, Shield, Activity } from 'lucide-react';
import { differenceInMinutes } from 'date-fns';
import { useOutletContext } from 'react-router-dom';
import { useFeed } from '../../context/FeedContext';
import { analyticsAPI } from '../../services/api';
import './MonitorDashboard.css';

// Time window options
const TIME_WINDOWS = [
  { label: '1H', hours: 1 },
  { label: '6H', hours: 6 },
  { label: '12H', hours: 12 },
  { label: '24H', hours: 24 },
  { label: '7D', hours: 168 },
];

// Alert threshold
const SENSITIVITY_THRESHOLDS = {
  high: 0.60,
  medium: 0.75,
  low: 0.90
};

const MonitorDashboard = () => {
  const { addToast } = useOutletContext();
  const { selectedFeedId, setSelectedFeedId } = useFeed();
  const [status, setStatus] = useState(null);
  const [stats, setStats] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [trends, setTrends] = useState({ hourly_detections: [], detection_types: {} });
  const [timeWindow, setTimeWindow] = useState(24);
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const fetchDashboardData = async () => {
    try {
      // Always fetch system status to get list of feeds
      const statusRes = await analyticsAPI.systemStatus();
      setStatus(statusRes.data);

      // Fetch stats and trends filtered by selected feed if any
      const [statsRes, trendsRes] = await Promise.all([
        analyticsAPI.quickStats(selectedFeedId),
        analyticsAPI.trends(timeWindow, selectedFeedId)
      ]);

      setStats(statsRes.data);
      setTrends(trendsRes.data || { hourly_detections: [], detection_types: {} });
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      addToast('Failed to load dashboard data', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(() => {
      fetchDashboardData();
    }, 15000);
    return () => clearInterval(interval);
  }, [timeWindow, selectedFeedId]); // Re-fetch when timeWindow or selectedFeed changes

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDashboardData();
    setIsRefreshing(false);
  };

  const formatUptime = (seconds) => {
    if (!seconds) return '0m';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  // Get current threshold based on selected feed's sensitivity
  const getCurrentThreshold = () => {
    if (!selectedFeedId || !status?.feeds) return SENSITIVITY_THRESHOLDS.medium;
    const feed = status.feeds.find(f => f.feed_id === selectedFeedId);
    return SENSITIVITY_THRESHOLDS[feed?.sensitivity] || SENSITIVITY_THRESHOLDS.medium;
  };

  // Render SVG Line Chart - Clean and bigger
  const renderLineChart = () => {
    const data = trends.hourly_detections || [];
    const alertThreshold = getCurrentThreshold();

    if (data.length === 0) {
      return (
        <div style={{
          textAlign: 'center',
          padding: '80px 20px',
          color: 'rgba(255,255,255,0.4)',
          background: 'linear-gradient(180deg, rgba(76,175,80,0.05) 0%, transparent 100%)',
          borderRadius: '12px'
        }}>
          <TrendingUp size={56} style={{ opacity: 0.3, marginBottom: '16px' }} />
          <p style={{ fontSize: '16px', margin: '0 0 8px' }}>Waiting for detection data...</p>
          <p style={{ fontSize: '13px', opacity: 0.7 }}>Data will appear as frames are processed</p>
        </div>
      );
    }

    const width = 1000;
    const height = 280;
    const padding = { top: 30, right: 30, bottom: 40, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const maxValue = 1;
    const minValue = 0;

    const xScale = (i) => padding.left + (i / (data.length - 1 || 1)) * chartWidth;
    const yScale = (v) => padding.top + chartHeight - ((v - minValue) / (maxValue - minValue)) * chartHeight;

    // Create smooth curve using bezier
    const linePath = data.map((point, i) => {
      const x = xScale(i);
      const y = yScale(point.value);
      if (i === 0) return `M ${x} ${y}`;

      const prev = data[i - 1];
      const prevX = xScale(i - 1);
      const prevY = yScale(prev.value);
      const cpX = (prevX + x) / 2;
      return `C ${cpX} ${prevY}, ${cpX} ${y}, ${x} ${y}`;
    }).join(' ');

    // Area path
    const areaPath = linePath + ` L ${xScale(data.length - 1)} ${yScale(0)} L ${xScale(0)} ${yScale(0)} Z`;

    const thresholdY = yScale(alertThreshold);
    const currentValue = data[data.length - 1]?.value || 0;
    const isAboveThreshold = currentValue >= alertThreshold;

    return (
      <div style={{ position: 'relative' }}>
        <svg
          width="100%"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          onMouseLeave={() => setHoveredPoint(null)}
        >
          {/* Gradient definitions */}
          <defs>
            <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isAboveThreshold ? '#ff5252' : '#4caf50'} stopOpacity="0.4" />
              <stop offset="100%" stopColor={isAboveThreshold ? '#ff5252' : '#4caf50'} stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="strokeGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4caf50" />
              <stop offset="100%" stopColor={isAboveThreshold ? '#ff5252' : '#4caf50'} />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map(v => (
            <g key={v}>
              <line
                x1={padding.left}
                y1={yScale(v / 100)}
                x2={width - padding.right}
                y2={yScale(v / 100)}
                stroke="rgba(255,255,255,0.06)"
              />
              <text
                x={padding.left - 12}
                y={yScale(v / 100) + 4}
                fill="rgba(255,255,255,0.35)"
                fontSize="11"
                textAnchor="end"
                fontFamily="system-ui"
              >
                {v}%
              </text>
            </g>
          ))}

          {/* Threshold line */}
          <line
            x1={padding.left}
            y1={thresholdY}
            x2={width - padding.right}
            y2={thresholdY}
            stroke="rgba(255, 82, 82, 0.6)"
            strokeWidth="1.5"
            strokeDasharray="6,4"
          />

          {/* Area fill */}
          <path d={areaPath} fill="url(#lineGradient)" />

          {/* Main line */}
          <path
            d={linePath}
            fill="none"
            stroke="url(#strokeGradient)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Points */}
          {data.map((point, i) => (
            <circle
              key={i}
              cx={xScale(i)}
              cy={yScale(point.value)}
              r="6"
              fill="transparent"
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredPoint({ ...point, x: xScale(i), y: yScale(point.value) })}
            />
          ))}

          {/* Current point glow */}
          {data.length > 0 && (
            <>
              <circle
                cx={xScale(data.length - 1)}
                cy={yScale(currentValue)}
                r="12"
                fill={isAboveThreshold ? '#ff5252' : '#4caf50'}
                opacity="0.2"
              />
              <circle
                cx={xScale(data.length - 1)}
                cy={yScale(currentValue)}
                r="5"
                fill={isAboveThreshold ? '#ff5252' : '#4caf50'}
                stroke="#fff"
                strokeWidth="2"
              />
            </>
          )}
        </svg>

        {/* Tooltip */}
        {hoveredPoint && (
          <div style={{
            position: 'absolute',
            left: `${(hoveredPoint.x / width) * 100}%`,
            top: `${(hoveredPoint.y / height) * 100}%`,
            transform: 'translate(-50%, -120%)',
            background: 'rgba(0, 0, 0, 0.9)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            padding: '8px 12px',
            pointerEvents: 'none',
            zIndex: 10,
            minWidth: '150px'
          }}>
            <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.6)', marginBottom: '4px' }}>
              {new Date(hoveredPoint.timestamp).toLocaleTimeString()}
            </div>
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#fff', marginBottom: '2px' }}>
              Confidence: {(hoveredPoint.value * 100).toFixed(1)}%
            </div>
            {hoveredPoint.value >= alertThreshold && (
              <div style={{ fontSize: '11px', color: '#ff5252', fontWeight: '600' }}>
                ⚠️ Above Threshold
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="monitor-dashboard">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="monitor-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Command Center</h1>
          <p className="dashboard-subtitle">Real-time detection monitoring</p>
        </div>
        <div className="header-actions">
          <button className="action-btn refresh-btn" onClick={handleRefresh}>
            <RefreshCw size={18} className={isRefreshing ? 'spinning' : ''} />
          </button>
        </div>
      </div>

      {/* Detection Chart - Main Feature at Top */}
      <div className="detection-chart" style={{
        background: 'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
        borderRadius: '20px',
        padding: '28px',
        marginBottom: '28px',
        border: '1px solid rgba(255,255,255,0.08)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'rgba(76, 175, 80, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <TrendingUp size={22} style={{ color: '#4caf50' }} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Detection Activity</h3>
              <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>
                Real-time detection confidence levels
              </p>
            </div>
          </div>

          {/* Time Window Selector */}
          <div style={{
            display: 'flex',
            gap: '6px',
            background: 'rgba(0,0,0,0.2)',
            padding: '4px',
            borderRadius: '10px'
          }}>
            {TIME_WINDOWS.map(tw => (
              <button
                key={tw.hours}
                onClick={() => setTimeWindow(tw.hours)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  background: timeWindow === tw.hours ? 'rgba(76, 175, 80, 0.9)' : 'transparent',
                  color: timeWindow === tw.hours ? '#fff' : 'rgba(255,255,255,0.5)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {tw.label}
              </button>
            ))}
          </div>
        </div>

        {renderLineChart()}

        {/* Legend */}
        <div style={{
          marginTop: '20px',
          display: 'flex',
          gap: '32px',
          justifyContent: 'center',
          paddingTop: '16px',
          borderTop: '1px solid rgba(255,255,255,0.06)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '24px',
              height: '3px',
              background: 'linear-gradient(90deg, #4caf50, #81c784)',
              borderRadius: '2px'
            }}></div>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>Detection Level</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '24px',
              height: '2px',
              background: '#ff5252',
              borderRadius: '2px',
              opacity: 0.6
            }}></div>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
              Alert Threshold ({getCurrentThreshold() * 100}%)
            </span>
          </div>
        </div>
      </div>

      {/* System Health Section */}
      <div style={{ marginBottom: '28px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px', color: '#fff' }}>System Health</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>

          {/* Stability Score */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '16px',
            padding: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '20px'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: 'rgba(76, 175, 80, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4caf50'
            }}>
              <Shield size={28} />
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>System Confidence</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: '#fff' }}>
                {status?.feeds?.find(f => f.feed_id === selectedFeedId)?.stability_score
                  ? `${status.feeds.find(f => f.feed_id === selectedFeedId).stability_score}%`
                  : 'N/A'}
              </span>
            </div>
          </div>

          {/* Uptime / Active Session */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '16px',
            padding: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '20px'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: 'rgba(33, 150, 243, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2196F3'
            }}>
              <Activity size={28} />
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Active Session</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: '#fff' }}>
                {(() => {
                  const feed = status?.feeds?.find(f => f.feed_id === selectedFeedId);
                  if (!feed || !feed.start_time || feed.status?.toLowerCase() !== 'active') return 'Offline';

                  const start = new Date(feed.start_time);
                  const now = new Date();
                  const diffMins = differenceInMinutes(now, start);

                  const days = Math.floor(diffMins / 1440);
                  const hours = Math.floor((diffMins % 1440) / 60);
                  const mins = diffMins % 60;

                  let text = "";
                  if (days > 0) text += `${days}d `;
                  if (hours > 0) text += `${hours}h `;
                  text += `${mins}m`;
                  return text || "Just Started";
                })()}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Quick Stats - Active Alerts, Calls, Emails, SMS */}
      <div className="quick-stats-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        marginBottom: '28px'
      }}>
        <div className="stat-card-modern">
          <div className="stat-background alerts"></div>
          <div className="stat-icon alerts">
            <AlertTriangle size={22} />
          </div>
          <span className="stat-value">{stats?.active_alerts || 0}</span>
          <span className="stat-label">Active Alerts</span>
        </div>

        <div className="stat-card-modern">
          <div className="stat-background calls"></div>
          <div className="stat-icon calls">
            <Phone size={22} />
          </div>
          <span className="stat-value">{stats?.calls_triggered || 0}</span>
          <span className="stat-label">Calls Triggered</span>
        </div>

        <div className="stat-card-modern">
          <div className="stat-background emails"></div>
          <div className="stat-icon emails">
            <Mail size={22} />
          </div>
          <span className="stat-value">{stats?.emails_sent || 0}</span>
          <span className="stat-label">Emails Sent</span>
        </div>

        <div className="stat-card-modern">
          <div className="stat-background sms"></div>
          <div className="stat-icon sms">
            <MessageSquare size={22} />
          </div>
          <span className="stat-value">{stats?.sms_sent || 0}</span>
          <span className="stat-label">SMS Sent</span>
        </div>
      </div>

      {/* Active Feeds - Removed as it is now global */}
    </div>
  );
};

export default MonitorDashboard;
