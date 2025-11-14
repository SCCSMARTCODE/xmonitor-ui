import React from 'react';
import { AlertCircle, Clock, Users, Activity } from 'lucide-react';

const Dashboard = () => {
  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h2 style={{ color: '#111827', marginBottom: '20px' }}>Emergency Command Center</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', background: '#FEE2E2', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#DC2626' }}>
              <AlertCircle size={24} />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '14px', color: '#6B7280' }}>Active Emergencies</p>
              <h3 style={{ margin: '4px 0 0 0', fontSize: '28px', fontWeight: '800' }}>23</h3>
            </div>
          </div>
        </div>

        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', background: '#DBEAFE', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563EB' }}>
              <Clock size={24} />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '14px', color: '#6B7280' }}>Avg Response Time</p>
              <h3 style={{ margin: '4px 0 0 0', fontSize: '28px', fontWeight: '800' }}>145s</h3>
            </div>
          </div>
        </div>

        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', background: '#DCFCE7', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#16A34A' }}>
              <Users size={24} />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '14px', color: '#6B7280' }}>Lives Impacted</p>
              <h3 style={{ margin: '4px 0 0 0', fontSize: '28px', fontWeight: '800' }}>3,421</h3>
            </div>
          </div>
        </div>

        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', background: '#E0E7FF', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366F1' }}>
              <Activity size={24} />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '14px', color: '#6B7280' }}>AI Accuracy</p>
              <h3 style={{ margin: '4px 0 0 0', fontSize: '28px', fontWeight: '800' }}>92.3%</h3>
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '40px', background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <h3 style={{ margin: '0 0 16px 0' }}>System Status</h3>
        <p style={{ color: '#6B7280' }}>All systems operational. Real-time monitoring active.</p>
      </div>
    </div>
  );
};

export default Dashboard;
