import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Bookmark, Clock, MapPin, Calendar, Trash2 } from 'lucide-react';

const MySchedule = () => {
  const { user } = useAuth();
  const [savedSessions, setSavedSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSavedSessions = async () => {
    try {
      const res = await api.get('/sessions');
      const mine = (res.data || []).filter((s) =>
        s.attendees?.some((a) => (a._id || a)?.toString() === user?._id?.toString())
      );
      setSavedSessions(mine);
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) fetchSavedSessions();
  }, [user?._id]);

  const handleRemove = async (sessionId) => {
    try {
      await api.post(`/sessions/${sessionId}/register`);
      setSavedSessions((prev) => prev.filter((s) => s._id !== sessionId));
    } catch (err) {
      console.error(err.message);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h4 className="fw-bold mb-0" style={{ color: "var(--heading-color)" }}>My Saved Timetable</h4>
          <p className="text-muted small mb-0">Your personal collision-free keynote and workshop agenda.</p>
        </div>
        <Link to="/schedule" className="btn btn-outline-custom btn-sm">Browse All Sessions</Link>
      </div>

      {loading ? (
        <div className="d-flex justify-content-center py-5">
          <div className="loading-spinner" />
        </div>
      ) : savedSessions.length === 0 ? (
        <div className="glass-card p-5 text-center">
          <Bookmark size={36} className="text-primary mb-3 opacity-75" />
          <h6 className="fw-bold" style={{ color: "var(--heading-color)" }}>No saved sessions yet</h6>
          <p className="text-muted small mb-3">Bookmark keynotes or workshops from the public schedule to build your personal agenda.</p>
          <Link to="/schedule" className="btn btn-primary-custom btn-sm">Explore Schedule</Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {savedSessions.map((session) => (
            <div key={session._id} className="glass-card p-4">
              <div className="d-flex justify-content-between align-items-start gap-3">
                <div>
                  <h5 className="fw-bold mb-2" style={{ color: "var(--heading-color)" }}>{session.title}</h5>
                  <div className="d-flex flex-wrap gap-4 text-muted small">
                    <span className="d-flex align-items-center gap-1"><Clock size={14} className="text-primary" /> {session.startTime} - {session.endTime}</span>
                    <span className="d-flex align-items-center gap-1"><Calendar size={14} /> {session.date}</span>
                    <span className="d-flex align-items-center gap-1"><MapPin size={14} className="text-info" /> {session.location}</span>
                  </div>
                  <div className="text-muted small mt-2">Speaker: <strong>{session.speakerName || session.speakerId?.name || 'TBA'}</strong></div>
                </div>
                <button onClick={() => handleRemove(session._id)} className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 flex-shrink-0">
                  <Trash2 size={15} /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MySchedule;
