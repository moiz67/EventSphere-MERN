import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Calendar, Ticket, Bookmark, Heart, Box, ArrowRight, Clock, MapPin, Users, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

const AttendeeOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    registrations: 0,
    ticketCode: 'PASS-PENDING',
    ticketType: 'Delegate Pass',
    savedSessions: 0,
    nextSession: 'No upcoming session',
    favorites: 0,
    meetings: 0
  });

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const [regRes, sessRes, favRes, meetRes] = await Promise.all([
          api.get('/registrations/my').catch(() => ({ data: [] })),
          api.get('/sessions').catch(() => ({ data: [] })),
          api.get('/favorites').catch(() => ({ data: [] })),
          api.get('/meetings').catch(() => ({ data: [] }))
        ]);
        const regs = regRes.data || [];
        const mySessions = (sessRes.data || []).filter((s) =>
          s.attendees?.some((a) => (a._id || a)?.toString() === user?._id?.toString())
        );
        setStats({
          registrations: regs.length,
          ticketCode: regs[0]?.ticketCode || 'VIP-PASS-2026',
          ticketType: regs[0]?.ticketType || 'VIP All Access',
          savedSessions: mySessions.length,
          nextSession: mySessions[0] ? `${mySessions[0].startTime} - ${mySessions[0].title}` : 'Browse schedule to add',
          favorites: (favRes.data || []).length,
          meetings: (meetRes.data || []).length
        });
      } catch (err) {
        console.error(err.message);
      }
    };
    if (user?._id) loadOverview();
  }, [user?._id]);

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
        <div>
          <h4 className="fw-bold mb-1" style={{ color: 'var(--heading-color)' }}>
            Welcome back, {user?.name || 'Delegate'}
          </h4>
          <p className="text-secondary small mb-0">Your live conference passes, saved sessions, and exhibitor connections.</p>
        </div>
        <div className="text-end d-none d-md-block">
          <small className="text-muted d-block">Active Meetings</small>
          <span className="fw-bold text-primary fs-5">{stats.meetings} Scheduled</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="row g-3">
        <div className="col-12 col-md-4">
          <div className="glass-card p-4 h-100 border-start border-4 border-primary">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="fw-semibold small" style={{ color: 'var(--text-main)' }}>Active Pass ({stats.registrations})</span>
              <Ticket className="text-primary" size={20} />
            </div>
            <h4 className="fw-bold mb-1" style={{ color: 'var(--heading-color)' }}>{stats.ticketType}</h4>
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-primary bg-opacity-25 text-primary">Active</span>
              <small className="text-muted font-monospace">{stats.ticketCode}</small>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="glass-card p-4 h-100 border-start border-4 border-info">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="fw-semibold small" style={{ color: 'var(--text-main)' }}>My Schedule</span>
              <Calendar className="text-info" size={20} />
            </div>
            <h4 className="fw-bold mb-1" style={{ color: 'var(--heading-color)' }}>{stats.savedSessions} Saved Sessions</h4>
            <div className="d-flex align-items-center gap-2">
              <Clock className="text-muted flex-shrink-0" size={14} />
              <small className="text-muted text-truncate">{stats.nextSession}</small>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="glass-card p-4 h-100 border-start border-4 border-warning">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="fw-semibold small" style={{ color: 'var(--text-main)' }}>Saved Exhibitors</span>
              <Heart className="text-warning" size={20} />
            </div>
            <h4 className="fw-bold mb-1" style={{ color: 'var(--heading-color)' }}>{stats.favorites} Bookmarked</h4>
            <div className="d-flex align-items-center gap-2">
              <small className="text-muted">Synced across 3D Floor Plan</small>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Hall Banner */}
      <div className="glass-card p-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div className="d-flex align-items-center gap-4">
          <div className="p-3 rounded-circle bg-primary bg-opacity-10 flex-shrink-0">
            <Box className="text-primary" size={32} />
          </div>
          <div>
            <h5 className="fw-bold mb-1" style={{ color: 'var(--heading-color)' }}>Interactive 3D Exhibition Hall</h5>
            <p className="text-secondary mb-0 small">Explore live booths, network with exhibitors, and view 3D product demos.</p>
          </div>
        </div>
        <Link to="/floor-plan" className="btn btn-primary-custom px-4 py-2 d-flex align-items-center gap-2 flex-shrink-0">
          Explore Hall <ArrowRight size={18} />
        </Link>
      </div>

      {/* Bottom Row */}
      <div className="row g-3">
        <div className="col-12 col-lg-8">
          <div className="glass-card p-4">
            <h6 className="fw-bold mb-3" style={{ color: 'var(--heading-color)' }}>Upcoming Highlights</h6>
            <div className="d-flex flex-column gap-3">
              {['Future of AI', 'Sustainability Workshop', 'Founder Q&A'].map((session, i) => (
                <div key={i} className="d-flex align-items-center justify-content-between p-3 rounded-3" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)' }}>
                  <div className="d-flex align-items-center gap-3">
                    <div className="btn-primary-custom px-2.5 py-1 rounded small fw-bold" style={{ fontSize: '11px' }}>10:00</div>
                    <span className="fw-medium" style={{ color: 'var(--text-main)' }}>{session}</span>
                  </div>
                  <Link to="/schedule" className="btn btn-sm btn-outline-custom">View</Link>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-12 col-lg-4">
          <div className="glass-card p-4 h-100 d-flex flex-column justify-content-center align-items-center text-center">
            <Users size={40} className="text-primary mb-3" />
            <h6 className="fw-bold mb-1" style={{ color: 'var(--heading-color)' }}>Networking Hub</h6>
            <p className="text-secondary small mb-3">Join the community chat to connect with other attendees.</p>
            <Link to="/attendee/messages" className="btn btn-outline-custom w-100 d-flex align-items-center justify-content-center gap-2">
              <MessageSquare size={16} /> Open Discussions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendeeOverview;
