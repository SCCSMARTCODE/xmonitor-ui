export const systemStatus = {
  connected: true,
  agentStatus: 'System Operational',
  cpu: 34,
  memory: 62,
  uptime: '48h 23m',
  latency: 23,
  lastUpdate: new Date(),
  temperature: 42,
};

export const quickStats = {
  eventsToday: 42,
  callsTriggered: 3,
  smsSent: 1,
  detectionsHour: 8,
};

export const liveActivities = [
  {
    id: 1,
    type: 'detection',
    icon: '⚠️',
    message: 'Motion detected in Zone 3 - Main Entrance',
    timestamp: new Date(Date.now() - 8000),
    severity: 'warning',
  },
  {
    id: 2,
    type: 'normal',
    icon: '✓',
    message: 'All zones clear - No anomalies detected',
    timestamp: new Date(Date.now() - 35000),
    severity: 'success',
  },
  {
    id: 3,
    type: 'heartbeat',
    icon: '💓',
    message: 'System heartbeat OK - All sensors active',
    timestamp: new Date(Date.now() - 62000),
    severity: 'info',
  },
  {
    id: 4,
    type: 'detection',
    icon: '🚗',
    message: 'Vehicle detected in Zone 1 - Parking Area',
    timestamp: new Date(Date.now() - 125000),
    severity: 'info',
  },
];

export const cameraZones = [
  { 
    id: 1, 
    name: 'Main Entrance', 
    status: 'active', 
    fps: 30, 
    detections: 3,
    feedUrl: 'rtsp://192.168.1.101/stream',
    location: 'Building A - Ground Floor',
    customInstruction: 'Monitor for unauthorized access after 6 PM',
    feedType: 'security',
    settings: {
      notifications: {
        pushEnabled: true,
        emailEnabled: true,
        smsEnabled: false,
        soundEnabled: true,
      },
      detection: {
        sensitivity: 'high',
        autoRecord: true,
        recordDuration: 30,
      },
      alertContacts: [
        { name: 'Security Team', phone: '+234-XXX-XXXX', email: 'security@company.com' },
      ]
    }
  },
  { 
    id: 2, 
    name: 'Parking Area', 
    status: 'active', 
    fps: 30, 
    detections: 1,
    feedUrl: 'rtsp://192.168.1.102/stream',
    location: 'Building A - Basement',
    customInstruction: 'Alert if suspicious activity or loitering detected',
    feedType: 'security',
    settings: {
      notifications: {
        pushEnabled: true,
        emailEnabled: false,
        smsEnabled: false,
        soundEnabled: true,
      },
      detection: {
        sensitivity: 'medium',
        autoRecord: true,
        recordDuration: 20,
      },
      alertContacts: []
    }
  },
  { 
    id: 3, 
    name: 'Exam Room A', 
    status: 'active', 
    fps: 28, 
    detections: 0,
    feedUrl: 'rtsp://192.168.1.103/stream',
    location: 'Building B - 2nd Floor',
    customInstruction: 'Detect students talking, looking at phones, or sharing materials',
    feedType: 'exam-monitoring',
    settings: {
      notifications: {
        pushEnabled: true,
        emailEnabled: true,
        smsEnabled: false,
        soundEnabled: false,
      },
      detection: {
        sensitivity: 'high',
        autoRecord: true,
        recordDuration: 15,
      },
      alertContacts: [
        { name: 'Instructor', phone: '+234-XXX-XXXX', email: 'instructor@school.com' },
      ]
    }
  },
  { 
    id: 4, 
    name: 'Farm Gate', 
    status: 'active', 
    fps: 25, 
    detections: 2,
    feedUrl: 'rtsp://192.168.1.104/stream',
    location: 'Farm Entrance',
    customInstruction: 'Alert immediately if anyone attempts to enter farm area',
    feedType: 'farm-security',
    settings: {
      notifications: {
        pushEnabled: true,
        emailEnabled: true,
        smsEnabled: true,
        soundEnabled: true,
      },
      detection: {
        sensitivity: 'high',
        autoRecord: true,
        recordDuration: 45,
      },
      alertContacts: [
        { name: 'Farm Owner', phone: '+234-XXX-XXXX', email: 'owner@farm.com' },
        { name: 'Local Security', phone: '+234-XXX-XXXX', email: '' },
      ]
    }
  },
];

