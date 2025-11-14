import React, { useState } from 'react';
import { Filter, Search } from 'lucide-react';
import { mockEmergencies, emergencyTypes, severityLevels } from '../data/mockData';
import EmergencyCard from '../components/EmergencyCard';
import './EmergencyFeed.css';

const EmergencyFeed = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');

  const filteredEmergencies = mockEmergencies.filter(emergency => {
    const matchesSearch = emergency.location.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emergency.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'ALL' || emergency.type === selectedType;
    const matchesSeverity = selectedSeverity === 'ALL' || emergency.severity === selectedSeverity;
    
    return matchesSearch && matchesType && matchesSeverity;
  });

  return (
    <div className="emergency-feed container">
      <div className="feed-header">
        <h2>Live Emergency Feed</h2>
        <p className="feed-subtitle">Real-time updates from across Nigeria</p>
      </div>

      <div className="feed-controls">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by location or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filters">
          <div className="filter-group">
            <Filter size={16} />
            <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
              <option value="ALL">All Types</option>
              {Object.entries(emergencyTypes).map(([key, type]) => (
                <option key={key} value={key}>{type.label}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <select value={selectedSeverity} onChange={(e) => setSelectedSeverity(e.target.value)}>
              <option value="ALL">All Severity</option>
              {Object.entries(severityLevels).map(([key, level]) => (
                <option key={key} value={key}>{level.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="results-info">
        <span>{filteredEmergencies.length} emergencies found</span>
      </div>

      <div className="feed-list">
        {filteredEmergencies.map(emergency => (
          <EmergencyCard key={emergency.id} emergency={emergency} />
        ))}
      </div>
    </div>
  );
};

export default EmergencyFeed;
