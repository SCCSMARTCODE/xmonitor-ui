export const emergencyTypes = {
  FIRE: { label: 'Fire', color: '#EA580C', icon: 'flame' },
  ACCIDENT: { label: 'Road Accident', color: '#DC2626', icon: 'car-crash' },
  MEDICAL: { label: 'Medical Emergency', color: '#DC2626', icon: 'heart-pulse' },
  ASSAULT: { label: 'Assault/Violence', color: '#B91C1C', icon: 'shield-alert' },
  KIDNAP: { label: 'Kidnapping', color: '#991B1B', icon: 'user-x' },
  ROBBERY: { label: 'Robbery', color: '#7F1D1D', icon: 'alert-triangle' },
  DISTRESS: { label: 'Distress Signal', color: '#EAB308', icon: 'alert-circle' },
};

export const severityLevels = {
  CRITICAL: { label: 'Critical', color: '#DC2626', priority: 1 },
  HIGH: { label: 'High', color: '#EA580C', priority: 2 },
  MEDIUM: { label: 'Medium', color: '#EAB308', priority: 3 },
  LOW: { label: 'Low', color: '#16A34A', priority: 4 },
};

export const responseStatus = {
  DETECTING: 'Detecting',
  VERIFIED: 'Verified',
  DISPATCHED: 'Dispatched',
  EN_ROUTE: 'En Route',
  ON_SCENE: 'On Scene',
  RESOLVED: 'Resolved',
};

export const mockEmergencies = [
  {
    id: 'EMG-2025-001',
    type: 'FIRE',
    severity: 'CRITICAL',
    status: 'EN_ROUTE',
    location: {
      address: 'Lekki Phase 1, Lagos',
      coordinates: { lat: 6.4433, lng: 3.4733 },
      lga: 'Eti-Osa',
      state: 'Lagos',
    },
    detectionMethod: 'AI Camera',
    detectedAt: new Date(Date.now() - 8 * 60000), // 8 minutes ago
    respondedAt: new Date(Date.now() - 5 * 60000),
    responseTime: 180, // seconds
    confidence: 0.96,
    description: 'Large fire detected in residential building, smoke visible',
    responders: ['Fire Service - Station 7', 'NEMA Lagos', 'NPF Maroko'],
    casualties: { injured: 2, fatalities: 0 },
    updates: [
      { time: new Date(Date.now() - 5 * 60000), message: 'Fire service dispatched' },
      { time: new Date(Date.now() - 3 * 60000), message: 'Units en route, ETA 4 minutes' },
    ],
  },
  {
    id: 'EMG-2025-002',
    type: 'ACCIDENT',
    severity: 'HIGH',
    status: 'ON_SCENE',
    location: {
      address: 'Abuja-Keffi Expressway, Abuja',
      coordinates: { lat: 8.9806, lng: 7.1775 },
      lga: 'Karu',
      state: 'Nasarawa',
    },
    detectionMethod: 'IoT Sensor',
    detectedAt: new Date(Date.now() - 15 * 60000),
    respondedAt: new Date(Date.now() - 12 * 60000),
    responseTime: 210,
    confidence: 0.92,
    description: 'Multi-vehicle collision, 3 vehicles involved',
    responders: ['FRSC Patrol Unit 12', 'Ambulance - Karu Hospital'],
    casualties: { injured: 5, fatalities: 1 },
    updates: [
      { time: new Date(Date.now() - 12 * 60000), message: 'FRSC and ambulance dispatched' },
      { time: new Date(Date.now() - 7 * 60000), message: 'Responders on scene' },
    ],
  },
  {
    id: 'EMG-2025-003',
    type: 'MEDICAL',
    severity: 'CRITICAL',
    status: 'DISPATCHED',
    location: {
      address: 'University of Ibadan Teaching Hospital Area',
      coordinates: { lat: 7.3775, lng: 3.9470 },
      lga: 'Ibadan North',
      state: 'Oyo',
    },
    detectionMethod: 'Mobile App',
    detectedAt: new Date(Date.now() - 3 * 60000),
    respondedAt: new Date(Date.now() - 2 * 60000),
    responseTime: 60,
    confidence: 1.0,
    description: 'Cardiac arrest reported, patient unconscious',
    responders: ['UCH Emergency Unit', 'NPF Bodija'],
    casualties: { injured: 1, fatalities: 0 },
    updates: [
      { time: new Date(Date.now() - 2 * 60000), message: 'Ambulance dispatched from UCH' },
    ],
  },
  {
    id: 'EMG-2025-004',
    type: 'ASSAULT',
    severity: 'HIGH',
    status: 'VERIFIED',
    location: {
      address: 'Wuse Market, Abuja',
      coordinates: { lat: 9.0765, lng: 7.4165 },
      lga: 'Wuse',
      state: 'FCT',
    },
    detectionMethod: 'Audio AI',
    detectedAt: new Date(Date.now() - 2 * 60000),
    respondedAt: null,
    responseTime: null,
    confidence: 0.89,
    description: 'Distress calls detected, possible violent altercation',
    responders: [],
    casualties: { injured: 0, fatalities: 0 },
    updates: [
      { time: new Date(Date.now() - 90000), message: 'Threat verified by AI, notifying responders' },
    ],
  },
  {
    id: 'EMG-2025-005',
    type: 'FIRE',
    severity: 'MEDIUM',
    status: 'RESOLVED',
    location: {
      address: 'Sabon Gari Market, Kano',
      coordinates: { lat: 12.0022, lng: 8.5920 },
      lga: 'Kano Municipal',
      state: 'Kano',
    },
    detectionMethod: 'USSD Report',
    detectedAt: new Date(Date.now() - 45 * 60000),
    respondedAt: new Date(Date.now() - 40 * 60000),
    responseTime: 300,
    confidence: 0.85,
    description: 'Shop fire contained, no major damage',
    responders: ['Fire Service - Sabon Gari', 'Kano NEMA'],
    casualties: { injured: 0, fatalities: 0 },
    updates: [
      { time: new Date(Date.now() - 40 * 60000), message: 'Fire service dispatched' },
      { time: new Date(Date.now() - 30 * 60000), message: 'Fire contained' },
      { time: new Date(Date.now() - 20 * 60000), message: 'Scene cleared, no casualties' },
    ],
  },
];

