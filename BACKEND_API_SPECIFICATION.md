# XMonitor - Backend API Specification

## 📋 Overview

This document specifies the RESTful API and WebSocket endpoints required to power the XMonitor frontend application. The backend should support real-time monitoring, AI-powered detection, alert management, and multi-feed coordination.

**Base URL:** `https://api.safex.ng/v1`  
**WebSocket URL:** `wss://ws.safex.ng`  
**Authentication:** Bearer JWT tokens

---

## 🔐 Authentication

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+234-XXX-XXXX",
  "password": "SecurePassword123!",
  "organization": "XMonitor Labs" // optional
}

Response: 201 Created
{
  "success": true,
  "data": {
    "userId": "usr_abc123",
    "email": "john@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "refresh_token_here"
  }
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePassword123!"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "userId": "usr_abc123",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "refresh_token_here",
    "expiresIn": 3600
  }
}
```

### Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "refresh_token_here"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "token": "new_access_token",
    "expiresIn": 3600
  }
}
```

---

## 📹 Camera Feeds Management

### Get All Feeds
```http
GET /feeds
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "feeds": [
      {
        "id": "feed_001",
        "name": "Main Entrance",
        "feedUrl": "rtsp://192.168.1.101/stream",
        "location": "Building A - Ground Floor",
        "feedType": "security",
        "status": "active",
        "fps": 30,
        "detections": 3,
        "customInstruction": "Monitor for unauthorized access after 6 PM",
        "settings": {
          "notifications": {
            "pushEnabled": true,
            "emailEnabled": true,
            "smsEnabled": false,
            "soundEnabled": true
          },
          "detection": {
            "sensitivity": "high",
            "autoRecord": true,
            "recordDuration": 30
          },
          "alertContacts": [
            {
              "id": "contact_001",
              "name": "Security Team",
              "phone": "+234-XXX-XXXX",
              "email": "security@company.com",
              "priority": "critical",
              "type": "security"
            }
          ]
        },
        "createdAt": "2025-01-15T10:30:00Z",
        "updatedAt": "2025-01-15T14:20:00Z"
      }
    ],
    "total": 4,
    "active": 3,
    "inactive": 1
  }
}
```

### Create New Feed
```http
POST /feeds
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Parking Area",
  "feedUrl": "rtsp://192.168.1.102/stream",
  "location": "Building A - Basement",
  "feedType": "security",
  "customInstruction": "Alert if suspicious activity or loitering detected",
  "settings": {
    "notifications": {
      "pushEnabled": true,
      "emailEnabled": false,
      "smsEnabled": false,
      "soundEnabled": true
    },
    "detection": {
      "sensitivity": "medium",
      "autoRecord": true,
      "recordDuration": 30
    }
  }
}

Response: 201 Created
{
  "success": true,
  "data": {
    "feedId": "feed_002",
    "message": "Feed created successfully",
    "feed": { /* full feed object */ }
  }
}
```

### Update Feed
```http
PATCH /feeds/{feedId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Updated Feed Name",
  "customInstruction": "New monitoring instruction",
  "settings": {
    "detection": {
      "sensitivity": "high"
    }
  }
}

Response: 200 OK
{
  "success": true,
  "data": {
    "message": "Feed updated successfully",
    "feed": { /* updated feed object */ }
  }
}
```

### Delete Feed
```http
DELETE /feeds/{feedId}
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "message": "Feed deleted successfully"
}
```

### Toggle Feed Status
```http
POST /feeds/{feedId}/toggle
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "feedId": "feed_001",
    "status": "inactive",
    "message": "Feed disabled successfully"
  }
}
```

---

## 🚨 Alerts Management

### Get All Alerts
```http
GET /alerts?status=active&limit=50&offset=0
Authorization: Bearer {token}

Query Parameters:
- status: active | resolved | all (default: all)
- severity: critical | warning | info
- feedId: filter by specific feed
- startDate: ISO date
- endDate: ISO date
- limit: number (default: 50)
- offset: number (default: 0)

Response: 200 OK
{
  "success": true,
  "data": {
    "alerts": [
      {
        "id": "ALT-2025-001",
        "feedId": "feed_001",
        "feedName": "Main Entrance",
        "type": "critical",
        "title": "Unauthorized Access Detected",
        "location": "Main Entrance - Zone 1",
        "timestamp": "2025-01-15T14:25:30Z",
        "status": "active",
        "confidence": 94,
        "description": "Unknown person detected attempting entry after hours",
        "videoClip": "https://cdn.safex.ng/clips/alert-001.mp4",
        "clipDuration": 15,
        "snapshot": "https://cdn.safex.ng/snapshots/alert-001.jpg",
        "responseTime": 1.2,
        "actions": ["SMS sent to admin", "Call triggered to security", "Recording started"],
        "aiAnalysis": {
          "detected": "Human figure approaching restricted entrance",
          "reasoning": "Person detected outside allowed hours (current time: 22:34, allowed until: 18:00)",
          "threatLevel": "High",
          "objectsDetected": ["Person", "Backpack"],
          "behavior": "Attempting to open locked door",
          "recommendation": "Immediate security response required"
        }
      }
    ],
    "total": 45,
    "active": 3,
    "resolved": 42
  }
}
```