export const alerts = [
  {
    id: 'ALT-001',
    type: 'critical',
    title: 'Unauthorized Access Detected',
    location: 'Main Entrance - Zone 1',
    timestamp: new Date(Date.now() - 2 * 60000),
    status: 'active',
    actions: ['SMS sent to admin', 'Call triggered to security', 'Recording started'],
    snapshot: true,
    videoClip: 'https://example.com/clips/alert-001.mp4', // Video evidence
    clipDuration: 15, // seconds
    responseTime: 1.2,
    confidence: 94,
    description: 'Unknown person detected attempting entry after hours',
    aiAnalysis: {
      detected: 'Human figure approaching restricted entrance',
      reasoning: 'Person detected outside allowed hours (current time: 22:34, allowed until: 18:00)',
      threatLevel: 'High',
      objectsDetected: ['Person', 'Backpack'],
      behavior: 'Attempting to open locked door',
      recommendation: 'Immediate security response required'
    }
  },
  {
    id: 'ALT-002',
    type: 'warning',
    title: 'Exam Cheating Detected',
    location: 'Exam Room A - Zone 3',
    timestamp: new Date(Date.now() - 15 * 60000),
    status: 'active',
    actions: ['Instructor notified', 'Incident logged'],
    snapshot: true,
    videoClip: 'https://example.com/clips/alert-002.mp4',
    clipDuration: 10,
    responseTime: 0.8,
    confidence: 87,
    description: 'Student observed sharing materials during examination',
    aiAnalysis: {
      detected: 'Two students communicating during exam',
      reasoning: 'Detected head movements between students, paper exchange detected',
      threatLevel: 'Medium',
      objectsDetected: ['2 Students', 'Paper being passed'],
      behavior: 'Suspected collaboration/cheating',
      recommendation: 'Review footage and take appropriate academic action'
    }
  },
  {
    id: 'ALT-003',
    type: 'critical',
    title: 'Farm Intrusion Attempt',
    location: 'Farm Gate - Zone 4',
    timestamp: new Date(Date.now() - 35 * 60000),
    status: 'resolved',
    actions: ['SMS sent to owner', 'Siren activated', 'Local security alerted'],
    snapshot: true,
    videoClip: 'https://example.com/clips/alert-003.mp4',
    clipDuration: 20,
    responseTime: 0.5,
    confidence: 96,
    description: 'Multiple individuals attempting to access farm premises',
    aiAnalysis: {
      detected: '3 individuals at farm entrance',
      reasoning: 'Group detected near fence at 01:15 AM, attempting to cut wire',
      threatLevel: 'Critical',
      objectsDetected: ['3 Persons', 'Wire cutters', 'Bag'],
      behavior: 'Active intrusion attempt - cutting fence',
      recommendation: 'Emergency response dispatched, suspects fled after siren activation'
    }
  },
  {
    id: 'ALT-004',
    type: 'resolved',
    title: 'Motion Alert Cleared',
    location: 'Parking Area - Zone 2',
    timestamp: new Date(Date.now() - 95 * 60000),
    status: 'resolved',
    actions: ['Auto-resolved after verification'],
    snapshot: false,
    responseTime: 0.5,
    confidence: 91,
    description: 'Authorized vehicle movement confirmed',
  },
];

export const detections = [
  { id: 1, zone: 'Zone 1', confidence: 0.94, type: 'Person', timestamp: Date.now() - 5000, x: 45, y: 30 },
  { id: 2, zone: 'Zone 2', confidence: 0.87, type: 'Vehicle', timestamp: Date.now() - 12000, x: 65, y: 50 },
  { id: 3, zone: 'Zone 1', confidence: 0.91, type: 'Motion', timestamp: Date.now() - 18000, x: 25, y: 40 },
];

export const logs = [
  {
    id: 'LOG-001',
    timestamp: new Date(Date.now() - 5 * 60000),
    level: 'info',
    message: 'Agent connection established',
    details: 'WebSocket connected to monitoring server at ws://monitor.safex.ng',
  },
  {
    id: 'LOG-002',
    timestamp: new Date(Date.now() - 15 * 60000),
    level: 'warning',
    message: 'Detection threshold exceeded',
    details: 'Motion detected in restricted zone during off-hours',
  },
  {
    id: 'LOG-003',
    timestamp: new Date(Date.now() - 25 * 60000),
    level: 'success',
    message: 'SMS notification delivered',
    details: 'Alert sent successfully to +234-XXX-XXXX',
  },
  {
    id: 'LOG-004',
    timestamp: new Date(Date.now() - 35 * 60000),
    level: 'error',
    message: 'Camera feed interruption',
    details: 'Zone 4 camera lost connection for 3 seconds, reconnected automatically',
  },
  {
    id: 'LOG-005',
    timestamp: new Date(Date.now() - 45 * 60000),
    level: 'info',
    message: 'Scheduled maintenance completed',
    details: 'System health check passed - All components operational',
  },
];

export const performanceMetrics = {
  avgResponseTime: 1.2,
  uptimePercentage: 99.8,
  triggersToday: 12,
  detectionAccuracy: 94.3,
  falsePositives: 2,
  cpuUsage: 34,
  memoryUsage: 62,
  networkLatency: 23,
};

export const settingsData = {
  notifications: {
    pushEnabled: true,
    emailEnabled: true,
    smsEnabled: false,
    soundEnabled: true,
  },
  detection: {
    sensitivity: 'high',
    zones: ['Zone 1', 'Zone 2', 'Zone 3'],
    autoRecord: true,
    recordDuration: 30, // seconds before/after alert
  },
  customInstructions: {
    enabled: true,
    globalInstruction: 'Monitor all areas for unusual activity',
  },
  system: {
    theme: 'dark',
    language: 'en',
    dataUsage: 'auto',
  },
};
