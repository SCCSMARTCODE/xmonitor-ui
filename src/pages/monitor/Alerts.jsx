import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, X, Share2, Image as ImageIcon, Clock, MapPin, Zap, AlertCircle } from 'lucide-react';
import { alerts } from '../../data/monitorData';
import { formatDistanceToNow, format } from 'date-fns';
import { useOutletContext } from 'react-router-dom';
import './Alerts.css';

const Alerts = () => {
  const { addToast } = useOutletContext();
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [alertList, setAlertList] = useState(alerts);
  const [filter, setFilter] = useState('all');
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [currentVideo, setCurrentVideo] = useState(null);

  const getAlertIcon = (type) => {
    switch (type) {
      case 'critical':
        return { icon: AlertTriangle, color: '#F44336' };
      case 'warning':
        return { icon: AlertTriangle, color: '#FF9800' };
      case 'resolved':
        return { icon: CheckCircle, color: '#4CAF50' };
      default:
        return { icon: AlertTriangle, color: '#64748B' };
    }
  };

  const resolveAlert = (alertId) => {
    setAlertList(prev =>
      prev.map(alert =>
        alert.id === alertId ? { ...alert, status: 'resolved', type: 'resolved' } : alert
      )
    );
    setSelectedAlert(null);
    addToast('Alert marked as resolved', 'success');
  };

  const shareAlert = (alert) => {
    addToast('Alert details copied to clipboard', 'info');
  };

  const filteredAlerts = alertList.filter(alert => {
    if (filter === 'all') return true;
    return alert.status === filter;
  });

  const activeAlerts = filteredAlerts.filter(a => a.status === 'active');
  const resolvedAlerts = filteredAlerts.filter(a => a.status === 'resolved');

  const playVideoClip = (alert) => {
    setCurrentVideo(alert);
    setShowVideoModal(true);
  };

  return (
    <div className="alerts-page">
      {/* Header */}
      <div className="alerts-header">
        <div>
          <h1>Alerts</h1>
          <p className="alerts-subtitle">Monitor and manage system alerts</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="alerts-summary-grid">
        <div className="summary-card critical">
          <div className="summary-icon">
            <AlertTriangle size={20} />
          </div>
          <div className="summary-content">
            <div className="summary-value">{activeAlerts.length}</div>
            <div className="summary-label">Active</div>
          </div>
        </div>

        <div className="summary-card resolved">
          <div className="summary-icon">
            <CheckCircle size={20} />
          </div>
          <div className="summary-content">
            <div className="summary-value">{resolvedAlerts.length}</div>
            <div className="summary-label">Resolved</div>
          </div>
        </div>

        <div className="summary-card info">
          <div className="summary-icon">
            <Clock size={20} />
          </div>
          <div className="summary-content">
            <div className="summary-value">1.2s</div>
            <div className="summary-label">Avg Response</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button
          className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({alertList.length})
        </button>
        <button
          className={`filter-tab ${filter === 'active' ? 'active' : ''}`}
          onClick={() => setFilter('active')}
        >
          Active ({activeAlerts.length})
        </button>
        <button
          className={`filter-tab ${filter === 'resolved' ? 'active' : ''}`}
          onClick={() => setFilter('resolved')}
        >
          Resolved ({resolvedAlerts.length})
        </button>
      </div>

      {/* Alerts List */}
      {filteredAlerts.length > 0 ? (
        <div className="alerts-list">
          {filteredAlerts.map((alert) => {
            const { icon: Icon, color } = getAlertIcon(alert.type);
            const isExpanded = selectedAlert?.id === alert.id;

            return (
              <div
                key={alert.id}
                className={`alert-card-modern ${alert.type} ${isExpanded ? 'expanded' : ''}`}
              >
                <div className="alert-main" onClick={() => setSelectedAlert(isExpanded ? null : alert)}>
                  <div className="alert-indicator" style={{ backgroundColor: color }}></div>
                  
                  <div className="alert-icon-modern" style={{ backgroundColor: `${color}20`, color }}>
                    <Icon size={22} />
                  </div>

                  <div className="alert-content-modern">
                    <div className="alert-header-row">
                      <h4 className="alert-title-modern">{alert.title}</h4>
                      <span className="alert-id-badge">{alert.id}</span>
                    </div>

                    <div className="alert-meta-row">
                      <div className="meta-item">
                        <MapPin size={14} />
                        <span>{alert.location}</span>
                      </div>
                      <div className="meta-item">
                        <Clock size={14} />
                        <span>{formatDistanceToNow(alert.timestamp, { addSuffix: true })}</span>
                      </div>
                    </div>

                    {alert.description && (
                      <p className="alert-description">{alert.description}</p>
                    )}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="alert-details-modern">
                    {/* AI Analysis Section */}
                    {alert.aiAnalysis && (
                      <div className="ai-analysis-section">
                        <div className="analysis-header">
                          <Zap size={16} />
                          <h5>AI Analysis</h5>
                        </div>
                        <div className="analysis-content">
                          <div className="analysis-item">
                            <span className="analysis-label">Detected:</span>
                            <span className="analysis-value">{alert.aiAnalysis.detected}</span>
                          </div>
                          <div className="analysis-item">
                            <span className="analysis-label">Reasoning:</span>
                            <span className="analysis-value">{alert.aiAnalysis.reasoning}</span>
                          </div>
                          <div className="analysis-item">
                            <span className="analysis-label">Threat Level:</span>
                            <span className={`threat-badge ${alert.aiAnalysis.threatLevel.toLowerCase()}`}>
                              {alert.aiAnalysis.threatLevel}
                            </span>
                          </div>
                          <div className="analysis-item">
                            <span className="analysis-label">Objects:</span>
                            <div className="objects-list">
                              {alert.aiAnalysis.objectsDetected.map((obj, idx) => (
                                <span key={idx} className="object-tag">{obj}</span>
                              ))}
                            </div>
                          </div>
                          <div className="analysis-item">
                            <span className="analysis-label">Behavior:</span>
                            <span className="analysis-value">{alert.aiAnalysis.behavior}</span>
                          </div>
                          <div className="analysis-recommendation">
                            <AlertCircle size={14} />
                            <span>{alert.aiAnalysis.recommendation}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="details-grid">
                      <div className="detail-item">
                        <div className="detail-label">
                          <Zap size={14} />
                          Response Time
                        </div>
                        <div className="detail-value success">{alert.responseTime}s</div>
                      </div>

                      <div className="detail-item">
                        <div className="detail-label">
                          <AlertTriangle size={14} />
                          Confidence
                        </div>
                        <div className="detail-value">{alert.confidence}%</div>
                      </div>

                      <div className="detail-item">
                        <div className="detail-label">
                          <Clock size={14} />
                          Timestamp
                        </div>
                        <div className="detail-value">{format(alert.timestamp, 'HH:mm:ss')}</div>
                      </div>
                    </div>

                    <div className="detail-section">
                      <div className="detail-section-label">Actions Taken</div>
                      <div className="actions-tags">
                        {alert.actions.map((action, idx) => (
                          <span key={idx} className="action-tag">{action}</span>
                        ))}
                      </div>
                    </div>

                    {/* Video Clip Button */}
                    {alert.videoClip && (
                      <button 
                        className="video-clip-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          playVideoClip(alert);
                        }}
                      >
                        <ImageIcon size={16} />
                        <span>View Evidence Clip ({alert.clipDuration}s)</span>
                      </button>
                    )}

                    {alert.snapshot && !alert.videoClip && (
                      <button className="snapshot-btn-modern">
                        <ImageIcon size={16} />
                        View Evidence Snapshot
                      </button>
                    )}

                    {alert.status === 'active' && (
                      <div className="alert-action-buttons">
                        <button
                          className="action-button resolve"
                          onClick={(e) => {
                            e.stopPropagation();
                            resolveAlert(alert.id);
                          }}
                        >
                          <CheckCircle size={18} />
                          <span>Mark Resolved</span>
                        </button>
                        <button
                          className="action-button share"
                          onClick={(e) => {
                            e.stopPropagation();
                            shareAlert(alert);
                          }}
                        >
                          <Share2 size={18} />
                          <span>Share</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <CheckCircle size={64} />
          <h3>All Clear</h3>
          <p>No {filter !== 'all' ? filter : ''} alerts at this time</p>
        </div>
      )}

      {/* Video Modal */}
      {showVideoModal && currentVideo && (
        <div className="video-modal-overlay" onClick={() => setShowVideoModal(false)}>
          <div className="video-modal" onClick={(e) => e.stopPropagation()}>
            <div className="video-modal-header">
              <h3>{currentVideo.title}</h3>
              <button className="close-modal-btn" onClick={() => setShowVideoModal(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="video-player">
              <div className="video-placeholder">
                <ImageIcon size={48} />
                <p>Video Clip Evidence</p>
                <span>{currentVideo.clipDuration} seconds</span>
              </div>
            </div>
            <div className="video-modal-footer">
              <p>{currentVideo.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Alerts;
