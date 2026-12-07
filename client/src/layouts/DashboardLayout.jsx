import React, { useState, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import AIAssistantModal from '../components/ai/AIAssistantModal';
import DigitalHologramBadge from '../components/badge/DigitalHologramBadge';

const DashboardLayout = ({ role }) => {
  const { user, loading } = useAuth();
  const [badgeOpen, setBadgeOpen] = useState(false);

  useEffect(() => {
    const handleOpenBadge = () => setBadgeOpen(true);
    window.addEventListener('eventsphere:open-badge', handleOpenBadge);
    return () => window.removeEventListener('eventsphere:open-badge', handleOpenBadge);
  }, []);

  if (loading) {
    return (
      <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center gap-3" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-muted)' }}>
        <div className="loading-spinner" />
        <div className="small fw-semibold">Authenticating workspace access...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-vh-100 d-flex flex-column bg-ambient-mesh" style={{ color: 'var(--text-main)' }}>
      <Navbar onOpenBadge={() => setBadgeOpen(true)} />
      <div className="container-fluid flex-grow-1 py-4 px-3 px-md-4">
        <div className="row g-4">
          <div className="col-lg-3 col-xl-2">
            <Sidebar role={user.role} />
          </div>
          <div className="col-lg-9 col-xl-10">
            <div className="glass-card p-3 p-md-4" style={{ minHeight: 'calc(100vh - 130px)' }}>
              <Outlet />
            </div>
          </div>
        </div>
      </div>
      <AIAssistantModal />
      <DigitalHologramBadge
        isOpen={badgeOpen}
        onClose={() => setBadgeOpen(false)}
        user={user}
      />
    </div>
  );
};

export default DashboardLayout;
