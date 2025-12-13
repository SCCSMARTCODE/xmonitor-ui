import React, { useState, useEffect } from 'react';
import { Filter, Download, TrendingUp, Clock, Activity, CheckCircle, AlertCircle, Search } from 'lucide-react';
import { format } from 'date-fns';
import { useOutletContext } from 'react-router-dom';
import { logsAPI, analyticsAPI } from '../../services/api';
import './Logs.css';

const Logs = () => {
  const { addToast } = useOutletContext();
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedSource, setSelectedSource] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [logsList, setLogsList] = useState([]);
  const [performance, setPerformance] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const params = { limit: 100 };
      if (selectedLevel !== 'all') params.level = selectedLevel;
      if (selectedSource !== 'all') params.source = selectedSource;
      if (searchTerm) params.search = searchTerm;

      const [logsRes, perfRes] = await Promise.all([
        logsAPI.list(params),
        analyticsAPI.performance(24)
      ]);

      setLogsList(logsRes.data);
      setPerformance(perfRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch logs:', error);
      addToast('Failed to load logs', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [selectedLevel, selectedSource, searchTerm]);

  const getLevelIcon = (level) => {
    switch (level?.toLowerCase()) {
      case 'info':
        return { icon: Activity, color: '#2196F3' };
      case 'warning':
        return { icon: AlertCircle, color: '#FF9800' };
      case 'success':
      case 'debug':
        return { icon: CheckCircle, color: '#4CAF50' };
      case 'error':
      case 'critical':
        return { icon: AlertCircle, color: '#F44336' };
      default:
        return { icon: Activity, color: '#64748B' };
    }
  };

  const handleExport = async (format) => {
    try {
      const response = await logsAPI.export(format, {
        level: selectedLevel !== 'all' ? selectedLevel : undefined,
        source: selectedSource !== 'all' ? selectedSource : undefined,
        search: searchTerm || undefined,
      });

      const blob = new Blob([response.data], {
        type: format === 'json' ? 'application/json' : 'text/csv'
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `logs-${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      addToast(`Logs exported as ${format.toUpperCase()}`, 'success');
    } catch (error) {
      addToast('Failed to export logs', 'error');
    }
  };

  if (loading) {
    return (
      <div className="logs-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="logs-page">
      <div className="logs-header">
        <div>
          <h1>System Logs</h1>
          <p className="logs-subtitle">Track system events and performance</p>
        </div>
        <div className="export-buttons">
          <button className="export-btn" onClick={() => handleExport('json')}>
            <Download size={16} />
            <span>JSON</span>
          </button>
          <button className="export-btn" onClick={() => handleExport('csv')}>
            <Download size={16} />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Performance Metrics */}
      {performance && (
        <div className="performance-section">
          <h3 className="section-title">Performance Overview</h3>
          <div className="metrics-grid-modern">
            <div className="metric-card-modern">
              <div className="metric-icon-modern" style={{ background: 'rgba(33, 150, 243, 0.15)', color: '#2196F3' }}>
                <Activity size={20} />
              </div>
              <div className="metric-content-modern">
                <div className="metric-value-modern">{performance.avg_cpu_usage?.toFixed(1)}%</div>
                <div className="metric-label-modern">Avg CPU</div>
              </div>
            </div>

            <div className="metric-card-modern">
              <div className="metric-icon-modern" style={{ background: 'rgba(76, 175, 80, 0.15)', color: '#4CAF50' }}>
                <TrendingUp size={20} />
              </div>
              <div className="metric-content-modern">
                <div className="metric-value-modern">{performance.avg_memory_usage?.toFixed(1)}%</div>
                <div className="metric-label-modern">Avg Memory</div>
              </div>
            </div>

            <div className="metric-card-modern">
              <div className="metric-icon-modern" style={{ background: 'rgba(255, 152, 0, 0.15)', color: '#FF9800' }}>
                <Clock size={20} />
              </div>
              <div className="metric-content-modern">
                <div className="metric-value-modern">{performance.total_frames_processed}</div>
                <div className="metric-label-modern">Frames</div>
              </div>
            </div>

            <div className="metric-card-modern">
              <div className="metric-icon-modern" style={{ background: 'rgba(156, 39, 176, 0.15)', color: '#9C27B0' }}>
                <CheckCircle size={20} />
              </div>
              <div className="metric-content-modern">
                <div className="metric-value-modern">{performance.total_detections}</div>
                <div className="metric-label-modern">Detections</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="search-section">
        <div className="search-box-logs">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Filters */}
      <div className="logs-controls">
        <div className="filter-group">
          <label>Level:</label>
          <div className="filter-chips-logs">
            {['all', 'debug', 'info', 'warning', 'error', 'critical'].map(level => (
              <button
                key={level}
                className={`filter-chip-log ${selectedLevel === level ? 'active' : ''}`}
                onClick={() => setSelectedLevel(level)}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <label>Source:</label>
          <div className="filter-chips-logs">
            {['all', 'api', 'agent', 'system', 'user'].map(source => (
              <button
                key={source}
                className={`filter-chip-log ${selectedSource === source ? 'active' : ''}`}
                onClick={() => setSelectedSource(source)}
              >
                {source.charAt(0).toUpperCase() + source.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="logs-section">
        <h3 className="section-title">Event Timeline ({logsList.length})</h3>
        <div className="logs-timeline">
          {logsList.length === 0 ? (
            <div className="empty-state">No logs found</div>
          ) : (
            logsList.map((log, index) => {
              const { icon: Icon, color } = getLevelIcon(log.level);
              return (
                <div key={log.id} className="log-item-modern">
                  <div className="log-time-marker">
                    <div className="time-dot-modern" style={{ borderColor: color, backgroundColor: color }}></div>
                    {index !== logsList.length - 1 && <div className="time-line-modern"></div>}
                  </div>
                  <div className="log-card-modern">
                    <div className="log-header-modern">
                      <div className="log-icon-modern" style={{ background: `${color}20`, color }}>
                        <Icon size={18} />
                      </div>
                      <div className="log-info-modern">
                        <div className="log-message-modern">{log.message}</div>
                        <div className="log-timestamp-modern">
                          {format(new Date(log.created_at), 'HH:mm:ss')} • {format(new Date(log.created_at), 'MMM dd, yyyy')}
                        </div>
                      </div>
                      <span className={`log-level-badge ${log.level?.toLowerCase()}`}>
                        {log.level}
                      </span>
                    </div>
                    {log.details && (
                      <div className="log-details-modern">
                        {log.details}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Logs;