### Get Alert Details
```http
GET /alerts/{alertId}
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "alert": { /* full alert object with all details */ },
    "timeline": [
      {
        "timestamp": "2025-01-15T14:25:30Z",
        "event": "Alert detected by AI",
        "confidence": 94
      },
      {
        "timestamp": "2025-01-15T14:25:32Z",
        "event": "SMS sent to admin",
        "status": "delivered"
      },
      {
        "timestamp": "2025-01-15T14:25:35Z",
        "event": "Call triggered to security",
        "status": "answered"
      }
    ]
  }
}
```

### Resolve Alert
```http
POST /alerts/{alertId}/resolve
Authorization: Bearer {token}
Content-Type: application/json

{
  "notes": "False alarm - authorized maintenance personnel",
  "resolvedBy": "usr_abc123"
}

Response: 200 OK
{
  "success": true,
  "message": "Alert marked as resolved",
  "data": {
    "alertId": "ALT-2025-001",
    "status": "resolved",
    "resolvedAt": "2025-01-15T14:30:00Z"
  }
}
```

### Share Alert
```http
POST /alerts/{alertId}/share
Authorization: Bearer {token}
Content-Type: application/json

{
  "recipients": ["email@example.com"],
  "includeVideo": true,
  "message": "Please review this security incident"
}

Response: 200 OK
{
  "success": true,
  "message": "Alert shared successfully"
}
```

---

## 📊 System Logs

### Get Logs
```http
GET /logs?level=all&limit=100&offset=0
Authorization: Bearer {token}

Query Parameters:
- level: info | warning | success | error | all (default: all)
- feedId: filter by specific feed
- startDate: ISO date
- endDate: ISO date
- search: keyword search
- limit: number (default: 100)
- offset: number (default: 0)

Response: 200 OK
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "LOG-001",
        "timestamp": "2025-01-15T14:20:00Z",
        "level": "info",
        "message": "Agent connection established",
        "details": "WebSocket connected to monitoring server",
        "feedId": "feed_001",
        "userId": "usr_abc123"
      }
    ],
    "total": 245
  }
}
```

### Export Logs
```http
POST /logs/export
Authorization: Bearer {token}
Content-Type: application/json

{
  "format": "json", // json | csv | pdf
  "startDate": "2025-01-01T00:00:00Z",
  "endDate": "2025-01-15T23:59:59Z",
  "filters": {
    "level": "all",
    "feedId": "feed_001"
  }
}

Response: 200 OK
{
  "success": true,
  "data": {
    "downloadUrl": "https://cdn.safex.ng/exports/logs-export-123.json",
    "expiresAt": "2025-01-16T14:20:00Z"
  }
}
```

---

## 📈 Analytics & Metrics

### Get System Status
```http
GET /analytics/system-status
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "connected": true,
    "agentStatus": "System Operational",
    "cpu": 34,
    "memory": 62,
    "uptime": "48h 23m",
    "latency": 23,
    "temperature": 42,
    "lastUpdate": "2025-01-15T14:25:30Z"
  }
}
```

### Get Quick Stats
```http
GET /analytics/quick-stats
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "eventsToday": 42,
    "callsTriggered": 3,
    "smsSent": 1,
    "detectionsHour": 8
  }
}
```

### Get Performance Metrics
```http
GET /analytics/performance
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "avgResponseTime": 1.2,
    "uptimePercentage": 99.8,
    "triggersToday": 12,
    "detectionAccuracy": 94.3,
    "falsePositives": 2,
    "cpuUsage": 34,
    "memoryUsage": 62,
    "networkLatency": 23
  }
}
```

### Get Detection Trends
```http
GET /analytics/trends?period=7d
Authorization: Bearer {token}

Query Parameters:
- period: 24h | 7d | 30d | 90d

Response: 200 OK
{
  "success": true,
  "data": {
    "detectionsByHour": [
      { "hour": "00:00", "count": 5 },
      { "hour": "01:00", "count": 3 }
    ],
    "detectionsByType": {
      "person": 45,
      "vehicle": 23,
      "motion": 67
    },
    "alertsByPriority": {
      "critical": 3,
      "high": 12,
      "medium": 28,
      "low": 5
    }
  }
}
```

