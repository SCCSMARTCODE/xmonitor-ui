import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, X, Share2, Image as ImageIcon, Clock, MapPin, Zap, AlertCircle as AlertCircleIcon, Filter } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { useOutletContext } from 'react-router-dom';
import { useFeed } from '../../context/FeedContext';
import { alertsAPI } from '../../services/api';
import './Alerts.css';

const Alerts = () => {
  const { addToast } = useOutletContext();
  const { selectedFeedId } = useFeed();
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [alertList, setAlertList] = useState([]);
  const [filter, setFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [currentVideo, setCurrentVideo] = useState(null);

  const fetchAlerts = async () => {
    try {
      const params = {};
      if (filter !== 'all') params.status = filter;
      if (severityFilter !== 'all') params.severity = severityFilter;
      if (selectedFeedId) params.feed_id = selectedFeedId;

      const response = await alertsAPI.list(params);
      setAlertList(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
      addToast('Failed to load alerts', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [filter, severityFilter, selectedFeedId]);

  const getAlertIcon = (severity) => {
    switch (severity) {
      case 'critical':
        return { icon: AlertTriangle, color: '#F44336' };
      case 'high':
        return { icon: AlertTriangle, color: '#FF9800' };
      case 'medium':
        return { icon: AlertCircle, color: '#FFC107' };
      case 'low':
        return { icon: CheckCircle, color: '#4CAF50' };
      default:
        return { icon: AlertTriangle, color: '#64748B' };
    }
  };

  const resolveAlert = async (alertId) => {
    try {
      await alertsAPI.resolve(alertId, {
        status: 'resolved',
        resolution_notes: 'Resolved from monitor UI'
      });

      setAlertList(prev =>
        prev.map(alert =>
          alert.id === alertId ? { ...alert, status: 'resolved' } : alert
        )
      );
      setSelectedAlert(null);
      addToast('Alert marked as resolved', 'success');
    } catch (error) {
      addToast('Failed to resolve alert', 'error');
    }
  };

  const shareAlert = (alert) => {
    const text = `Alert: ${alert.title}\nSeverity: ${alert.severity}\nTime: ${format(new Date(alert.created_at), 'PPpp')}`;
    navigator.clipboard.writeText(text);
    addToast('Alert details copied to clipboard', 'info');
  };

  const filteredAlerts = alertList;
  const activeAlerts = alertList.filter(a => a.status === 'active');
  const resolvedAlerts = alertList.filter(a => a.status === 'resolved');

  const playVideoClip = (alert) => {
    setCurrentVideo(alert);
    setShowVideoModal(true);
  };

  if (loading) {
    return (
      <div className="alerts-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading alerts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="alerts-page">
      <div className="alerts-header">
        <div>
          <h1>Alerts</h1>
          <p className="alerts-subtitle">Monitor and manage system alerts</p>
        </div>
        <div className="filter-controls">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="resolved">Resolved</option>
          </select>
          <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} className="filter-select">
            <option value="all">All Severity</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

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
      </div>

      <div className="alerts-list-container">
        {filteredAlerts.length === 0 ? (
          <div className="empty-state">No alerts found</div>
        ) : (
          filteredAlerts.map((alert) => {
            const iconData = getAlertIcon(alert.severity);
            const Icon = iconData.icon;

            return (
              <div
                key={alert.id}
                className={`alert-item ${alert.severity} ${alert.status}`}
                onClick={() => setSelectedAlert(alert)}
              >
                <div className="alert-icon" style={{ background: iconData.color }}>
                  <Icon size={20} />
                </div>

                <div className="alert-content">
                  <div className="alert-header-row">
                    <h3 className="alert-title">{alert.title}</h3>
                    <span className="alert-time">
                      {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="alert-description">{alert.description}</p>

                  <div className="alert-footer">
                    <div className="alert-badges">
                      <span className={`alert-badge severity-${alert.severity}`}>
                        {alert.severity}
                      </span>
                      <span className={`alert-badge status-${alert.status}`}>
                        {alert.status}
                      </span>
                    </div>

                    {alert.ai_analysis && (
                      <div className="alert-stats">
                        <Zap size={14} />
                        <span>{(alert.ai_analysis.confidence_score * 100).toFixed(0)}% confidence</span>
                      </div>
                    )}
                  </div>
                </div>

                {alert.video_url && (
                  <button
                    className="play-evidence-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      playVideoClip(alert);
                    }}
                  >
                    <ImageIcon size={18} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div className="modal-overlay" onClick={() => setSelectedAlert(null)}>
          <div className="modal-content alert-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Alert Details</h2>
              <button className="close-btn" onClick={() => setSelectedAlert(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="alert-detail-body">
              <div className="detail-section">
                <h3>{selectedAlert.title}</h3>
                <p className="detail-description">{selectedAlert.description}</p>

                <div className="detail-meta">
                  <div className="meta-item">
                    <Clock size={16} />
                    <span>{format(new Date(selectedAlert.created_at), 'PPpp')}</span>
                  </div>
                  <div className="meta-item">
                    <Zap size={16} />
                    <span className={`severity-badge ${selectedAlert.severity}`}>
                      {selectedAlert.severity} severity
                    </span>
                  </div>
                </div>
              </div>

              {selectedAlert.ai_analysis && (
                <div className="detail-section ai-analysis">
                  <h4>AI Analysis</h4>
                  <div className="analysis-grid">
                    <div className="analysis-item">
                      <span className="analysis-label">Confidence</span>
                      <span className="analysis-value">
                        {(selectedAlert.ai_analysis.confidence_score * 100).toFixed(1)}%
                      </span>
                    </div>
                    {selectedAlert.ai_analysis.detected_objects?.length > 0 && (
                      <div className="analysis-item">
                        <span className="analysis-label">Detected Objects</span>
                        <span className="analysis-value">
                          {selectedAlert.ai_analysis.detected_objects.join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                  {selectedAlert.ai_analysis.scene_description && (
                    <p className="scene-description">{selectedAlert.ai_analysis.scene_description}</p>
                  )}
                </div>
              )}

              <div className="detail-actions">
                {selectedAlert.status === 'active' && (
                  <button
                    className="btn-primary"
                    onClick={() => resolveAlert(selectedAlert.id)}
                  >
                    <CheckCircle size={18} />
                    Resolve Alert
                  </button>
                )}
                <button className="btn-secondary" onClick={() => shareAlert(selectedAlert)}>
                  <Share2 size={18} />
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Modal */}
      {showVideoModal && currentVideo && (
        <div className="modal-overlay" onClick={() => setShowVideoModal(false)}>
          <div className="modal-content video-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setShowVideoModal(false)}>
              <X size={20} />
            </button>
            <video controls autoPlay src={currentVideo.video_url} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Alerts;
