import React from 'react';
import { MapPin, Clock, AlertTriangle, Users, Radio } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { emergencyTypes, severityLevels } from '../data/mockData';
import './EmergencyCard.css';

const EmergencyCard = ({ emergency }) => {
  const type = emergencyTypes[emergency.type];
  const severity = severityLevels[emergency.severity];
  const timeAgo = formatDistanceToNow(emergency.detectedAt, { addSuffix: true });

  return (
    <div className="emergency-card">
      <div className="emergency-card-header">
        <div className="emergency-type" style={{ background: `${type.color}15`, color: type.color }}>
          <AlertTriangle size={16} />
          <span>{type.label}</span>
        </div>
        <span className={`severity-badge severity-${emergency.severity.toLowerCase()}`}>
          {severity.label}
        </span>
      </div>

      <div className="emergency-info">
        <h4 className="emergency-id">{emergency.id}</h4>
        <p className="emergency-description">{emergency.description}</p>
      </div>

      <div className="emergency-meta">
        <div className="meta-item">
          <MapPin size={16} />
          <span>{emergency.location.address}</span>
        </div>
        <div className="meta-item">
          <Clock size={16} />
          <span>Detected {timeAgo}</span>
        </div>
        <div className="meta-item">
          <Radio size={16} />
          <span>{emergency.detectionMethod}</span>
        </div>
        {emergency.responders.length > 0 && (
          <div className="meta-item">
            <Users size={16} />
            <span>{emergency.responders.length} responders</span>
          </div>
        )}
      </div>

      <div className="emergency-footer">
        <div className="status-indicator">
          <span className={`status-dot status-${emergency.status.toLowerCase().replace('_', '-')}`}></span>
          <span className="status-text">{emergency.status.replace('_', ' ')}</span>
        </div>
        <div className="confidence-score">
          <span>AI Confidence:</span>
          <strong>{Math.round(emergency.confidence * 100)}%</strong>
        </div>
      </div>
    </div>
  );
};

export default EmergencyCard;
