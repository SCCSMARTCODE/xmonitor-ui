import React, { useState } from 'react';
import { Bell, Lock, Globe, Zap, Camera, Shield, ChevronRight, User, MessageSquare, Plus, Edit2, Trash2, Settings as SettingsIcon, X, MapPin, Link as LinkIcon } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { cameraZones } from '../../data/monitorData';
import './Settings.css';

const Settings = () => {
  const { addToast } = useOutletContext();
  const [feeds, setFeeds] = useState(cameraZones);
  const [selectedFeed, setSelectedFeed] = useState(null);
  const [showAddFeedModal, setShowAddFeedModal] = useState(false);
  const [showFeedSettingsModal, setShowFeedSettingsModal] = useState(false);

  const addNewFeed = (feedData) => {
    const newFeed = {
      id: Date.now(),
      ...feedData,
      status: 'inactive',
      fps: 0,
      detections: 0,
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
          recordDuration: 30,
        },
        alertContacts: []
      }
    };
    setFeeds(prev => [...prev, newFeed]);
    setShowAddFeedModal(false);
    addToast('New feed added successfully', 'success');
  };

  const deleteFeed = (feedId) => {
    setFeeds(prev => prev.filter(f => f.id !== feedId));
    addToast('Feed deleted', 'info');
  };

  const toggleFeedStatus = (feedId) => {
    setFeeds(prev => prev.map(f => 
      f.id === feedId ? { ...f, status: f.status === 'active' ? 'inactive' : 'active' } : f
    ));
  };

  const updateFeedSettings = (feedId, newSettings) => {
    setFeeds(prev => prev.map(f => 
      f.id === feedId ? { ...f, settings: newSettings } : f
    ));
    setShowFeedSettingsModal(false);
    setSelectedFeed(null);
    addToast('Feed settings updated', 'success');
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Camera Feeds</h1>
        <p className="settings-subtitle">Manage and configure your monitoring feeds</p>
      </div>

      {/* Add Feed Button */}
      <button className="add-feed-btn" onClick={() => setShowAddFeedModal(true)}>
        <Plus size={20} />
        <span>Add New Feed</span>
      </button>

      {/* Feeds List */}
      <div className="feeds-list">
        {feeds.map(feed => (
          <div key={feed.id} className={`feed-card ${feed.status}`}>
            <div className="feed-card-header">
              <div className="feed-info">
                <Camera size={20} className={feed.status === 'active' ? 'active-icon' : ''} />
                <div>
                  <h3>{feed.name}</h3>
                  <p className="feed-location">
                    <MapPin size={12} />
                    {feed.location}
                  </p>
                </div>
              </div>
              <div className="feed-actions">
                <button 
                  className={`status-toggle ${feed.status}`}
                  onClick={() => toggleFeedStatus(feed.id)}
                  title={feed.status === 'active' ? 'Disable feed' : 'Enable feed'}
                >
                  {feed.status === 'active' ? '● Active' : '○ Inactive'}
                </button>
                <button 
                  className="feed-action-btn"
                  onClick={() => {
                    setSelectedFeed(feed);
                    setShowFeedSettingsModal(true);
                  }}
                  title="Configure feed settings"
                >
                  <SettingsIcon size={18} />
                </button>
                <button 
                  className="feed-action-btn delete"
                  onClick={() => {
                    if (confirm(`Delete feed "${feed.name}"?`)) {
                      deleteFeed(feed.id);
                    }
                  }}
                  title="Delete feed"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>

            <div className="feed-card-body">
              <div className="feed-meta">
                <div className="feed-meta-item">
                  <span className="meta-label">Feed URL</span>
                  <span className="meta-value feed-url">{feed.feedUrl}</span>
                </div>
                <div className="feed-meta-item">
                  <span className="meta-label">Type</span>
                  <span className="feed-type-badge">{feed.feedType}</span>
                </div>
              </div>

              <div className="feed-instruction">
                <MessageSquare size={14} />
                <p>{feed.customInstruction}</p>
              </div>

              <div className="feed-settings-summary">
                <div className="summary-item">
                  <span>Sensitivity:</span>
                  <strong>{feed.settings.detection.sensitivity}</strong>
                </div>
                <div className="summary-item">
                  <span>Notifications:</span>
                  <strong>
                    {[
                        feed.settings.notifications.pushEnabled && 'Push',
                        feed.settings.notifications.emailEnabled && 'Email',
                        feed.settings.notifications.smsEnabled && 'SMS',
                    ].filter(Boolean).join(', ') || 'None'}
                  </strong>
                </div>
                <div className="summary-item">
                  <span>Contacts:</span>
                  <strong>{feed.settings.alertContacts.length}</strong>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {feeds.length === 0 && (
        <div className="empty-feeds">
          <Camera size={64} />
          <h3>No Feeds Added</h3>
          <p>Add your first camera feed to start monitoring</p>
        </div>
      )}

      {/* Add Feed Modal */}
      {showAddFeedModal && (
        <AddFeedModal 
          onClose={() => setShowAddFeedModal(false)}
          onSave={addNewFeed}
        />
      )}

      {/* Feed Settings Modal */}
      {showFeedSettingsModal && selectedFeed && (
        <FeedSettingsModal 
          feed={selectedFeed}
          onClose={() => {
            setShowFeedSettingsModal(false);
            setSelectedFeed(null);
          }}
          onSave={updateFeedSettings}
        />
      )}

      {/* About */}
      <div className="settings-footer">
        <p className="app-version">SafeX Monitor v1.0.0</p>
        <p className="copyright">© 2025 SafeX. All rights reserved.</p>
      </div>
    </div>
  );
};

// Add Feed Modal Component
const AddFeedModal = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    feedUrl: '',
    location: '',
    feedType: 'security',
    customInstruction: '',
  });

  const feedTypes = [
    'security',
    'exam-monitoring',
    'farm-security',
    'store-monitoring',
    'home-security',
    'traffic-monitoring',
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.feedUrl || !formData.location) {
      alert('Please fill all required fields');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="feed-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add New Camera Feed</h3>
          <button className="close-modal-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label className="form-label">Feed Name *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., Main Entrance"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Feed URL *</label>
            <div className="input-with-icon">
              <LinkIcon size={18} />
              <input
                type="text"
                className="form-input"
                placeholder="rtsp://192.168.1.100/stream"
                value={formData.feedUrl}
                onChange={(e) => setFormData({ ...formData, feedUrl: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Location *</label>
            <div className="input-with-icon">
              <MapPin size={18} />
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Building A - Ground Floor"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Feed Type</label>
            <select
              className="form-select"
              value={formData.feedType}
              onChange={(e) => setFormData({ ...formData, feedType: e.target.value })}
            >
              {feedTypes.map(type => (
                <option key={type} value={type}>
                  {type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">AI Instruction</label>
            <textarea
              className="form-textarea"
              placeholder="Tell SafeX what to monitor for..."
              value={formData.customInstruction}
              onChange={(e) => setFormData({ ...formData, customInstruction: e.target.value })}
              rows={3}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="modal-btn cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="modal-btn save">
              Add Feed
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Feed Settings Modal Component
const FeedSettingsModal = ({ feed, onClose, onSave }) => {
  const [settings, setSettings] = useState(feed.settings);
  const [instruction, setInstruction] = useState(feed.customInstruction);

  const toggleNotification = (key) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key]
      }
    }));
  };

  const setSensitivity = (level) => {
    setSettings(prev => ({
      ...prev,
      detection: { ...prev.detection, sensitivity: level }
    }));
  };

  const handleSave = () => {
    onSave(feed.id, settings);
  };

  const notificationSettings = [
    { key: 'pushEnabled', label: 'Push Notifications', icon: Bell },
    { key: 'emailEnabled', label: 'Email Alerts', icon: Bell },
    { key: 'smsEnabled', label: 'SMS Notifications', icon: MessageSquare },
    { key: 'soundEnabled', label: 'Alert Sound', icon: Zap },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="feed-settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Feed Settings</h3>
            <p>{feed.name}</p>
          </div>
          <button className="close-modal-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="modal-body settings-modal-body">
          {/* Notifications */}
          <div className="settings-group">
            <h4 className="settings-group-title">
              <Bell size={18} />
              Notifications
            </h4>
            <div className="settings-list-compact">
              {notificationSettings.map(({ key, label, icon: Icon }) => (
                <div key={key} className="setting-row">
                  <div className="setting-row-content">
                    <Icon size={16} />
                    <span>{label}</span>
                  </div>
                  <button
                    className={`toggle-btn-small ${settings.notifications[key] ? 'active' : ''}`}
                    onClick={() => toggleNotification(key)}
                  >
                    <span className="toggle-slider-small"></span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Detection */}
          <div className="settings-group">
            <h4 className="settings-group-title">
              <Camera size={18} />
              Detection
            </h4>
            <div className="sensitivity-selector-compact">
              <label>Sensitivity Level</label>
              <div className="sensitivity-buttons">
                {['low', 'medium', 'high'].map(level => (
                  <button
                    key={level}
                    className={`sensitivity-btn-compact ${settings.detection.sensitivity === level ? 'active' : ''}`}
                    onClick={() => setSensitivity(level)}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-row">
              <div className="setting-row-content">
                <Camera size={16} />
                <span>Auto-Record</span>
              </div>
              <button
                className={`toggle-btn-small ${settings.detection.autoRecord ? 'active' : ''}`}
                onClick={() => setSettings(prev => ({
                  ...prev,
                  detection: { ...prev.detection, autoRecord: !prev.detection.autoRecord }
                }))}
              >
                <span className="toggle-slider-small"></span>
              </button>
            </div>

            <div className="duration-control">
              <label>Recording Duration</label>
              <div className="duration-selector-compact">
                <input 
                  type="range" 
                  min="10" 
                  max="60" 
                  step="5"
                  value={settings.detection.recordDuration}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    detection: { ...prev.detection, recordDuration: parseInt(e.target.value) }
                  }))}
                  className="duration-slider-compact"
                />
                <span className="duration-value-compact">{settings.detection.recordDuration}s</span>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="modal-btn cancel" onClick={onClose}>
            Cancel
          </button>
          <button className="modal-btn save" onClick={handleSave}>
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
