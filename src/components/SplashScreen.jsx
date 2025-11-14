import React from 'react';
import './SplashScreen.css';

const SplashScreen = () => {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'linear-gradient(135deg, #0A0E1A 0%, #1E293B 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999
    }}>
      <div style={{ textAlign: 'center' }}>
        <svg style={{ width: '120px', height: '120px', marginBottom: '24px' }} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="splashGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#66BB6A', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: '#388E3C', stopOpacity: 1 }} />
            </linearGradient>
          </defs>
          <path
            d="M50 10 C25 10, 10 25, 10 50 C10 62, 15 72, 25 80 L50 95 L75 80 C85 72, 90 62, 90 50 C90 25, 75 10, 50 10 Z"
            fill="url(#splashGradient)"
          />
          <path
            d="M50 30 L50 50 L70 50 M30 50 L50 50"
            stroke="#0A0E1A"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
        
        <h1 style={{
          fontSize: '48px', 
          fontWeight: 900, 
          color: '#F8FAFC', 
          margin: '0 0 12px 0' 
        }}>
          Safe<span style={{ color: '#4CAF50' }}>X</span>
        </h1>
        <p style={{
          fontSize: '16px', 
          color: '#94A3B8', 
          margin: 0 
        }}>
          Monitoring what matters — intelligently
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