---

## 👥 Contact Management

### Get Alert Contacts for Feed
```http
GET /feeds/{feedId}/contacts
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "contacts": [
      {
        "id": "contact_001",
        "name": "Security Team",
        "phone": "+234-XXX-XXXX",
        "email": "security@company.com",
        "priority": "critical",
        "type": "security",
        "description": "24/7 security personnel",
        "notifyConditions": "always"
      }
    ],
    "total": 5
  }
}
```

### Add Contact to Feed
```http
POST /feeds/{feedId}/contacts
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "John Neighbor",
  "phone": "+234-XXX-XXXX",
  "email": "john@example.com",
  "priority": "high",
  "type": "neighbor",
  "description": "Lives next door, can respond quickly",
  "notifyConditions": "if-unavailable"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "contactId": "contact_002",
    "message": "Contact added successfully"
  }
}
```

### Remove Contact from Feed
```http
DELETE /feeds/{feedId}/contacts/{contactId}
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "message": "Contact removed successfully"
}
```

### Get Emergency Organizations
```http
GET /organizations?category=all&location=Lagos
Authorization: Bearer {token}

Query Parameters:
- category: law-enforcement | fire-rescue | health | all
- location: state name
- relevantFor: security | fire | medical | etc

Response: 200 OK
{
  "success": true,
  "data": {
    "organizations": [
      {
        "id": "org_nema",
        "name": "National Emergency Management Agency (NEMA)",
        "category": "emergency-management",
        "phone": "0800-222-2362",
        "emergencyLine": "112",
        "email": "info@nema.gov.ng",
        "description": "Federal emergency management and disaster response",
        "location": "National",
        "relevantFor": ["fire", "flood", "security", "disaster"]
      }
    ],
    "total": 15
  }
}
```

---

## 🎥 Live Monitoring (WebSocket)

### WebSocket Connection
```javascript
// Connect to WebSocket
const ws = new WebSocket('wss://ws.safex.ng?token=YOUR_JWT_TOKEN');

// Authentication
ws.send(JSON.stringify({
  type: 'auth',
  token: 'YOUR_JWT_TOKEN'
}));

// Subscribe to feed updates
ws.send(JSON.stringify({
  type: 'subscribe',
  channels: ['feed:feed_001', 'alerts:all', 'system:status']
}));
```

### WebSocket Events (Incoming)

#### System Status Update
```json
{
  "type": "system:status",
  "data": {
    "cpu": 35,
    "memory": 63,
    "latency": 24,
    "timestamp": "2025-01-15T14:25:30Z"
  }
}
```

#### Feed Detection
```json
{
  "type": "feed:detection",
  "data": {
    "feedId": "feed_001",
    "detection": {
      "type": "Person",
      "confidence": 0.94,
      "zone": "Zone 1",
      "timestamp": "2025-01-15T14:25:30Z",
      "bbox": { "x": 45, "y": 30, "width": 120, "height": 180 }
    }
  }
}
```

#### New Alert
```json
{
  "type": "alert:new",
  "data": {
    "alertId": "ALT-2025-001",
    "feedId": "feed_001",
    "type": "critical",
    "title": "Unauthorized Access Detected",
    "timestamp": "2025-01-15T14:25:30Z",
    "requiresAction": true
  }
}
```

#### Alert Resolved
```json
{
  "type": "alert:resolved",
  "data": {
    "alertId": "ALT-2025-001",
    "resolvedBy": "usr_abc123",
    "resolvedAt": "2025-01-15T14:30:00Z"
  }
}
```

---

## 🔔 Notifications

### Send Push Notification
```http
POST /notifications/push
Authorization: Bearer {token}
Content-Type: application/json

{
  "userId": "usr_abc123",
  "title": "Security Alert",
  "body": "Unauthorized access detected at Main Entrance",
  "data": {
    "alertId": "ALT-2025-001",
    "type": "alert"
  },
  "priority": "high"
}

Response: 200 OK
{
  "success": true,
  "message": "Notification sent successfully"
}
```

### Send SMS
```http
POST /notifications/sms
Authorization: Bearer {token}
Content-Type: application/json

{
  "to": "+234-XXX-XXXX",
  "message": "XMonitor Alert: Unauthorized access detected at Main Entrance. Alert ID: ALT-2025-001"
}

Response: 200 OK
{
  "success": true,
  "messageId": "sms_123",
  "status": "sent"
}
```

