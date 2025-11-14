import React from 'react';
import { TrendingUp, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { mockStats, mockResponseTimeData, mockEmergencyTrends } from '../data/mockData';
import './Analytics.css';

const Analytics = () => {
  const maxTrend = Math.max(...mockEmergencyTrends.flatMap(d => [d.fire, d.accident, d.medical, d.assault]));

  return (
    <div className="analytics container" style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="analytics-header">
        <h2>Analytics & Insights</h2>
        <p className="analytics-subtitle" style={{ color: '#6B7280' }}>Performance metrics and trend analysis</p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: '#DBEAFE', color: '#2563EB' }}>
            <AlertCircle size={24} />
          </div>
          <div className="kpi-content">
            <p className="kpi-label">Total Emergencies</p>
            <h3 className="kpi-value">{mockStats.totalEmergencies.toLocaleString()}</h3>
            <span className="kpi-change positive">+18% vs last month</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: '#DCFCE7', color: '#16A34A' }}>
            <CheckCircle size={24} />
          </div>
          <div className="kpi-content">
            <p className="kpi-label">Response Rate</p>
            <h3 className="kpi-value">{mockStats.responseRate}%</h3>
            <span className="kpi-change positive">+3.2% improvement</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: '#FEF3C7', color: '#EAB308' }}>
            <Clock size={24} />
          </div>
          <div className="kpi-content">
            <p className="kpi-label">Avg Response Time</p>
            <h3 className="kpi-value">{mockStats.averageResponseTime}s</h3>
            <span className="kpi-change positive">-12s improvement</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: '#E0E7FF', color: '#6366F1' }}>
            <TrendingUp size={24} />
          </div>
          <div className="kpi-content">
            <p className="kpi-label">AI Accuracy</p>
            <h3 className="kpi-value">{mockStats.aiAccuracy}%</h3>
            <span className="kpi-change positive">+2.1% this month</span>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <h3>Response Time by Hour</h3>
            <p>Average response time throughout the day</p>
          </div>
          <div className="bar-chart">
            {mockResponseTimeData.map((data, index) => (
              <div key={index} className="bar-group">
                <div className="bar-container">
                  <div 
                    className="bar" 
                    style={{ 
                      height: `${(data.avgTime / 250) * 100}%`,
                      background: 'linear-gradient(180deg, #DC2626 0%, #B91C1C 100%)'
                    }}
                  >
                    <span className="bar-value">{data.avgTime}s</span>
                  </div>
                </div>
                <span className="bar-label">{data.hour}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3>Emergency Trends</h3>
            <p>Monthly breakdown by emergency type</p>
          </div>
          <div className="line-chart">
            <div className="chart-legend">
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#EA580C' }}></span>
                <span>Fire</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#DC2626' }}></span>
                <span>Accident</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#2563EB' }}></span>
                <span>Medical</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#7C3AED' }}></span>
                <span>Assault</span>
              </div>
            </div>
            <div className="line-chart-container">
              {mockEmergencyTrends.map((data, index) => (
                <div key={index} className="line-group">
                  <div className="line-bars">
                    <div className="line-bar" style={{ height: `${(data.fire / maxTrend) * 100}%`, background: '#EA580C' }}></div>
                    <div className="line-bar" style={{ height: `${(data.accident / maxTrend) * 100}%`, background: '#DC2626' }}></div>
                    <div className="line-bar" style={{ height: `${(data.medical / maxTrend) * 100}%`, background: '#2563EB' }}></div>
                    <div className="line-bar" style={{ height: `${(data.assault / maxTrend) * 100}%`, background: '#7C3AED' }}></div>
                  </div>
                  <span className="line-label">{data.month}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="insights-section">
        <h3>Key Insights</h3>
        <div className="insights-grid">
          <div className="insight-card">
            <div className="insight-icon success">
              <TrendingUp size={20} />
            </div>
            <div className="insight-content">
              <h4>Improved Detection</h4>
              <p>AI detection accuracy has increased by 2.1% this month, reducing false positives.</p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon warning">
              <Clock size={20} />
            </div>
            <div className="insight-content">
              <h4>Peak Hours</h4>
              <p>Response times are 15% slower during 16:00-20:00. Consider resource reallocation.</p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon info">
              <AlertCircle size={20} />
            </div>
            <div className="insight-content">
              <h4>High Incident Areas</h4>
              <p>Lagos and Abuja account for 45% of all emergencies. Expansion needed in other states.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
