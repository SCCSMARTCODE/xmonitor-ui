import React from 'react';
import './SplashScreen.css';

const SplashScreen = () => {
  const currentYear = new Date().getFullYear();

  return (
    <div className="splash-screen">
      <div className="splash-content">
        <svg className="splash-logo" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="splashGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#66BB6A', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: '#388E3C', stopOpacity: 1 }} />
            </linearGradient>
          </defs>
          <path
            className="logo-shield"
            d="M50 10 C25 10, 10 25, 10 50 C10 62, 15 72, 25 80 L50 95 L75 80 C85 72, 90 62, 90 50 C90 25, 75 10, 50 10 Z"
            fill="url(#splashGradient)"
          />
          <path
            className="logo-cross"
            d="M50 30 L50 50 L70 50 M30 50 L50 50"
            stroke="#0A0E1A"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>

        <h1 className="splash-title">
          <span className="logo-text-monitor">XMonitor</span>
        </h1>
        <p className="splash-tagline">Monitoring what matters — intelligently</p>

        <div className="splash-loader">
          <div className="loader-bar"></div>
        </div>

        <p className="splash-copyright">&copy; {currentYear} XMonitor Labs</p>
      </div>
    </div>
  );
};

export default SplashScreen;
