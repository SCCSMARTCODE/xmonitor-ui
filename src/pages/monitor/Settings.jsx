import React, { useState, useEffect } from 'react';
import { Bell, Lock, Globe, Zap, Camera, Shield, ChevronRight, User, MessageSquare, Plus, Edit2, Trash2, Settings as SettingsIcon, X, MapPin, Link as LinkIcon, Phone, Mail, Users, AlertCircle, AlertTriangle, Check } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { feedsAPI, contactsAPI } from '../../services/api';
import './Settings.css';

const Settings = () => {
  const { addToast } = useOutletContext();
  const [feeds, setFeeds] = useState([]);
  const [selectedFeedId, setSelectedFeedId] = useState(null);
  const [showAddFeedModal, setShowAddFeedModal] = useState(false);
  const [showFeedSettingsModal, setShowFeedSettingsModal] = useState(false);
  const [feedToDelete, setFeedToDelete] = useState(null);
  const [loading, setLoading] = useState(true);

  // Derived state for selected feed to ensure it's always up to date
  const selectedFeed = feeds.find(f => f.id === selectedFeedId) || null;

  const fetchFeeds = async () => {
    try {
      const response = await feedsAPI.list();
      setFeeds(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch feeds:', error);
      addToast('Failed to load camera feeds', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeeds();
  }, []);

  const addNewFeed = async (feedData) => {
    try {
      await feedsAPI.create(feedData);
      await fetchFeeds();
      setShowAddFeedModal(false);
      addToast('New feed added successfully', 'success');
    } catch (error) {
      addToast('Failed to add feed', 'error');
    }
  };

  const confirmDeleteFeed = (feed) => {
    setFeedToDelete(feed);
  };

  const executeDeleteFeed = async () => {
    if (!feedToDelete) return;
    try {
      await feedsAPI.delete(feedToDelete.id);
      setFeeds(prev => prev.filter(f => f.id !== feedToDelete.id));
      addToast('Feed deleted', 'info');
      setFeedToDelete(null);
    } catch (error) {
      addToast('Failed to delete feed', 'error');
    }
  };

  const toggleFeedStatus = async (feedId) => {
    try {
      await feedsAPI.toggle(feedId);
      setFeeds(prev => prev.map(f =>
        f.id === feedId ? { ...f, status: f.status === 'active' ? 'inactive' : 'active' } : f
      ));
      addToast('Feed status updated', 'success');
    } catch (error) {
      addToast('Failed to toggle feed status', 'error');
    }
  };


  const updateFeedSettings = async (feedId, newSettings, generalConfig) => {
    try {
      // Update settings
      await feedsAPI.updateSettings(feedId, newSettings);

      // Update General Params (FPS, Name, URL, etc.)
      if (generalConfig) {
        // feedsAPI.update expects the body directly
        await feedsAPI.update(feedId, generalConfig);
      }

      await fetchFeeds();
      setShowFeedSettingsModal(false);
      await fetchFeeds();
      setShowFeedSettingsModal(false);
      setSelectedFeedId(null);
      addToast('Feed settings updated', 'success');
    } catch (error) {
      console.error(error);
      addToast('Failed to update settings', 'error');
    }
  };

  const addContactToFeed = async (feedId, contact) => {
    try {
      await contactsAPI.create(feedId, contact);
      await fetchFeeds();
      addToast('Contact added successfully', 'success');
    } catch (error) {
      addToast('Failed to add contact', 'error');
    }
  };

  const removeContactFromFeed = async (feedId, contactId) => {
    try {
      await contactsAPI.delete(feedId, contactId);
      const feed = feeds.find(f => f.id === feedId);
      if (feed) {
        feed.contacts = feed.contacts?.filter(c => c.id !== contactId);
      }
      setFeeds([...feeds]);
      addToast('Contact removed', 'info');
    } catch (error) {
      addToast('Failed to remove contact', 'error');
    }
  };

  if (loading) {
    return (
      <div className="settings-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div className="header-content">
          <h1>Camera Feeds</h1>
          <p className="settings-subtitle">Manage monitoring feeds & configurations</p>
        </div>
        <button className="add-feed-btn" onClick={() => setShowAddFeedModal(true)}>
          <Plus size={20} />
          <span>Add New Feed</span>
        </button>
      </div>

      <div className="feeds-grid">
        {feeds.length === 0 ? (
          <div className="empty-state">
            <Camera size={48} />
            <p>No camera feeds configured</p>
            <button onClick={() => setShowAddFeedModal(true)}>Add Your First Feed</button>
          </div>
        ) : (
          feeds.map((feed) => (
            <div key={feed.id} className="feed-card-premium">
              <div className="feed-card-top">
                <div className="feed-icon-wrapper">
                  <Camera size={24} />
                </div>
                <div className="feed-info-primary">
                  <h3 className="feed-name">{feed.name}</h3>
                  <div className="feed-meta">
                    <MapPin size={12} />
                    <span>{feed.location || 'Unknown Location'}</span>
                  </div>
                </div>
                <div className={`status-badge ${feed.status}`}>
                  <span className="status-dot"></span>
                </div>
              </div>

              <div className="feed-stats-grid">
                <div className="stat-item">
                  <span className="stat-value">{feed.fps || 0}</span>
                  <span className="stat-label">FPS</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{feed.current_detections || 0}</span>
                  <span className="stat-label">Detections</span>
                </div>
              </div>

              <div className="feed-card-actions">
                <button
                  className={`action-btn toggle ${feed.status === 'active' ? 'active' : ''}`}
                  onClick={() => toggleFeedStatus(feed.id)}
                  title={feed.status === 'active' ? 'Deactivate' : 'Activate'}
                >
                  <Zap size={18} />
                </button>
                <button
                  className="action-btn settings"
                  onClick={() => {
                    setSelectedFeedId(feed.id);
                    setShowFeedSettingsModal(true);
                  }}
                  title="Settings"
                >
                  <SettingsIcon size={18} />
                </button>
                <button
                  className="action-btn delete"
                  onClick={() => confirmDeleteFeed(feed)}
                  title="Delete Feed"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Feed Modal */}
      {showAddFeedModal && (
        <AddFeedModal
          onClose={() => setShowAddFeedModal(false)}
          onAdd={addNewFeed}
        />
      )}

      {/* Feed Settings Modal */}
      {showFeedSettingsModal && selectedFeed && (
        <FeedSettingsModal
          feed={selectedFeed}
          onClose={() => {
            setShowFeedSettingsModal(false);
            setSelectedFeedId(null);
          }}
          onSave={updateFeedSettings}
          onAddContact={addContactToFeed}
          onRemoveContact={removeContactFromFeed}
        />
      )}

      {/* Delete Confirmation Modal */}
      {feedToDelete && (
        <DeleteConfirmationModal
          feedName={feedToDelete.name}
          onConfirm={executeDeleteFeed}
          onCancel={() => setFeedToDelete(null)}
        />
      )}
    </div>
  );
};

// Add Feed Modal Component
const AddFeedModal = ({ onClose, onAdd }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    feed_url: '',
    location: '',
    feed_type: 'security',
    custom_instruction: '',
    fps: 40,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onAdd(formData);
      // Modal closes on success in parent, but if it fails we might want to stay open.
      // Assuming onAdd handles the close if successful, or throws if not.
      // If parent closes, this component unmounts, so state update is moot (but safe).
    } catch (error) {
      console.error(error);
      setIsSubmitting(false); // Re-enable if it failed and remained open
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Camera Feed</h2>
          <button className="close-btn" onClick={onClose} disabled={isSubmitting}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="feed-form">
          <div className="form-group">
            <label>Feed Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              disabled={isSubmitting}
              placeholder="e.g., Main Entrance"
            />
          </div>

          <div className="form-group">
            <label>Feed URL *</label>
            <input
              type="url"
              value={formData.feed_url}
              onChange={(e) => setFormData({ ...formData, feed_url: e.target.value })}
              required
              disabled={isSubmitting}
              placeholder="rtsp:// or http://"
            />
          </div>

          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              disabled={isSubmitting}
              placeholder="e.g., Building A, Floor 1"
            />
          </div>

          <div className="form-group">
            <label>Frame Rate (FPS)</label>
            <input
              type="number"
              value={formData.fps}
              onChange={(e) => setFormData({ ...formData, fps: parseInt(e.target.value) })}
              min="1"
              max="60"
              disabled={isSubmitting}
              placeholder="e.g., 40"
            />
            <p className="helper-text">Recommended: 40 FPS for smooth analyzis.</p>
          </div>

          <div className="form-group">
            <label>Feed Type *</label>
            <select
              value={formData.feed_type}
              onChange={(e) => setFormData({ ...formData, feed_type: e.target.value })}
              disabled={isSubmitting}
            >
              <option value="security">Security Camera</option>
              <option value="exam">Exam Monitoring</option>
              <option value="farm">Farm Surveillance</option>
              <option value="parking">Parking Lot</option>
              <option value="retail">Retail Store</option>
              <option value="warehouse">Warehouse</option>
              <option value="general">General Monitoring</option>
            </select>
          </div>

          <div className="form-group">
            <label>Custom AI Instruction *</label>
            <textarea
              value={formData.custom_instruction}
              onChange={(e) => setFormData({ ...formData, custom_instruction: e.target.value })}
              rows={3}
              required
              disabled={isSubmitting}
              placeholder="Detailed instructions for AI monitoring (e.g., 'Detect unauthorized personnel')..."
            />
            <p className="helper-text">Specific instructions are required for accurate monitoring.</p>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Add Feed'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Feed Settings Modal Component
const FeedSettingsModal = ({ feed, onClose, onSave, onAddContact, onRemoveContact }) => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState(feed.settings || {
    push_enabled: true,
    email_enabled: false,
    sms_enabled: false,
    sound_enabled: true,
    sensitivity: 'medium',
    auto_record: true,
    record_duration: 30,
  });

  // General Config State
  const [generalConfig, setGeneralConfig] = useState({
    name: feed.name || '',
    feed_url: feed.feed_url || '',
    location: feed.location || '',
    feed_type: feed.feed_type || 'security',
    custom_instruction: feed.custom_instruction || '',
    fps: feed.fps || 0,
  });

  const [showAddContactForm, setShowAddContactForm] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '', email: '' });

  const handleSave = () => {
    // Pass generalConfig separately or merge logic in parent
    onSave(feed.id, settings, generalConfig);
  };

  const handleAddContact = (e) => {
    e.preventDefault();
    // Sanitize payload: Convert empty strings to null for optional fields
    const payload = {
      ...newContact,
      email: newContact.email.trim() === '' ? null : newContact.email,
      phone: newContact.phone.trim() === '' ? null : newContact.phone,
    };
    onAddContact(feed.id, payload);
    setNewContact({ name: '', phone: '', email: '' });
    setShowAddContactForm(false);
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Camera },
    { id: 'detection', label: 'Detection', icon: Zap },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'contacts', label: 'Contacts', icon: Users },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Feed Settings: {feed.name}</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="settings-content-body">
          {activeTab === 'general' && (
            <div className="tab-pane">
              <h3>General Configuration</h3>

              <div className="form-group">
                <label>Feed Name</label>
                <input
                  type="text"
                  value={generalConfig.name}
                  onChange={(e) => setGeneralConfig({ ...generalConfig, name: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label>Feed URL</label>
                <input
                  type="url"
                  value={generalConfig.feed_url}
                  onChange={(e) => setGeneralConfig({ ...generalConfig, feed_url: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  value={generalConfig.location}
                  onChange={(e) => setGeneralConfig({ ...generalConfig, location: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label>Frame Rate (FPS)</label>
                <input
                  type="number"
                  value={generalConfig.fps}
                  onChange={(e) => setGeneralConfig({ ...generalConfig, fps: parseInt(e.target.value) })}
                  min="1"
                  max="60"
                  className="form-input"
                />
                <p className="helper-text">Optimized for 15-30 FPS. Higher FPS requires more bandwidth.</p>
              </div>

              <div className="form-group">
                <label>Feed Type</label>
                <select
                  value={generalConfig.feed_type}
                  onChange={(e) => setGeneralConfig({ ...generalConfig, feed_type: e.target.value })}
                  className="form-input"
                >
                  <option value="security">Security Camera</option>
                  <option value="exam">Exam Monitoring</option>
                  <option value="farm">Farm Surveillance</option>
                  <option value="parking">Parking Lot</option>
                  <option value="retail">Retail Store</option>
                  <option value="warehouse">Warehouse</option>
                  <option value="general">General Monitoring</option>
                </select>
              </div>

              <div className="form-group">
                <label>Custom AI Instruction</label>
                <textarea
                  value={generalConfig.custom_instruction}
                  onChange={(e) => setGeneralConfig({ ...generalConfig, custom_instruction: e.target.value })}
                  rows={3}
                  className="form-input"
                />
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="tab-pane">
              <h3>Notification Channels</h3>
              <div className="settings-options">
                <label className="checkbox-card">
                  <div className="checkbox-info">
                    <span className="checkbox-title">Push Notifications</span>
                    <span className="checkbox-desc">Receive alerts on your device</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.push_enabled}
                    onChange={(e) => setSettings({ ...settings, push_enabled: e.target.checked })}
                  />
                </label>
                <label className="checkbox-card">
                  <div className="checkbox-info">
                    <span className="checkbox-title">Email Alerts</span>
                    <span className="checkbox-desc">Send alerts to registered email</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.email_enabled}
                    onChange={(e) => setSettings({ ...settings, email_enabled: e.target.checked })}
                  />
                </label>
                <label className="checkbox-card">
                  <div className="checkbox-info">
                    <span className="checkbox-title">SMS Alerts</span>
                    <span className="checkbox-desc">Send text messages</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.sms_enabled}
                    onChange={(e) => setSettings({ ...settings, sms_enabled: e.target.checked })}
                  />
                </label>
                <label className="checkbox-card">
                  <div className="checkbox-info">
                    <span className="checkbox-title">Sound Alert</span>
                    <span className="checkbox-desc">Play sound on dashboard</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.sound_enabled}
                    onChange={(e) => setSettings({ ...settings, sound_enabled: e.target.checked })}
                  />
                </label>
              </div>
            </div>
          )}

          {activeTab === 'detection' && (
            <div className="tab-pane">
              <h3>Detection Sensitivity</h3>
              <div className="form-group">
                <label>Sensitivity Level</label>
                <select
                  value={settings.sensitivity}
                  onChange={(e) => setSettings({ ...settings, sensitivity: e.target.value })}
                >
                  <option value="low">Low (Fewer alerts)</option>
                  <option value="medium">Medium (Standard)</option>
                  <option value="high">High (Maximum detection)</option>
                </select>
              </div>
              <label className="checkbox-card">
                <div className="checkbox-info">
                  <span className="checkbox-title">Auto-record on Detection</span>
                  <span className="checkbox-desc">Save video clips when movement is detected</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.auto_record}
                  onChange={(e) => setSettings({ ...settings, auto_record: e.target.checked })}
                />
              </label>
              {settings.auto_record && (
                <div className="form-group indent">
                  <label>Record Duration (seconds)</label>
                  <input
                    type="number"
                    value={settings.record_duration}
                    onChange={(e) => setSettings({ ...settings, record_duration: parseInt(e.target.value) })}
                    min="10"
                    max="300"
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'contacts' && (
            <div className="tab-pane">
              <div className="section-header-with-action">
                <h3>Emergency Contacts</h3>
                <button className="add-btn-small" onClick={() => setShowAddContactForm(!showAddContactForm)}>
                  <Plus size={16} /> Add
                </button>
              </div>

              {showAddContactForm && (
                <form onSubmit={handleAddContact} className="contact-form">
                  <input
                    type="text"
                    placeholder="Name"
                    value={newContact.name}
                    onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                    required
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={newContact.email}
                    onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                  />
                  <button type="submit" className="btn-primary-small">Save</button>
                </form>
              )}

              <div className="contacts-list">
                {feed.contacts?.length === 0 || !feed.contacts ? (
                  <p className="empty-message">No emergency contacts added</p>
                ) : (
                  feed.contacts.map((contact) => (
                    <div key={contact.id} className="contact-item">
                      <div className="contact-info">
                        <User size={16} />
                        <div>
                          <p className="contact-name">{contact.name}</p>
                          <p className="contact-details">{contact.phone}</p>
                        </div>
                      </div>
                      <button
                        className="remove-contact-btn"
                        onClick={() => onRemoveContact(feed.id, contact.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleSave}>
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

const DeleteConfirmationModal = ({ feedName, onConfirm, onCancel }) => {
  return (
    <div className="modal-overlay delete-modal-overlay">
      <div className="modal-content delete-modal">
        <div className="delete-icon-wrapper">
          <AlertTriangle size={32} />
        </div>
        <h3>Delete Camera Feed?</h3>
        <p>Are you sure you want to delete <strong>{feedName}</strong>? This action cannot be undone.</p>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm}>Delete Feed</button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
