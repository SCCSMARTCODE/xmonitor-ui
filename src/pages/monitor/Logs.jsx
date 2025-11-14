import React, { useState } from 'react';
import { Filter, Download, TrendingUp, Clock, Activity, CheckCircle, AlertCircle, Search } from 'lucide-react';
import { logs, performanceMetrics } from '../../data/monitorData';
import { format } from 'date-fns';
import { useOutletContext } from 'react-router-dom';
import './Logs.css';

const Logs = () => {
  const { addToast } = useOutletContext();
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [logsList] = useState(logs);

  const getLevelIcon = (level) => {
    switch (level) {
      case 'info':
        return { icon: Activity, color: '#2196F3' };
      case 'warning':
        return { icon: AlertCircle, color: '#FF9800' };
      case 'success':
        return { icon: CheckCircle, color: '#4CAF50' };
      case 'error':
        return { icon: AlertCircle, color: '#F44336' };
      default:
        return { icon: Activity, color: '#64748B' };
    }
  };

  const filteredLogs = logsList.filter(log => {
    const matchesLevel = selectedLevel === 'all' || log.level === selectedLevel;
    const matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.details.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesLevel && matchesSearch;
  });

  const handleExport = () => {
    addToast('Logs exported successfully', 'success');
  };

  return (
    <div className="logs-page">
      {/* Header */}
      <div className="logs-header">
        <div>
          <h1>System Logs</h1>
          <p className="logs-subtitle">Track system events and performance</p>
        </div>
        <button className="export-btn" onClick={handleExport}>
          <Download size={16} />
          <span>Export</span>
        </button>
      </div>

      {/* Performance Metrics */}
      <div className="performance-section">
        <h3 className="section-title">Performance Overview</h3>
        <div className="metrics-grid-modern">
          <div className="metric-card-modern">
            <div className="metric-icon-modern" style={{ background: 'rgba(33, 150, 243, 0.15)', color: '#2196F3' }}>
              <Clock size={20} />
            </div>
            <div className="metric-content-modern">
              <div className="metric-value-modern">{performanceMetrics.avgResponseTime}s</div>
              <div className="metric-label-modern">Avg Response</div>
            </div>
          </div>

          <div className="metric-card-modern">
            <div className="metric-icon-modern" style={{ background: 'rgba(76, 175, 80, 0.15)', color: '#4CAF50' }}>
              <TrendingUp size={20} />
            </div>
            <div className="metric-content-modern">
              <div className="metric-value-modern">{performanceMetrics.uptimePercentage}%</div>
              <div className="metric-label-modern">Uptime</div>
            </div>
          </div>

          <div className="metric-card-modern">
            <div className="metric-icon-modern" style={{ background: 'rgba(255, 152, 0, 0.15)', color: '#FF9800' }}>
              <Activity size={20} />
            </div>
            <div className="metric-content-modern">
              <div className="metric-value-modern">{performanceMetrics.triggersToday}</div>
              <div className="metric-label-modern">Triggers</div>
            </div>
          </div>

          <div className="metric-card-modern">
            <div className="metric-icon-modern" style={{ background: 'rgba(156, 39, 176, 0.15)', color: '#9C27B0' }}>
              <CheckCircle size={20} />
            </div>
            <div className="metric-content-modern">
              <div className="metric-value-modern">{performanceMetrics.detectionAccuracy}%</div>
              <div className="metric-label-modern">Accuracy</div>
            </div>
          </div>
        </div>
      </div>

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
        <div className="filter-chips-logs">
          <button
            className={`filter-chip-log ${selectedLevel === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedLevel('all')}
          >
            All
          </button>
          <button
            className={`filter-chip-log ${selectedLevel === 'info' ? 'active' : ''}`}
            onClick={() => setSelectedLevel('info')}
          >
            Info
          </button>
          <button
            className={`filter-chip-log ${selectedLevel === 'warning' ? 'active' : ''}`}
            onClick={() => setSelectedLevel('warning')}
          >
            Warning
          </button>
          <button
            className={`filter-chip-log ${selectedLevel === 'success' ? 'active' : ''}`}
            onClick={() => setSelectedLevel('success')}
          >
            Success
          </button>
          <button
            className={`filter-chip-log ${selectedLevel === 'error' ? 'active' : ''}`}
            onClick={() => setSelectedLevel('error')}
          >
            Error
          </button>
        </div>
      </div>

      {/* Timeline */}
      <div className="logs-section">
        <h3 className="section-title">Event Timeline ({filteredLogs.length})</h3>
        <div className="logs-timeline">
          {filteredLogs.map((log, index) => {
            const { icon: Icon, color } = getLevelIcon(log.level);
            return (
              <div key={log.id} className="log-item-modern">
                <div className="log-time-marker">
                  <div className="time-dot-modern" style={{ borderColor: color, backgroundColor: color }}></div>
                  {index !== filteredLogs.length - 1 && <div className="time-line-modern"></div>}
                </div>
                <div className="log-card-modern">
                  <div className="log-header-modern">
                    <div className="log-icon-modern" style={{ background: `${color}20`, color }}>
                      <Icon size={18} />
                    </div>
                    <div className="log-info-modern">
                      <div className="log-message-modern">{log.message}</div>
                      <div className="log-timestamp-modern">
                        {format(log.timestamp, 'HH:mm:ss')} • {format(log.timestamp, 'MMM dd, yyyy')}
                      </div>
                    </div>
                    <span className={`log-level-badge ${log.level}`}>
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
          })}
        </div>
      </div>
    </div>
  );
};

export default Logs;