### Trigger Call
```http
POST /notifications/call
Authorization: Bearer {token}
Content-Type: application/json

{
  "to": "+234-XXX-XXXX",
  "message": "This is a XMonitor security alert. Unauthorized access has been detected at your Main Entrance.",
  "alertId": "ALT-2025-001"
}

Response: 200 OK
{
  "success": true,
  "callId": "call_123",
  "status": "initiated"
}
```

---

## 📁 Media Management

### Upload Video Clip
```http
POST /media/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "file": <video_file>,
  "alertId": "ALT-2025-001",
  "feedId": "feed_001",
  "type": "video"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "mediaId": "media_123",
    "url": "https://cdn.safex.ng/clips/alert-001.mp4",
    "duration": 15,
    "size": 2457600
  }
}
```

### Get Media
```http
GET /media/{mediaId}
Authorization: Bearer {token}

Response: 200 OK (redirect to CDN)
```

---

## ⚙️ User Settings

### Get User Settings
```http
GET /users/me/settings
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "userId": "usr_abc123",
    "settings": {
      "theme": "dark",
      "language": "en",
      "timezone": "Africa/Lagos",
      "notifications": {
        "pushEnabled": true,
        "emailEnabled": true,
        "smsEnabled": false
      }
    }
  }
}
```

### Update User Settings
```http
PATCH /users/me/settings
Authorization: Bearer {token}
Content-Type: application/json

{
  "theme": "dark",
  "notifications": {
    "pushEnabled": true
  }
}

Response: 200 OK
{
  "success": true,
  "message": "Settings updated successfully"
}
```

---

## 🔒 Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid or expired token",
    "details": "Token expired at 2025-01-15T12:00:00Z"
  }
}
```

### Common Error Codes
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `422` - Validation Error
- `429` - Rate Limit Exceeded
- `500` - Internal Server Error
- `503` - Service Unavailable

---

## 📊 Rate Limiting

- **Standard endpoints:** 100 requests per minute
- **Real-time endpoints:** 1000 requests per minute
- **WebSocket:** 1 connection per user
- **Media upload:** 10 uploads per hour

Headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642252800
```

---

## 🔐 Security Requirements

1. **HTTPS Only** - All API calls must use HTTPS
2. **JWT Tokens** - Include in Authorization header: `Bearer {token}`
3. **Token Expiry** - Access tokens expire in 1 hour
4. **Refresh Tokens** - Valid for 30 days
5. **CORS** - Configure allowed origins
6. **Input Validation** - Sanitize all user inputs
7. **SQL Injection Protection** - Use parameterized queries
8. **XSS Protection** - Encode output
9. **Rate Limiting** - Implement per-endpoint limits
10. **Audit Logging** - Log all critical operations

---

## 🛠️ Recommended Tech Stack

**Backend Framework:**
- Node.js + Express.js
- Python + FastAPI
- Go + Gin

**Database:**
- PostgreSQL (primary data)
- Redis (caching, real-time)
- MongoDB (logs, analytics)

**Real-time:**
- Socket.io
- WebSockets (native)

**Media Storage:**
- AWS S3
- Cloudflare R2
- MinIO (self-hosted)

**Message Queue:**
- RabbitMQ
- Redis Pub/Sub
- Apache Kafka

**AI/ML:**
- TensorFlow Serving
- PyTorch + FastAPI
- ONNX Runtime

---

## 📝 Notes for Implementation

1. **Pagination:** Use cursor-based pagination for better performance
2. **Timestamps:** All dates in ISO 8601 format (UTC)
3. **IDs:** Use UUID v4 or ULID
4. **Versioning:** API version in URL `/v1/`
5. **Documentation:** Auto-generate with Swagger/OpenAPI
6. **Testing:** Implement unit, integration, and E2E tests
7. **Monitoring:** Use APM tools (DataDog, New Relic)
8. **Logging:** Structured JSON logs
9. **Health Check:** `GET /health` endpoint
10. **Status Page:** Public status page for uptime

---

## 🚀 Deployment Checklist

- [ ] Environment variables properly configured
- [ ] Database migrations run
- [ ] Redis configured for sessions/cache
- [ ] WebSocket server deployed
- [ ] CDN configured for media
- [ ] SSL certificates installed
- [ ] Load balancer configured
- [ ] Auto-scaling enabled
- [ ] Backup strategy implemented
- [ ] Monitoring alerts configured
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] API documentation deployed
- [ ] Health checks passing

---

## 📞 Support

For API support or questions:
- **Email:** api@safex.ng
- **Docs:** https://docs.safex.ng
- **Status:** https://status.safex.ng

---

**© 2025 XMonitor. All rights reserved.**
