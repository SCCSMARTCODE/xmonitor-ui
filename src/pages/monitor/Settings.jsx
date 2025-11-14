import React, { useState } from 'react';
import { Bell, Lock, Globe, Zap, Camera, Shield, ChevronRight, User, MessageSquare, Plus, Edit2, Trash2, Settings as SettingsIcon, X, MapPin, Link as LinkIcon, Phone, Mail, Users, AlertCircle } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { cameraZones } from '../../data/monitorData';
import { emergencyOrganizations, contactPriorities, contactTypes } from '../../data/emergencyOrganizations';
import './Settings.css';

const Settings = () => {
  const { addToast } = useOutletContext();
  const [feeds, setFeeds] = useState(cameraZones);
  const [selectedFeed, setSelectedFeed] = useState(null);
  const [showAddFeedModal, setShowAddFeedModal] = useState(false);
  const [showFeedSettingsModal, setShowFeedSettingsModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);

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

  const addContactToFeed = (feedId, contact) => {
    setFeeds(prev => prev.map(f => {
      if (f.id === feedId) {
        return {
          ...f,
          settings: {
            ...f.settings,
            alertContacts: [...(f.settings.alertContacts || []), contact]
          }
        };
      }
      return f;
    }));
    addToast('Contact added successfully', 'success');
  };

  const removeContactFromFeed = (feedId, contactId) => {
    setFeeds(prev => prev.map(f => {
      if (f.id === feedId) {
        return {
          ...f,
          settings: {
            ...f.settings,
            alertContacts: f.settings.alertContacts.filter(c => c.id !== contactId)
          }
        };
      }
      return f;
    }));
    addToast('Contact removed', 'info');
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

      {/* Add Feed Modal - Now positioned at top */}
      {showAddFeedModal && (
        <div className="modal-overlay modal-overlay-top">
          <AddFeedModal 
            onClose={() => setShowAddFeedModal(false)}
            onSave={addNewFeed}
          />
        </div>
      )}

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

      {/* Feed Settings Modal with Contact Management */}
      {showFeedSettingsModal && selectedFeed && (
        <FeedSettingsModal 
          feed={selectedFeed}
          onClose={() => {
            setShowFeedSettingsModal(false);
            setSelectedFeed(null);
          }}
          onSave={updateFeedSettings}
          onAddContact={() => setShowContactModal(true)}
          onRemoveContact={removeContactFromFeed}
        />
      )}

      {/* Contact Management Modal */}
      {showContactModal && selectedFeed && (
        <ContactManagementModal
          feed={selectedFeed}
          onClose={() => setShowContactModal(false)}
          onSave={(contact) => {
            addContactToFeed(selectedFeed.id, contact);
            setShowContactModal(false);
          }}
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

// Enhanced Feed Settings Modal
const FeedSettingsModal = ({ feed, onClose, onSave, onAddContact, onRemoveContact }) => {
  const [settings, setSettings] = useState(feed.settings);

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

          {/* Alert Contacts Section - NEW */}
          <div className="settings-group">
            <h4 className="settings-group-title">
              <Users size={18} />
              Alert Contacts
            </h4>
            
            <button className="add-contact-btn" onClick={onAddContact}>
              <Plus size={16} />
              <span>Add Contact</span>
            </button>

            {settings.alertContacts && settings.alertContacts.length > 0 ? (
              <div className="contacts-list">
                {settings.alertContacts.map((contact, idx) => (
                  <div key={contact.id || idx} className="contact-item">
                    <div className="contact-icon">{contact.type === 'emergency' ? '🚨' : contact.icon || '👤'}</div>
                    <div className="contact-info">
                      <div className="contact-name">{contact.name}</div>
                      <div className="contact-details">
                        {contact.phone && <span>📞 {contact.phone}</span>}
                        {contact.email && <span>✉️ {contact.email}</span>}
                      </div>
                      <div className="contact-meta">
                        <span className={`priority-badge priority-${contact.priority}`}>
                          {contact.priority}
                        </span>
                        {contact.description && (
                          <span className="contact-desc">{contact.description}</span>
                        )}
                      </div>
                    </div>
                    <button
                      className="remove-contact-btn"
                      onClick={() => onRemoveContact(feed.id, contact.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-contacts">
                <Users size={32} />
                <p>No contacts added yet</p>
              </div>
            )}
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

// Contact Management Modal - NEW
const ContactManagementModal = ({ feed, onClose, onSave }) => {
  const [activeTab, setActiveTab] = useState('personal'); // 'personal' or 'organizations'
  const [formData, setFormData] = useState({
    id: Date.now(),
    type: 'personal',
    name: '',
    phone: '',
    email: '',
    priority: 'high',
    description: '',
    notifyConditions: 'always',
  });

  const relevantOrgs = emergencyOrganizations.filter(org => 
    !org.relevantFor || 
    org.relevantFor.includes('all') || 
    org.relevantFor.some(type => feed.feedType.includes(type))
  );

  const handleAddPersonal = (e) => {
    e.preventDefault();
    if (!formData.name || (!formData.phone && !formData.email)) {
      alert('Please provide name and at least one contact method');
      return;
    }
    onSave({ ...formData, icon: contactTypes.find(t => t.value === formData.type)?.icon });
  };

  const handleAddOrganization = (org) => {
    onSave({
      id: Date.now(),
      type: 'emergency',
      name: org.name,
      phone: org.emergencyLine || org.phone,
      email: org.email,
      priority: 'critical',
      description: org.description,
      category: org.category,
      icon: '🚨',
      notifyConditions: 'critical',
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="contact-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add Alert Contact</h3>
          <button className="close-modal-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="modal-tabs">
          <button 
            className={`modal-tab ${activeTab === 'personal' ? 'active' : ''}`}
            onClick={() => setActiveTab('personal')}
          >
            👤 Personal Contact
          </button>
          <button 
            className={`modal-tab ${activeTab === 'organizations' ? 'active' : ''}`}
            onClick={() => setActiveTab('organizations')}
          >
            🚨 Emergency Organizations
          </button>
        </div>

        <div className="modal-body">
          {activeTab === 'personal' ? (
            <form onSubmit={handleAddPersonal}>
              <div className="form-group">
                <label className="form-label">Contact Type</label>
                <select
                  className="form-select"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  {contactTypes.filter(t => t.value !== 'emergency').map(type => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <div className="input-with-icon">
                    <Phone size={18} />
                    <input
                      type="tel"
                      className="form-input"
                      placeholder="+234-XXX-XXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Email</label>
                  <div className="input-with-icon">
                    <Mail size={18} />
                    <input
                      type="email"
                      className="form-input"
                      placeholder="email@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Priority Level</label>
                <div className="priority-selector">
                  {contactPriorities.map(priority => (
                    <button
                      key={priority.value}
                      type="button"
                      className={`priority-btn ${formData.priority === priority.value ? 'active' : ''}`}
                      style={{ borderColor: priority.color }}
                      onClick={() => setFormData({ ...formData, priority: priority.value })}
                    >
                      <span className="priority-dot" style={{ background: priority.color }}></span>
                      {priority.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description / Relationship</label>
                <textarea
                  className="form-textarea"
                  placeholder="e.g., Lives next door, can respond quickly"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Notify When</label>
                <select
                  className="form-select"
                  value={formData.notifyConditions}
                  onChange={(e) => setFormData({ ...formData, notifyConditions: e.target.value })}
                >
                  <option value="always">All Alerts</option>
                  <option value="critical">Critical Alerts Only</option>
                  <option value="if-unavailable">If Primary Contacts Unavailable</option>
                </select>
              </div>

              <div className="modal-footer">
                <button type="button" className="modal-btn cancel" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="modal-btn save">
                  Add Contact
                </button>
              </div>
            </form>
          ) : (
            <div className="organizations-list">
              <div className="org-hint">
                <AlertCircle size={16} />
                <p>Select emergency organizations relevant to your monitoring needs. SafeX will contact them based on alert type and priority.</p>
              </div>

              {relevantOrgs.map(org => (
                <div key={org.id} className="org-item">
                  <div className="org-icon">🚨</div>
                  <div className="org-info">
                    <div className="org-name">{org.name}</div>
                    <div className="org-details">
                      <span>📞 {org.emergencyLine || org.phone}</span>
                      {org.location && <span>📍 {org.location}</span>}
                    </div>
                    <p className="org-description">{org.description}</p>
                  </div>
                  <button 
                    className="add-org-btn"
                    onClick={() => handleAddOrganization(org)}
                  >
                    <Plus size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
