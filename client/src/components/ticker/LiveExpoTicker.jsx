import React, { useState, useEffect } from 'react';
import { Activity, Users, Mic, Store, Wifi, Calendar } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../services/api';

const LiveExpoTicker = () => {
  const { isNeon } = useTheme();
  const socket = useSocket();
  const [index, setIndex] = useState(0);
  const [boothCount, setBoothCount] = useState(50);
  const [updates, setUpdates] = useState([
    { tag: 'FLOOR PLAN', text: 'Interactive 3D Convention Hall live across 4 building levels', icon: Store },
    { tag: 'SCHEDULE', text: 'Keynote & technical sessions open for delegate bookmarking', icon: Mic },
    { tag: 'SYNC', text: 'Real-time Socket.IO booth availability sync active', icon: Wifi }
  ]);

  useEffect(() => {
    const loadFeed = async () => {
      try {
        const [boothsRes, sessionsRes, exposRes] = await Promise.all([
          api.get('/booths').catch(() => ({ data: [] })),
          api.get('/sessions').catch(() => ({ data: [] })),
          api.get('/expos').catch(() => ({ data: [] }))
        ]);
        const booths = Array.isArray(boothsRes.data) ? boothsRes.data : [];
        const sessions = Array.isArray(sessionsRes.data) ? sessionsRes.data : [];
        const expos = Array.isArray(exposRes.data) ? exposRes.data : [];
        if (booths.length) setBoothCount(booths.length);

        const openCount = booths.filter((b) => b.status === 'AVAILABLE').length;
        const nextUpdates = [];
        if (expos[0]) {
          nextUpdates.push({ tag: 'EXPO', text: `${expos[0].title} — ${expos[0].location}`, icon: Calendar });
        }
        if (sessions[0]) {
          nextUpdates.push({ tag: 'KEYNOTE', text: `${sessions[0].title} (${sessions[0].startTime} • ${sessions[0].location})`, icon: Mic });
        }
        if (booths.length > 0) {
          nextUpdates.push({ tag: 'BOOTHS', text: `${openCount} of ${booths.length} exhibition booths currently open for reservation`, icon: Store });
        }
        if (nextUpdates.length > 0) setUpdates(nextUpdates);
      } catch {
        // Keep default feed
      }
    };
    loadFeed();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const onBoothUpdated = (booth) => {
      setUpdates((prev) => [
        { tag: 'LIVE UPDATE', text: `Booth ${booth.boothNumber} is now ${booth.status}${booth.companyName ? ` (${booth.companyName})` : ''}`, icon: Store },
        ...prev.slice(0, 4)
      ]);
      setIndex(0);
    };
    socket.on('booth_updated', onBoothUpdated);
    return () => socket.off('booth_updated', onBoothUpdated);
  }, [socket]);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex(prev => (prev + 1) % updates.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [updates.length]);

  const curr = updates[index];

  return (
    <div 
      className="position-fixed start-0 end-0 glass-card rounded-0 border-start-0 border-end-0 border-bottom-0 px-3 py-1.5 d-none d-lg-flex align-items-center justify-content-between shadow-lg"
      style={{ 
        bottom: 0, 
        zIndex: 1040,
        height: '36px',
        background: isNeon ? 'rgba(5, 10, 7, 0.94)' : 'rgba(255, 255, 255, 0.95)',
        borderTop: isNeon ? '1px solid rgba(0, 255, 136, 0.3)' : '1px solid rgba(18, 140, 126, 0.25)'
      }}
    >
      {/* Live Badge */}
      <div className="d-flex align-items-center gap-2 flex-shrink-0 pe-3 border-end" style={{ borderColor: 'var(--border-subtle)' }}>
        <span className="d-flex align-items-center gap-1.5 fw-bold font-monospace" style={{ fontSize: '11px', color: isNeon ? '#00ff88' : '#128c7e' }}>
          <span className="rounded-circle d-inline-block animate-pulse" style={{ width: '7px', height: '7px', background: isNeon ? '#00ff88' : '#25d366' }} />
          LIVE EXPO FEED
        </span>
      </div>

      {/* Animated Update Content */}
      <div className="flex-grow-1 px-3 d-flex align-items-center gap-2 overflow-hidden animate-fade-in" key={index}>
        <curr.icon size={14} className="text-primary flex-shrink-0" />
        <span className="badge" style={{ fontSize: '9px', background: isNeon ? 'rgba(0,255,136,0.15)' : 'rgba(18,140,126,0.12)', color: isNeon ? '#00ff88' : '#075e54' }}>
          {curr.tag}
        </span>
        <span className="small text-truncate" style={{ color: 'var(--text-main)', fontSize: '0.82rem' }}>
          {curr.text}
        </span>
      </div>

      {/* Right Stats Preview */}
      <div className="d-flex align-items-center gap-3 flex-shrink-0 ps-3 border-start" style={{ borderColor: 'var(--border-subtle)', fontSize: '11px' }}>
        <span className="text-muted d-flex align-items-center gap-1">
          <Store size={12} className="text-primary" />
          <strong style={{ color: 'var(--heading-color)' }}>{boothCount}</strong> Booths
        </span>
        <span className="text-muted d-flex align-items-center gap-1">
          <Activity size={12} className="text-success" />
          <strong style={{ color: 'var(--heading-color)' }}>Live</strong> Sync
        </span>
      </div>
    </div>
  );
};

export default LiveExpoTicker;
