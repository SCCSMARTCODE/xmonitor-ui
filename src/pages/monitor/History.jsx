import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, Shield, Activity, Clock, Filter, Calendar, ChevronDown, ListFilter, RefreshCw, ThumbsUp, ThumbsDown, MessageSquare, X } from 'lucide-react';
import { format, formatDistanceToNow, differenceInMinutes } from 'date-fns';
import { useFeed } from '../../context/FeedContext';
import { analyticsAPI } from '../../services/api';
import './History.css';

const FeedbackModal = ({ isOpen, onClose, onSubmit, type }) => {
  const [comment, setComment] = useState("");

  if (!isOpen) return null;

  return (
    <div className="feedback-modal-overlay">
      <div className="feedback-modal">
        <div className="feedback-header">
          <h3>{type === 'correct' ? 'Confirm Accuracy' : 'Report Issue'}</h3>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <div className="feedback-body">
          <p>Help the AI learn. Add a comment (optional):</p>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="e.g., 'This is actually a dog, not a wolf'..."
            autoFocus
          />
        </div>
        <div className="feedback-footer">
          <button className="cancel-btn" onClick={onClose}>Cancel</button>
          <button className="submit-btn" onClick={() => onSubmit(comment)}>
            Submit Feedback
          </button>
        </div>
      </div>
    </div>
  );
};

const History = () => {
  const { selectedFeedId, activeFeed, feeds } = useFeed();
  const [searchTerm, setSearchTerm] = useState('');
  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  // Feedback State
  const [feedbackModal, setFeedbackModal] = useState({ isOpen: false, itemId: null, type: null });

  // Identify the actual feed object from the list to get metadata like start_time
  const currentFeed = useMemo(() => feeds.find(f => f.id === selectedFeedId), [feeds, selectedFeedId]);

  const LIMIT = 20;

  const fetchHistory = useCallback(async (isLoadMore = false) => {
    if (loading) return;
    setLoading(true);
    try {
      const currentPage = isLoadMore ? page + 1 : 0;
      const params = {
        limit: LIMIT,
        skip: currentPage * LIMIT,
        feed_id: selectedFeedId
      };

      const response = await analyticsAPI.detections(params);
      const newItems = response.data || [];

      if (isLoadMore) {
        setHistoryItems(prev => [...prev, ...newItems]);
        setPage(currentPage);
      } else {
        setHistoryItems(newItems);
        setPage(0);
      }

      // If we got fewer items than limit, we reached the end
      if (newItems.length < LIMIT) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }

    } catch (error) {
      console.error("Failed to fetch history", error);
    } finally {
      setLoading(false);
    }
  }, [selectedFeedId, page, loading]);

  // Initial Fetch when Feed changes
  useEffect(() => {
    fetchHistory(false);
  }, [selectedFeedId]);



  // Handle Feedback
  const handleFeedbackClick = (itemId, type) => {
    setFeedbackModal({ isOpen: true, itemId, type });
  };

  const submitFeedback = async (comment) => {
    const { itemId, type } = feedbackModal;
    try {
      // Optimistic Update
      setHistoryItems(prev => prev.map(item =>
        item.id === itemId
          ? { ...item, feedback_status: type, feedback_comment: comment }
          : item
      ));

      await analyticsAPI.submitFeedback(itemId, {
        feedback_status: type,
        feedback_comment: comment
      });

    } catch (error) {
      console.error("Failed to submit feedback", error);
      // Revert if needed, but for now simple log
    } finally {
      setFeedbackModal({ isOpen: false, itemId: null, type: null });
    }
  };


  // Client-side filtering (Search) - Applied on top of fetched items
  const filteredItems = useMemo(() => {
    if (!searchTerm) return historyItems;
    const term = searchTerm.toLowerCase();
    return historyItems.filter(item =>
      item.description?.toLowerCase().includes(term) ||
      (item.context_tags || []).some(tag => tag.toLowerCase().includes(term)) ||
      item.detection_type?.toLowerCase().includes(term)
    );
  }, [historyItems, searchTerm]);

  return (
    <div className="history-page">
      {/* Page Header */}
      <div className="history-header">
        <div>
          <h1>Security Archive</h1>
          <p className="subtitle">Forensic history for {currentFeed?.name || 'Selected Feed'}</p>
        </div>


      </div>

      {/* Control Bar */}
      <div className="history-controls">
        <div className="search-box-history">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search archive..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="action-buttons">
          <button className="icon-btn" onClick={() => fetchHistory(false)} title="Refresh">
            <RefreshCw size={18} className={loading && page === 0 ? "spin" : ""} />
          </button>
          <button className="filter-btn">
            <ListFilter size={16} />
            <span>Filter</span>
          </button>
        </div>
      </div>

      {/* Timeline Content */}
      <div className="history-timeline">
        {historyItems.length === 0 && !loading ? (
          <div className="empty-state">
            <div className="empty-icon"><Search size={40} /></div>
            <h3>No detections found</h3>
            <p>Adjust your search or check if the camera is active.</p>
          </div>
        ) : (
          <>
            {filteredItems.map((item, index) => (
              <div key={item.id || index} className="history-card">
                <div className="card-sidebar">
                  <div className={`risk-indicator ${item.detection_type}`}></div>
                </div>
                <div className="card-content">
                  <div className="card-header">
                    <span className={`type-badge ${item.detection_type}`}>
                      {item.detection_type?.replace(/_/g, ' ')}
                    </span>
                    <span className="timestamp">
                      {format(new Date(item.timestamp), 'MMM d, h:mm:ss a')}
                    </span>
                  </div>

                  <div className="card-body">
                    <p className="description">
                      {item.description}
                    </p>
                    <div className="tags-row">
                      {item.context_tags?.map(tag => (
                        <span key={tag} className="tag">#{tag}</span>
                      ))}
                    </div>
                  </div>

                  {/* Feedback Actions */}
                  <div className="card-actions">
                    {item.feedback_status ? (
                      <span className={`feedback-badge ${item.feedback_status}`}>
                        {item.feedback_status === 'correct' ? 'Verified Correct' : 'Marked Incorrect'}
                      </span>
                    ) : (
                      <>
                        <button
                          className="feedback-btn up"
                          onClick={() => handleFeedbackClick(item.id, 'correct')}
                          title="Mark as Correct"
                        >
                          <ThumbsUp size={14} />
                        </button>
                        <button
                          className="feedback-btn down"
                          onClick={() => handleFeedbackClick(item.id, 'incorrect')}
                          title="Mark as Incorrect"
                        >
                          <ThumbsDown size={14} />
                        </button>
                      </>
                    )}
                    {item.feedback_comment && (
                      <span className="comment-indicator" title={item.feedback_comment}>
                        <MessageSquare size={14} />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Load More Trigger */}
            {hasMore && (
              <div className="load-more-container">
                <button
                  className="load-more-btn"
                  onClick={() => fetchHistory(true)}
                  disabled={loading}
                >
                  {loading ? 'Loading...' : 'Load Older Events'}
                  {!loading && <ChevronDown size={16} />}
                </button>
              </div>
            )}

            {!hasMore && historyItems.length > 0 && (
              <div className="end-of-history">End of archive</div>
            )}
          </>
        )}
      </div>

      {/* Feedback Modal */}
      <FeedbackModal
        isOpen={feedbackModal.isOpen}
        onClose={() => setFeedbackModal({ isOpen: false, itemId: null, type: null })}
        onSubmit={submitFeedback}
        type={feedbackModal.type}
      />
    </div>
  );
};

export default History;
