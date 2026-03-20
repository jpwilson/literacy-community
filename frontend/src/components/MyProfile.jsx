import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import ProblemStatementSelector from './ProblemStatementSelector';

export default function MyProfile() {
  const { user, profile, fetchProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [districts, setDistricts] = useState([]);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    role_title: '',
    bio: '',
    years_in_education: '',
    phone: '',
    district_id: '',
    problem_statement_ids: [],
    avatar: null,
  });

  useEffect(() => {
    api.get('/districts/?page_size=100').then((res) => {
      setDistricts(res.data.results || res.data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (profile && user) {
      setForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        role_title: profile.role_title || '',
        bio: profile.bio || '',
        years_in_education: profile.years_in_education || '',
        phone: profile.phone || '',
        district_id: profile.district?.id || '',
        problem_statement_ids: profile.problem_statements?.map(p => p.id) || [],
        avatar: null,
      });
      setAvatarPreview(profile.avatar_url || null);
    }
  }, [profile, user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, avatar: file });
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      // Use FormData for multipart upload
      const formData = new FormData();
      formData.append('first_name', form.first_name);
      formData.append('last_name', form.last_name);
      formData.append('role_title', form.role_title);
      formData.append('bio', form.bio);
      if (form.years_in_education) formData.append('years_in_education', form.years_in_education);
      if (form.phone) formData.append('phone', form.phone);
      if (form.district_id) formData.append('district_id', form.district_id);
      if (form.avatar) formData.append('avatar', form.avatar);

      await api.patch('/members/profiles/me/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Update problem statements separately
      await api.post('/members/profiles/me/problems/', {
        problem_statement_ids: form.problem_statement_ids,
      });

      await fetchProfile();
      setEditing(false);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const msg = err.response?.data
        ? Object.values(err.response.data).flat().join(' ')
        : 'Failed to save profile.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const initials = `${user?.first_name?.[0] || 'U'}${user?.last_name?.[0] || ''}`;

  if (!profile) return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="neo-card text-center animate-pulse">
        <p className="font-headline font-bold uppercase">Loading profile...</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-28 md:pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="inline-block bg-neo-pink text-white px-4 py-1 font-headline font-bold text-sm border-2 border-neo-black mb-3">
            MY PROFILE
          </div>
          <h1 className="text-4xl md:text-5xl font-black font-headline tracking-tighter uppercase">
            {user?.first_name} {user?.last_name}
          </h1>
          <div className="flex items-center gap-2 mt-1">
            {profile.role_title && (
              <span className="text-neo-muted font-body">{profile.role_title}</span>
            )}
            {user?.is_staff && (
              <span className="neo-badge bg-neo-pink text-white">Admin</span>
            )}
          </div>
        </div>
        {!editing && (
          <button onClick={() => setEditing(true)} className="neo-btn neo-btn-primary">
            <span className="material-symbols-outlined">edit</span>
            Edit
          </button>
        )}
      </div>

      {success && (
        <div className="bg-neo-cyan border-3 border-neo-black p-3 mb-6 font-headline font-bold text-sm neo-shadow-sm">
          {success}
        </div>
      )}
      {error && (
        <div className="bg-neo-error-bg text-white border-3 border-neo-black p-3 mb-6 font-headline font-bold text-sm neo-shadow-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left: Avatar + Stats */}
        <div className="md:col-span-4 space-y-6">
          {/* Avatar */}
          <div className="neo-card flex flex-col items-center relative">
            <div className="relative group">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Profile"
                  className="w-40 h-40 object-cover border-4 border-neo-black neo-shadow"
                />
              ) : (
                <div className="w-40 h-40 bg-neo-pink text-white flex items-center justify-center font-headline font-black text-5xl border-4 border-neo-black neo-shadow">
                  {initials}
                </div>
              )}
              {editing && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-neo-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <span className="material-symbols-outlined text-white text-4xl">photo_camera</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            {editing && (
              <p className="text-xs text-neo-muted mt-3 font-headline uppercase">Click to upload photo</p>
            )}
          </div>

          {/* Quick Stats */}
          <div className="neo-card">
            <h3 className="font-headline font-black text-lg uppercase mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined">analytics</span>
              Info
            </h3>
            <div className="space-y-2">
              <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center">
                <span className="font-headline font-bold uppercase text-xs">Username</span>
                <span className="font-headline font-black text-sm">@{user?.username}</span>
              </div>
              <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center">
                <span className="font-headline font-bold uppercase text-xs">Member Since</span>
                <span className="font-headline font-black text-sm">{new Date(profile.joined_at).toLocaleDateString()}</span>
              </div>
              {profile.district && (
                <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center">
                  <span className="font-headline font-bold uppercase text-xs">District</span>
                  <span className="font-headline font-black text-sm text-right">{profile.district.name}</span>
                </div>
              )}
              {profile.years_in_education > 0 && (
                <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center">
                  <span className="font-headline font-bold uppercase text-xs">Experience</span>
                  <span className="font-headline font-black text-sm">{profile.years_in_education} yrs</span>
                </div>
              )}
            </div>
          </div>

          {/* Stickers */}
          <div className="flex flex-wrap gap-3">
            {profile.district && (
              <div className="neo-sticker bg-neo-cyan rotate-1">{profile.district.district_type}</div>
            )}
            {profile.district && (
              <div className="neo-sticker bg-neo-yellow -rotate-2">{profile.district.state}</div>
            )}
            {user?.is_staff && (
              <div className="neo-sticker bg-neo-pink text-white rotate-2">Admin</div>
            )}
          </div>
        </div>

        {/* Right: Editable fields */}
        <div className="md:col-span-8 space-y-6">
          {editing ? (
            <>
              {/* Edit form */}
              <div className="neo-card relative">
                <div className="absolute -top-4 -right-4 bg-neo-yellow px-4 py-1 border-2 border-neo-black font-headline font-black uppercase text-xs rotate-3">
                  Editing
                </div>
                <h3 className="font-headline font-black text-xl uppercase mb-4">Personal Info</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block font-headline font-bold text-xs uppercase mb-2">First Name</label>
                    <input name="first_name" value={form.first_name} onChange={handleChange} className="neo-input" />
                  </div>
                  <div>
                    <label className="block font-headline font-bold text-xs uppercase mb-2">Last Name</label>
                    <input name="last_name" value={form.last_name} onChange={handleChange} className="neo-input" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block font-headline font-bold text-xs uppercase mb-2">Role / Title</label>
                    <input name="role_title" value={form.role_title} onChange={handleChange} className="neo-input" placeholder="e.g., Director of Literacy" />
                  </div>
                  <div>
                    <label className="block font-headline font-bold text-xs uppercase mb-2">Years in Education</label>
                    <input name="years_in_education" type="number" value={form.years_in_education} onChange={handleChange} className="neo-input" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block font-headline font-bold text-xs uppercase mb-2">District</label>
                    <select name="district_id" value={form.district_id} onChange={handleChange} className="neo-input">
                      <option value="">-- Select District --</option>
                      {districts.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}, {d.state}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-headline font-bold text-xs uppercase mb-2">Phone</label>
                    <input name="phone" value={form.phone} onChange={handleChange} className="neo-input" />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block font-headline font-bold text-xs uppercase mb-2">Bio</label>
                  <textarea name="bio" value={form.bio} onChange={handleChange} rows={4} className="neo-input" placeholder="Tell us about your work in literacy..." />
                </div>
              </div>

              {/* Problem Statements */}
              <div className="neo-card relative">
                <div className="absolute -top-4 -right-4 bg-neo-pink px-5 py-1 border-3 border-neo-black font-headline font-black text-white uppercase text-sm rotate-6">
                  Mission
                </div>
                <h3 className="font-headline font-black text-xl uppercase mb-4">Literacy Challenges</h3>
                <ProblemStatementSelector
                  selected={form.problem_statement_ids}
                  onChange={(ids) => setForm({ ...form, problem_statement_ids: ids })}
                />
              </div>

              {/* Save / Cancel */}
              <div className="flex gap-4">
                <button onClick={handleSave} className="neo-btn neo-btn-primary" disabled={saving}>
                  <span className="material-symbols-outlined">save</span>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button onClick={() => { setEditing(false); setError(''); }} className="neo-btn neo-btn-outline">
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              {/* View mode */}
              <div className="neo-card">
                <h3 className="font-headline font-black text-xl uppercase mb-4">About</h3>
                <p className="font-body text-lg leading-relaxed">
                  {profile.bio || 'No bio yet. Click Edit to add one!'}
                </p>
                {profile.phone && (
                  <p className="text-neo-muted mt-2 text-sm">Phone: {profile.phone}</p>
                )}
              </div>

              {profile.district && (
                <div className="neo-card">
                  <h3 className="font-headline font-black text-xl uppercase mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined">school</span>
                    District
                  </h3>
                  <div className="space-y-2">
                    <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center hover:bg-neo-yellow transition-colors">
                      <span className="font-headline font-bold uppercase text-sm">Name</span>
                      <span className="font-headline font-black">{profile.district.name}</span>
                    </div>
                    <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center hover:bg-neo-cyan transition-colors">
                      <span className="font-headline font-bold uppercase text-sm">State</span>
                      <span className="font-headline font-black">{profile.district.state}</span>
                    </div>
                    <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center hover:bg-neo-pink-light transition-colors">
                      <span className="font-headline font-bold uppercase text-sm">Type</span>
                      <span className="neo-badge bg-neo-cyan">{profile.district.district_type}</span>
                    </div>
                    {profile.district.total_students && (
                      <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center hover:bg-neo-yellow transition-colors">
                        <span className="font-headline font-bold uppercase text-sm">Students</span>
                        <span className="font-headline font-black">{profile.district.total_students.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Problem Statements */}
              <div className="neo-card relative">
                <div className="absolute -top-4 -right-4 bg-neo-pink px-5 py-1 border-3 border-neo-black font-headline font-black text-white uppercase text-sm rotate-6">
                  Mission
                </div>
                <h3 className="font-headline font-black text-xl uppercase mb-4 border-b-4 border-neo-black pb-3">
                  Literacy Challenges
                </h3>
                {profile.problem_statements && profile.problem_statements.length > 0 ? (
                  <div className="space-y-3">
                    {profile.problem_statements.map((ps) => (
                      <div key={ps.id} className="flex items-start gap-3 group">
                        <div className="w-6 h-6 min-w-[24px] bg-neo-cyan border-3 border-neo-black flex items-center justify-center font-black text-sm mt-0.5">
                          ✓
                        </div>
                        <div>
                          <p className="font-headline font-bold text-sm uppercase leading-tight group-hover:bg-neo-yellow transition-colors inline">
                            {ps.title}
                          </p>
                          {ps.description && (
                            <p className="text-neo-muted text-xs mt-1">{ps.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-neo-muted font-body">No challenges selected yet. Click Edit to add some!</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
