import React, { useState, useRef, useEffect } from 'react';
import { useFeed } from '../context/FeedContext';
import { ChevronDown, Video, Check } from 'lucide-react';
import './CameraSwitcher.css';

const CameraSwitcher = () => {
    const { feeds, selectedFeedId, setSelectedFeedId, activeFeed } = useFeed();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (feedId) => {
        setSelectedFeedId(feedId);
        setIsOpen(false);
    };

    // console.log('CameraSwitcher render:', { feedsLen: feeds.length, activeFeed });

    // Always render to verify placement, even if no feeds
    const displayLabel = activeFeed ? activeFeed.name : (feeds.length > 0 ? 'Select Camera' : 'No Cameras');
    const isEnabled = feeds.length > 0;

    return (
        <div className="camera-switcher" ref={dropdownRef}>
            <button
                className={`camera-switcher-btn ${!isEnabled ? 'disabled' : ''}`}
                onClick={() => isEnabled && setIsOpen(!isOpen)}
                aria-label="Switch Camera"
                disabled={!isEnabled}
            >
                <div className="current-camera-info">
                    {activeFeed && (
                        <span className={`status-dot ${activeFeed.status?.toLowerCase() === 'active' ? 'active' : 'inactive'}`}></span>
                    )}
                    <span className="camera-name">{displayLabel}</span>
                </div>
                {isEnabled && (
                    <ChevronDown size={14} style={{ opacity: 0.5, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                )}
            </button>

            {isOpen && (
                <div className="switcher-dropdown">
                    <div className="switcher-header">Select Camera Feed</div>
                    <div className="feed-list">
                        {feeds.length > 0 ? (
                            feeds.map(feed => (
                                <button
                                    key={feed.id}
                                    className={`feed-item ${selectedFeedId === feed.id ? 'selected' : ''}`}
                                    onClick={() => handleSelect(feed.id)}
                                >
                                    <Video size={16} style={{ opacity: 0.5 }} />
                                    <div className="feed-item-info">
                                        <span className="feed-item-name">{feed.name}</span>
                                        <span className="feed-item-location">{feed.location || 'Unknown Location'}</span>
                                    </div>
                                    {selectedFeedId === feed.id && <Check size={14} />}
                                </button>
                            ))
                        ) : (
                            <div className="empty-feeds">No feeds available</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CameraSwitcher;
