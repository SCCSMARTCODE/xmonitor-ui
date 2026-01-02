import React from 'react';
import { MapPin, Wifi, Radio, Smartphone } from 'lucide-react';
import { mockCoverageAreas } from '../data/mockData';
import './Coverage.css';

const Coverage = () => {
  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h2>National Coverage</h2>
      <p style={{ color: '#6B7280' }}>XMonitor presence across Nigeria</p>
    </div>
  );
};

export default Coverage;
