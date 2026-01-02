import React from 'react';
import { getCurrentYear } from '../utils/dateHelpers';

const Footer = () => {
  const currentYear = getCurrentYear();

  return (
    <footer style={{
      padding: '20px',
      textAlign: 'center',
      borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      marginTop: 'auto'
    }}>
      <p style={{
        margin: 0,
        fontSize: '14px',
        color: 'var(--color-text-muted)'
      }}>
        &copy; {currentYear} XMonitor. All rights reserved. | Monitoring what matters — intelligently 🇳🇬
      </p>
    </footer>
  );
};

export default Footer;
