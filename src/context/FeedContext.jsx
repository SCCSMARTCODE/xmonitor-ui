import React, { createContext, useContext, useState, useEffect } from 'react';
import { feedsAPI, analyticsAPI } from '../services/api';

const FeedContext = createContext();

export const useFeed = () => {
    const context = useContext(FeedContext);
    if (!context) {
        throw new Error('useFeed must be used within a FeedProvider');
    }
    return context;
};

export const FeedProvider = ({ children }) => {
    const [feeds, setFeeds] = useState([]);
    const [selectedFeedId, setSelectedFeedId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchFeeds = async () => {
        try {
            setLoading(true);
            let feedsList = [];

            try {
                const response = await feedsAPI.list();
                feedsList = response.data || [];
            } catch (e) {
                console.warn('FeedContext: feedsAPI.list failed, trying fallback', e);
            }

            // Fallback to system status if no feeds found
            if (feedsList.length === 0) {
                try {
                    const statusRes = await analyticsAPI.systemStatus();
                    if (statusRes.data?.feeds) {
                        feedsList = statusRes.data.feeds.map(f => ({
                            id: f.feed_id,
                            name: f.feed_name,
                            status: f.status,
                            // Map other fields if possible, or leave missing
                        }));
                    }
                } catch (e) {
                    console.warn('FeedContext: fallback systemStatus failed', e);
                }
            }

            setFeeds(feedsList);

            // Select first active feed by default if none selected
            if (!selectedFeedId && feedsList.length > 0) {
                const active = feedsList.find(f => f.status?.toLowerCase() === 'active') || feedsList[0];
                setSelectedFeedId(active.id);
            }

            setLoading(false);
        } catch (err) {
            console.error('FeedContext: Failed to fetch feeds', err);
            setError(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFeeds();
    }, []);

    // Helper to get the actual feed object
    const activeFeed = feeds.find(f => f.id === selectedFeedId) || null;

    const value = {
        feeds,
        selectedFeedId,
        setSelectedFeedId,
        activeFeed,
        loading,
        error,
        refreshFeeds: fetchFeeds
    };

    return (
        <FeedContext.Provider value={value}>
            {children}
        </FeedContext.Provider>
    );
};