export const mockStats = {
  totalEmergencies: 1247,
  activeEmergencies: 23,
  averageResponseTime: 145, // seconds
  livesImpacted: 3421,
  citiesConnected: 36,
  devicesCoverage: 12847,
  responseRate: 94.7,
  aiAccuracy: 92.3,
};

export const mockResponseTimeData = [
  { hour: '00:00', avgTime: 180 },
  { hour: '04:00', avgTime: 165 },
  { hour: '08:00', avgTime: 210 },
  { hour: '12:00', avgTime: 195 },
  { hour: '16:00', avgTime: 225 },
  { hour: '20:00', avgTime: 190 },
];

export const mockEmergencyTrends = [
  { month: 'Jan', fire: 45, accident: 78, medical: 56, assault: 23 },
  { month: 'Feb', fire: 52, accident: 65, medical: 61, assault: 28 },
  { month: 'Mar', fire: 38, accident: 82, medical: 59, assault: 31 },
  { month: 'Apr', fire: 61, accident: 71, medical: 64, assault: 26 },
  { month: 'May', fire: 48, accident: 88, medical: 72, assault: 34 },
  { month: 'Jun', fire: 55, accident: 79, medical: 68, assault: 29 },
];

export const mockCoverageAreas = [
  { state: 'Lagos', lgas: 20, devices: 3245, coverage: 78 },
  { state: 'Abuja', lgas: 6, devices: 1876, coverage: 85 },
  { state: 'Kano', lgas: 44, devices: 2134, coverage: 52 },
  { state: 'Rivers', lgas: 23, devices: 1543, coverage: 61 },
  { state: 'Oyo', lgas: 33, devices: 1287, coverage: 48 },
  { state: 'Kaduna', lgas: 23, devices: 892, coverage: 43 },
];
