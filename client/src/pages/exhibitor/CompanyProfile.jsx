import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Save } from 'lucide-react';

const CompanyProfile = () => {
  const { user } = useAuth();
  const [exhibitorId, setExhibitorId] = useState(null);
  const [profile, setProfile] = useState({
    companyName: user?.company || '',
    category: 'Technology',
    website: '',
    contactEmail: user?.email || '',
    contactPhone: user?.phone || '',
    description: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await api.get('/exhibitors/my');
        setExhibitorId(res.data._id);
        setProfile({
          companyName: res.data.companyName || '',
          category: res.data.category || 'Technology',
          website: res.data.website || '',
          contactEmail: res.data.contactEmail || user?.email || '',
          contactPhone: res.data.contactPhone || '',
          description: res.data.description || ''
        });
      } catch (err) {
        setError(err.message || 'Could not load exhibitor profile');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [user?.email]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!exhibitorId) return;
    setSaving(true);
    setError('');
    try {
      await api.put(`/exhibitors/${exhibitorId}`, profile);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h4 className="fw-bold mb-0" style={{ color: "var(--heading-color)" }}>Company Profile Management</h4>
        <p className="text-muted small">Update your corporate showcase profile visible on the public Exhibitor Directory.</p>
      </div>

      <div className="glass-card p-4 max-w-2xl">
        {saved && <div className="alert alert-success small mb-3">Company profile saved to database!</div>}
        {error && <div className="alert alert-danger small mb-3">{error}</div>}

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div className="row g-2">
            <div className="col-md-6">
              <label className="form-label small fw-bold">Company Name</label>
              <input type="text" required value={profile.companyName} onChange={e => setProfile({...profile, companyName: e.target.value})} className="form-control" />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-bold">Industry Category</label>
              <input type="text" required value={profile.category} onChange={e => setProfile({...profile, category: e.target.value})} className="form-control" />
            </div>
          </div>

          <div className="row g-2">
            <div className="col-md-6">
              <label className="form-label small fw-bold">Website URL</label>
              <input type="text" value={profile.website} onChange={e => setProfile({...profile, website: e.target.value})} className="form-control" placeholder="https://example.com" />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-bold">Contact Email</label>
              <input type="email" value={profile.contactEmail} onChange={e => setProfile({...profile, contactEmail: e.target.value})} className="form-control" />
            </div>
          </div>

          <div>
            <label className="form-label small fw-bold">Company Overview Description</label>
            <textarea rows="4" required value={profile.description} onChange={e => setProfile({...profile, description: e.target.value})} className="form-control"></textarea>
          </div>

          <button type="submit" disabled={saving || !exhibitorId} className="btn btn-primary-custom py-2.5 fw-bold d-flex align-items-center justify-content-center gap-2 mt-2">
            <Save size={18} /> {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CompanyProfile;
