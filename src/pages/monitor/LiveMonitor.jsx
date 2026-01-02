import React, { useState, useEffect } from 'react';
import { Play, Pause, Video, Activity, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { feedsAPI, analyticsAPI } from '../../services/api';
import './LiveMonitor.css';

const LiveMonitor = () => {
  const [feeds, setFeeds] = useState([]);
  const [detections, setDetections] = useState([]);
  const [trends, setTrends] = useState({ hourly_detections: [] });
  const [selectedFeed, setSelectedFeed] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [timeRange, setTimeRange] = useState(24); // Default to 24 hours

  // Poll feeds to keep status updated
  useEffect(() => {
    const fetchFeeds = async () => {
      try {
        const feedsRes = await feedsAPI.list();
        const feedsList = feedsRes.data || [];
        setFeeds(feedsList);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch feeds:', error);
        setLoading(false);
      }
    };

    fetchFeeds();
    const interval = setInterval(fetchFeeds, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  // Set initial selected feed
  useEffect(() => {
    if (!selectedFeed && feeds.length > 0) {
      const activeFeed = feeds.find(f => f.status === 'Active') || feeds[0];
      if (activeFeed) {
        setSelectedFeed(activeFeed.id);
      }
    }
  }, [feeds, selectedFeed]);

  // Fetch detections and trends when selected feed changes
  useEffect(() => {
    if (!selectedFeed) return;

    const fetchAnalytics = async () => {
      try {
        const [detectionsRes, trendsRes] = await Promise.all([
          analyticsAPI.detections({ skip: 0, limit: 1, feed_id: selectedFeed }),
          analyticsAPI.trends(timeRange, selectedFeed) // Use selected time range
        ]);
        setDetections(detectionsRes.data || []);
        setTrends(trendsRes.data || { hourly_detections: [] });
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      }
    };

    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 5000); // Poll every 5s for "live" feel
    return () => clearInterval(interval);
  }, [selectedFeed, timeRange]);

  const activeFeed = feeds.find(f => f.id === selectedFeed);
  const latestDetection = detections[0];

  const getStreamUrl = (feedUrl) => {
    if (!feedUrl) return null;
    try {
      // Replace rtmp with http and port with 8889
      const url = new URL(feedUrl);
      url.protocol = 'http:';
      url.port = '8889';
      // Ensure path ends with / if it doesn't (based on example http://localhost:8889/mystream/)
      if (!url.pathname.endsWith('/')) {
        url.pathname += '/';
      }
      return url.toString();
    } catch (e) {
      console.error('Invalid feed URL:', feedUrl);
      return null;
    }
  };

  // Determine status color based on latest detection
  const getStatusColor = () => {
    if (!latestDetection) return '#4caf50'; // Default green
    const type = latestDetection.detection_type?.toLowerCase();
    if (type === 'critical' || type === 'high') return '#ff5252';
    if (type === 'medium') return '#ffa726';
    return '#4caf50';
  };

  const getStatusIcon = () => {
    if (!latestDetection) return <CheckCircle size={24} />;
    const type = latestDetection.detection_type?.toLowerCase();
    if (type === 'critical' || type === 'high') return <AlertTriangle size={24} />;
    if (type === 'medium') return <Activity size={24} />;
    return <CheckCircle size={24} />;
  };

  // Render mini sparkline chart
  const renderSparkline = () => {
    const data = trends.hourly_detections || [];
    if (data.length < 2) return null;

    const width = 300;
    const height = 60;
    const padding = 5;
    
    const maxValue = 1;
    const minValue = 0;

    const xScale = (i) => padding + (i / (data.length - 1)) * (width - 2 * padding);
    const yScale = (v) => height - padding - ((v - minValue) / (maxValue - minValue)) * (height - 2 * padding);

    const linePath = data.map((point, i) => {
      const x = xScale(i);
      const y = yScale(point.value);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <path
          d={linePath}
          fill="none"
          stroke={getStatusColor()}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {/* Gradient fill under line */}
        <path
          d={`${linePath} L ${xScale(data.length - 1)} ${height} L ${xScale(0)} ${height} Z`}
          fill={getStatusColor()}
          fillOpacity="0.1"
        />
      </svg>
    );
  };

  if (loading) {
    return (
      <div className="live-monitor">
        <div className="loading-state" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <div className="spinner"></div>
          <p style={{ marginLeft: '12px' }}>Loading feeds...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="live-monitor">
      {/* Zone Selector */}
      <div className="zone-selector">
        {feeds.length === 0 ? (
          <div style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.5)' }}>
            No camera feeds configured. Add feeds in Settings.
          </div>
        ) : (
          feeds.map(feed => (
            <button
              key={feed.id}
              className={`zone-btn ${selectedFeed === feed.id ? 'active' : ''} ${feed.status !== 'Active' ? 'inactive' : ''}`}
              onClick={() => setSelectedFeed(feed.id)}
            >
              <span className="zone-name">{feed.name}</span>
              <span className={`zone-status ${feed.status === 'Active' ? 'active' : 'inactive'}`}>
                {feed.status === 'Active' ? '●' : '○'}
              </span>
            </button>
          ))
        )}
      </div>

      {/* Main Content Area */}
      <div className="monitor-main-content" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Video Container */}
        <div className="monitor-video-container" style={{ position: 'relative', overflow: 'hidden' }}>
          <div className="video-feed">
            {activeFeed && activeFeed.feed_url && isPlaying ? (
              <iframe
                src={getStreamUrl(activeFeed.feed_url)}
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  borderRadius: '12px',
                  background: '#000'
                }}
                title={`Stream for ${activeFeed.name}`}
                allow="autoplay; fullscreen"
              />
            ) : (
              <div className="video-placeholder" style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, rgba(30,30,40,0.9) 0%, rgba(20,20,30,0.95) 100%)',
                borderRadius: '12px',
                padding: '40px'
              }}>
                <Video size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
                <p style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>
                  {isPlaying ? 'No Feed Selected' : 'Stream Paused'}
                </p>
                <span className="feed-status" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  {isPlaying ? 'Select a camera feed to view stream' : 'Click play to resume'}
                </span>
              </div>
            )}
          </div>

          {/* Stream Control Overlay */}
          <div style={{
            position: 'absolute',
            bottom: '20px',
            right: '20px',
            zIndex: 10
          }}>
            <button 
              className="control-btn primary"
              onClick={() => setIsPlaying(!isPlaying)}
              style={{ 
                background: isPlaying ? 'rgba(255, 82, 82, 0.9)' : 'rgba(76, 175, 80, 0.9)',
                border: 'none',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
              }}
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              <span>{isPlaying ? 'Stop Stream' : 'Start Stream'}</span>
            </button>
          </div>
        </div>

        {/* Live Analytics Panel */}
        <div className="live-analytics-panel" style={{
          background: 'rgba(255, 255, 255, 0.03)',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'grid',
          gridTemplateColumns: '1fr 1.5fr',
          gap: '24px',
          alignItems: 'center'
        }}>
          {/* Status & Message */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: `${getStatusColor()}20`,
                color: getStatusColor(),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 0 20px ${getStatusColor()}15`
              }}>
                {getStatusIcon()}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: '#fff' }}>
                  {latestDetection ? 'Analysis Active' : 'System Ready'}
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: getStatusColor(), fontWeight: 500 }}>
                  {latestDetection?.detection_type?.toUpperCase() || 'NORMAL'} STATUS
                </p>
              </div>
            </div>
            
            <div style={{
              background: 'rgba(0,0,0,0.2)',
              padding: '16px',
              borderRadius: '12px',
              borderLeft: `4px solid ${getStatusColor()}`
            }}>
              <p style={{ margin: 0, fontSize: '15px', lineHeight: '1.5', color: 'rgba(255,255,255,0.9)' }}>
                {latestDetection?.description || "Waiting for detection data..."}
              </p>
              {latestDetection?.context_tags && latestDetection.context_tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
                  {latestDetection.context_tags.map((tag, i) => (
                    <span key={i} style={{
                      fontSize: '11px',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      background: `${getStatusColor()}15`,
                      color: getStatusColor(),
                      border: `1px solid ${getStatusColor()}30`,
                      fontWeight: 600,
                      letterSpacing: '0.5px'
                    }}>
                      #{tag.toUpperCase()}
                    </span>
                  ))}
                </div>
              )}
              {latestDetection && (
                <p style={{ margin: '8px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                  Last updated {formatDistanceToNow(new Date(latestDetection.timestamp), { addSuffix: true })}
                </p>
              )}
            </div>
          </div>

          {/* Live Chart */}
          <div style={{ 
            height: '100%', 
            minHeight: '120px',
            background: 'rgba(0,0,0,0.2)', 
            borderRadius: '12px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <TrendingUp size={14} />
                  Activity Tracking
                </span>
                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.1)', borderRadius: '6px', padding: '2px' }}>
                  {[1, 6, 24].map(h => (
                    <button
                      key={h}
                      onClick={() => setTimeRange(h)}
                      style={{
                        background: timeRange === h ? 'rgba(255,255,255,0.2)' : 'transparent',
                        border: 'none',
                        color: timeRange === h ? '#fff' : 'rgba(255,255,255,0.5)',
                        fontSize: '10px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      {h}H
                    </button>
                  ))}
                </div>
              </div>
              <span style={{ fontSize: '13px', fontWeight: 600, color: getStatusColor() }}>
                {latestDetection ? `${Math.round(latestDetection.confidence * 100)}%` : '0%'}
              </span>
            </div>
            <div style={{ flex: 1, width: '100%' }}>
              {renderSparkline()}
            </div>
          </div>
        </div>

        {/* Feed Info (Moved Down) */}
        <div className="zone-info-section">
          <h3 className="section-title">Feed Information</h3>
          {activeFeed ? (
            <div className="zone-info-card">
              <div className="info-row">
                <span className="info-label">Selected Feed</span>
                <span className="info-value">{activeFeed.name}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Status</span>
                <span className={`info-badge ${activeFeed.status === 'Active' ? 'active' : 'inactive'}`}>
                  {activeFeed.status}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">Location</span>
                <span className="info-value">{activeFeed.location || 'Not specified'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Type</span>
                <span className="info-value">{activeFeed.feed_type || 'General'}</span>
              </div>
            </div>
          ) : (
            <div className="zone-info-card" style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
              Select a feed to view information
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveMonitor;

