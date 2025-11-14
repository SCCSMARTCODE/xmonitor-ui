import React, { useState, useEffect } from 'react';
import { Camera, Maximize2, Play, Pause, Volume2, ZoomIn, Video, Grid3x3 } from 'lucide-react';
import { cameraZones, detections } from '../../data/monitorData';
import { formatDistanceToNow } from 'date-fns';
import './LiveMonitor.css';

const LiveMonitor = () => {
  const [isStreaming, setIsStreaming] = useState(true);
  const [selectedZone, setSelectedZone] = useState(1);
  const [viewMode, setViewMode] = useState('single'); // 'single' or 'grid'
  const [fps, setFps] = useState(30);
  const [currentDetections, setCurrentDetections] = useState(detections);

  useEffect(() => {
    if (isStreaming) {
      const interval = setInterval(() => {
        setFps(Math.floor(Math.random() * 5) + 28);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isStreaming]);

  const activeZone = cameraZones.find(z => z.id === selectedZone);

  return (
    <div className="live-monitor">
      {/* Zone Selector */}
      <div className="zone-selector">
        {cameraZones.map(zone => (
          <button
            key={zone.id}
            className={`zone-btn ${selectedZone === zone.id ? 'active' : ''} ${zone.status === 'inactive' ? 'inactive' : ''}`}
            onClick={() => setSelectedZone(zone.id)}
          >
            <span className="zone-name">{zone.name}</span>
            <span className={`zone-status ${zone.status}`}>
              {zone.status === 'active' ? '●' : '○'}
            </span>
          </button>
        ))}
      </div>

      {/* Video Container */}
      <div className="monitor-video-container">
        {viewMode === 'single' ? (
          <div className="video-feed">
            <div className="video-placeholder">
              <Camera size={48} />
              <p>Camera Feed - {activeZone?.name}</p>
              <span className="feed-status">
                {isStreaming ? '● STREAMING' : '○ PAUSED'}
              </span>
            </div>

            {/* AI Detection Overlays */}
            {isStreaming && currentDetections.map((detection) => (
              <div
                key={detection.id}
                className="detection-box"
                style={{
                  top: `${detection.y}%`,
                  left: `${detection.x}%`,
                }}
              >
                <div className="detection-label">
                  {detection.type} - {Math.round(detection.confidence * 100)}%
                </div>
              </div>
            ))}

            {/* Status Overlay */}
            <div className="video-status-overlay">
              <div className="status-left">
                <span className="fps-indicator">{fps} FPS</span>
                <span className="latency-indicator">23ms</span>
              </div>
              <div className="status-right">
                <span className="confidence-indicator">
                  AI: 94%
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="video-grid">
            {cameraZones.map(zone => (
              <div key={zone.id} className={`grid-item ${zone.status}`}>
                <div className="grid-placeholder">
                  <Camera size={24} />
                  <p>{zone.name}</p>
                  <span className="grid-fps">{zone.fps} FPS</span>
                </div>
                {zone.detections > 0 && (
                  <span className="grid-badge">{zone.detections}</span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Control Bar */}
        <div className="video-controls">
          <button
            className="control-btn primary"
            onClick={() => setIsStreaming(!isStreaming)}
          >
            {isStreaming ? <Pause size={20} /> : <Play size={20} />}
            <span>{isStreaming ? 'Pause' : 'Stream'}</span>
          </button>

          <button className="control-btn">
            <Camera size={20} />
            <span>Snap</span>
          </button>

          <button className="control-btn">
            <Video size={20} />
            <span>Record</span>
          </button>

          <button
            className="control-btn"
            onClick={() => setViewMode(viewMode === 'single' ? 'grid' : 'single')}
          >
            <Grid3x3 size={20} />
            <span>Grid</span>
          </button>

          <button className="control-btn icon-only">
            <ZoomIn size={20} />
          </button>

          <button className="control-btn icon-only">
            <Maximize2 size={20} />
          </button>
        </div>
      </div>

      {/* Zone Info */}
      <div className="zone-info-section">
        <h3 className="section-title">Zone Information</h3>
        <div className="zone-info-card">
          <div className="info-row">
            <span className="info-label">Active Zone</span>
            <span className="info-value">{activeZone?.name}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Status</span>
            <span className={`info-badge ${activeZone?.status}`}>
              {activeZone?.status}
            </span>
          </div>
          <div className="info-row">
            <span className="info-label">Frame Rate</span>
            <span className="info-value">{activeZone?.fps} FPS</span>
          </div>
          <div className="info-row">
            <span className="info-label">Detections</span>
            <span className="info-value">{activeZone?.detections}</span>
          </div>
        </div>
      </div>

      {/* Recent Detections */}
      <div className="detections-section">
        <h3 className="section-title">Recent Detections</h3>
        <div className="detections-list">
          {currentDetections.map((detection) => (
            <div key={detection.id} className="detection-card">
              <div className="detection-header">
                <div className="detection-type-badge">{detection.type}</div>
                <div className="detection-zone">{detection.zone}</div>
              </div>
              <div className="detection-info">
                <div className="confidence-bar">
                  <div
                    className="confidence-fill"
                    style={{ width: `${detection.confidence * 100}%` }}
                  ></div>
                </div>
                <span className="confidence-text">
                  {Math.round(detection.confidence * 100)}% confident
                </span>
              </div>
              <div className="detection-time">
                {formatDistanceToNow(detection.timestamp, { addSuffix: true })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LiveMonitor;
