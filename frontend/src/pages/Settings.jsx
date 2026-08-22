import React, { useState, useEffect, useRef } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  Bell,
  Globe,
  Trash2,
  Camera,
  Check,
  ChevronRight,
  Shield,
  Eye,
  EyeOff,
  LogOut,
  AlertTriangle,
} from 'lucide-react';

/* ─── tiny toast ─── */
function Toast({ message, type }) {
  if (!message) return null;
  return (
    <div
      className={`fixed top-6 right-6 z-[100] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl text-sm font-medium transition-all duration-300 ${
        type === 'success'
          ? 'bg-success text-white'
          : 'bg-error text-white'
      }`}
    >
      {type === 'success' ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
      {message}
    </div>
  );
}

/* ─── section card wrapper ─── */
function SettingsCard({ title, icon, children }) {
  return (
    <div className="bg-surface rounded-2xl border border-border shadow-soft overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border bg-background/50">
        <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
          {icon}
        </div>
        <h2 className="text-base font-semibold text-primary-text">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

/* ─── danger button ─── */
function DangerButton({ children, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-error/30 bg-error/5 text-error text-sm font-medium hover:bg-error/10 transition-colors disabled:opacity-50 disabled:pointer-events-none"
    >
      {children}
    </button>
  );
}

/* ─── toggle switch ─── */
function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
        checked ? 'bg-primary' : 'bg-border'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export default function Settings() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  /* toast */
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: 'success' }), 3000);
  };

  /* profile */
  const [profile, setProfile] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone_number: user?.phone_number || '',
    city: user?.city || '',
    country: user?.country || '',
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(user?.profile_photo_url || null);
  const fileRef = useRef();

  // Sync form fields once checkAuth resolves and user is available
  useEffect(() => {
    if (user) {
      setProfile({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone_number: user.phone_number || '',
        city: user.city || '',
        country: user.country || '',
      });
      setAvatarPreview(user.profile_photo_url || null);
    }
  }, [user]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) setAvatarPreview(URL.createObjectURL(file));
  };

  const handleProfileSave = async () => {
    setProfileLoading(true);
    try {
      const res = await fetch('/api/v1/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(profile),
      });
      if (res.ok) {
        showToast('Profile updated successfully!');
        useAuthStore.getState().setUser({ ...user, ...profile });
      } else {
        showToast('Failed to update profile.', 'error');
      }
    } catch {
      showToast('Something went wrong.', 'error');
    } finally {
      setProfileLoading(false);
    }
  };

  /* password */
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });
  const [pwLoading, setPwLoading] = useState(false);

  const handlePasswordSave = async () => {
    if (passwords.next !== passwords.confirm) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    if (passwords.next.length < 8) {
      showToast('Password must be at least 8 characters.', 'error');
      return;
    }
    setPwLoading(true);
    try {
      const res = await fetch('/api/v1/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ currentPassword: passwords.current, newPassword: passwords.next }),
      });
      if (res.ok) {
        showToast('Password changed successfully!');
        setPasswords({ current: '', next: '', confirm: '' });
      } else {
        showToast('Current password is incorrect.', 'error');
      }
    } catch {
      showToast('Something went wrong.', 'error');
    } finally {
      setPwLoading(false);
    }
  };

  /* notifications */
  const [notifs, setNotifs] = useState({
    trip_reminders: true,
    budget_alerts: true,
    new_destinations: false,
    weekly_digest: true,
  });

  /* preferences */
  const [prefs, setPrefs] = useState({
    language: 'en',
    currency: 'USD',
    date_format: 'MM/DD/YYYY',
    distance_unit: 'km',
  });

  /* delete account */
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') {
      showToast('Type DELETE to confirm.', 'error');
      return;
    }
    setDeleteLoading(true);
    try {
      const res = await fetch('/api/v1/users/me', {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        await logout();
        navigate('/login');
      } else {
        showToast('Failed to delete account.', 'error');
      }
    } catch {
      showToast('Something went wrong.', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  /* sidebar tabs */
  const TABS = [
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
    { id: 'security', label: 'Security', icon: <Lock className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'preferences', label: 'Preferences', icon: <Globe className="w-4 h-4" /> },
    { id: 'danger', label: 'Danger Zone', icon: <Shield className="w-4 h-4" /> },
  ];
  const [activeTab, setActiveTab] = useState('profile');

  const initials =
    (profile.first_name?.charAt(0) || '') + (profile.last_name?.charAt(0) || '') ||
    user?.email?.charAt(0)?.toUpperCase() ||
    'U';

  return (
    <AppLayout title="Settings" subtitle="Manage your account, security, and preferences.">
      <Toast message={toast.message} type={toast.type} />

      <div className="p-4 lg:p-8 max-w-6xl mx-auto w-full pb-24 lg:pb-10">
        {/* Page heading */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-primary-text">Settings</h1>
          <p className="text-secondary-text text-sm mt-1">
            Manage your account, security, and preferences.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* ── Sidebar tabs ── */}
          <aside className="lg:w-56 flex-shrink-0">
            <nav className="bg-surface rounded-2xl border border-border shadow-soft overflow-hidden">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 text-sm font-medium transition-colors border-b border-border last:border-b-0 ${
                    activeTab === tab.id
                      ? 'bg-primary/8 text-primary'
                      : 'text-secondary-text hover:bg-background hover:text-primary-text'
                  } ${tab.id === 'danger' ? (activeTab === 'danger' ? 'text-error bg-error/5' : 'text-error/80 hover:bg-error/5 hover:text-error') : ''}`}
                >
                  <span className="flex items-center gap-3">
                    {tab.icon}
                    {tab.label}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                </button>
              ))}
            </nav>
          </aside>

          {/* ── Main panel ── */}
          <div className="flex-1 space-y-6">

            {/* PROFILE */}
            {activeTab === 'profile' && (
              <SettingsCard title="Profile Information" icon={<User className="w-4 h-4" />}>
                {/* Avatar */}
                <div className="flex items-center gap-5 mb-7 pb-7 border-b border-border">
                  <div className="relative">
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt="Avatar"
                        className="w-20 h-20 rounded-full object-cover border-2 border-border"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center">
                        <span className="text-2xl font-bold text-primary">{initials}</span>
                      </div>
                    )}
                    <button
                      onClick={() => fileRef.current?.click()}
                      className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shadow-md hover:bg-primary-dark transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                  </div>
                  <div>
                    <p className="font-semibold text-primary-text">
                      {profile.first_name} {profile.last_name}
                    </p>
                    <p className="text-secondary-text text-sm">{profile.email}</p>
                    <button
                      onClick={() => fileRef.current?.click()}
                      className="text-xs text-primary hover:underline mt-1 font-medium"
                    >
                      Change photo
                    </button>
                  </div>
                </div>

                {/* Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <Input
                    label="First Name"
                    value={profile.first_name}
                    onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
                    placeholder="Alex"
                  />
                  <Input
                    label="Last Name"
                    value={profile.last_name}
                    onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
                    placeholder="Johnson"
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    placeholder="alex@example.com"
                    className="sm:col-span-2"
                  />
                  <Input
                    label="Phone Number"
                    type="tel"
                    value={profile.phone_number}
                    onChange={(e) => setProfile({ ...profile, phone_number: e.target.value })}
                    placeholder="+1 234 567 8900"
                  />
                  <Input
                    label="City"
                    value={profile.city}
                    onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                    placeholder="New York"
                  />
                  <Input
                    label="Country"
                    value={profile.country}
                    onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                    placeholder="USA"
                  />
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleProfileSave} disabled={profileLoading} className="rounded-xl px-6">
                    {profileLoading ? 'Saving…' : 'Save Changes'}
                  </Button>
                </div>
              </SettingsCard>
            )}

            {/* SECURITY */}
            {activeTab === 'security' && (
              <SettingsCard title="Security" icon={<Lock className="w-4 h-4" />}>
                <p className="text-secondary-text text-sm mb-6">
                  Keep your account secure by using a strong password.
                </p>
                <div className="space-y-4 mb-6">
                  {[
                    { key: 'current', label: 'Current Password', placeholder: '••••••••' },
                    { key: 'next', label: 'New Password', placeholder: '••••••••' },
                    { key: 'confirm', label: 'Confirm New Password', placeholder: '••••••••' },
                  ].map(({ key, label, placeholder }) => (
                    <div key={key} className="flex flex-col space-y-1.5 relative">
                      <label className="text-sm font-medium text-primary-text">{label}</label>
                      <div className="relative">
                        <input
                          type={showPw[key] ? 'text' : 'password'}
                          value={passwords[key]}
                          onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })}
                          placeholder={placeholder}
                          className="flex h-10 w-full rounded-xl border border-border bg-transparent px-3 py-2 pr-10 text-sm placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw({ ...showPw, [key]: !showPw[key] })}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-text hover:text-primary-text"
                        >
                          {showPw[key] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* password strength hint */}
                {passwords.next && (
                  <div className="mb-6 p-3 rounded-xl bg-background border border-border">
                    <p className="text-xs text-secondary-text mb-2 font-medium">Password strength</p>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4].map((lvl) => {
                        const strength = Math.min(
                          4,
                          [passwords.next.length >= 8, /[A-Z]/.test(passwords.next), /[0-9]/.test(passwords.next), /[^A-Za-z0-9]/.test(passwords.next)].filter(Boolean).length
                        );
                        return (
                          <div
                            key={lvl}
                            className={`h-1.5 flex-1 rounded-full transition-colors ${
                              lvl <= strength
                                ? strength <= 1 ? 'bg-error' : strength <= 2 ? 'bg-warning' : strength <= 3 ? 'bg-highlight' : 'bg-success'
                                : 'bg-border'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button onClick={handlePasswordSave} disabled={pwLoading} className="rounded-xl px-6">
                    {pwLoading ? 'Updating…' : 'Update Password'}
                  </Button>
                </div>
              </SettingsCard>
            )}

            {/* NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <SettingsCard title="Notifications" icon={<Bell className="w-4 h-4" />}>
                <p className="text-secondary-text text-sm mb-6">
                  Choose what updates you'd like to receive.
                </p>
                <div className="space-y-0 divide-y divide-border">
                  {[
                    { key: 'trip_reminders', title: 'Trip Reminders', desc: 'Get notified 24 hours before your trips.' },
                    { key: 'budget_alerts', title: 'Budget Alerts', desc: 'Alerts when spending exceeds your daily target.' },
                    { key: 'new_destinations', title: 'New Destinations', desc: 'Weekly picks of trending destinations.' },
                    { key: 'weekly_digest', title: 'Weekly Digest', desc: 'A summary of your travel plans every Monday.' },
                  ].map(({ key, title, desc }) => (
                    <div key={key} className="flex items-center justify-between py-4">
                      <div>
                        <p className="text-sm font-medium text-primary-text">{title}</p>
                        <p className="text-xs text-secondary-text mt-0.5">{desc}</p>
                      </div>
                      <Toggle checked={notifs[key]} onChange={(val) => setNotifs({ ...notifs, [key]: val })} />
                    </div>
                  ))}
                </div>
                <div className="flex justify-end mt-6">
                  <Button onClick={() => showToast('Notification preferences saved!')} className="rounded-xl px-6">
                    Save Preferences
                  </Button>
                </div>
              </SettingsCard>
            )}

            {/* PREFERENCES */}
            {activeTab === 'preferences' && (
              <SettingsCard title="Preferences" icon={<Globe className="w-4 h-4" />}>
                <p className="text-secondary-text text-sm mb-6">
                  Customize GlobeTrotter to match how you travel.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                  {[
                    {
                      key: 'language', label: 'Language',
                      options: [
                        { value: 'en', label: 'English' },
                        { value: 'fr', label: 'Français' },
                        { value: 'de', label: 'Deutsch' },
                        { value: 'es', label: 'Español' },
                        { value: 'ja', label: '日本語' },
                      ],
                    },
                    {
                      key: 'currency', label: 'Default Currency',
                      options: [
                        { value: 'USD', label: 'USD — US Dollar' },
                        { value: 'EUR', label: 'EUR — Euro' },
                        { value: 'GBP', label: 'GBP — British Pound' },
                        { value: 'INR', label: 'INR — Indian Rupee' },
                        { value: 'JPY', label: 'JPY — Japanese Yen' },
                      ],
                    },
                    {
                      key: 'date_format', label: 'Date Format',
                      options: [
                        { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
                        { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
                        { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
                      ],
                    },
                    {
                      key: 'distance_unit', label: 'Distance Unit',
                      options: [
                        { value: 'km', label: 'Kilometres (km)' },
                        { value: 'mi', label: 'Miles (mi)' },
                      ],
                    },
                  ].map(({ key, label, options }) => (
                    <div key={key} className="flex flex-col space-y-1.5">
                      <label className="text-sm font-medium text-primary-text">{label}</label>
                      <select
                        value={prefs[key]}
                        onChange={(e) => setPrefs({ ...prefs, [key]: e.target.value })}
                        className="flex h-10 w-full rounded-xl border border-border bg-transparent px-3 py-2 text-sm text-primary-text focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 cursor-pointer"
                      >
                        {options.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end">
                  <Button onClick={() => showToast('Preferences saved!')} className="rounded-xl px-6">
                    Save Preferences
                  </Button>
                </div>
              </SettingsCard>
            )}

            {/* DANGER ZONE */}
            {activeTab === 'danger' && (
              <div className="space-y-5">
                {/* Sign out all */}
                <SettingsCard title="Session Management" icon={<Shield className="w-4 h-4" />}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-primary-text">Sign out everywhere</p>
                      <p className="text-xs text-secondary-text mt-0.5">
                        Revoke all active sessions on other devices.
                      </p>
                    </div>
                    <DangerButton onClick={() => { logout(); navigate('/login'); }}>
                      <LogOut className="w-4 h-4" />
                      Sign Out All
                    </DangerButton>
                  </div>
                </SettingsCard>

                {/* Delete account */}
                <SettingsCard title="Danger Zone" icon={<Trash2 className="w-4 h-4" />}>
                  <div className="p-4 rounded-xl border border-error/20 bg-error/5 mb-5">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-error flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-error">Delete Account</p>
                        <p className="text-xs text-secondary-text mt-1">
                          This will permanently delete your account, all trips, itineraries, saved destinations, and data. This action cannot be undone.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-sm font-medium text-primary-text">
                      Type <span className="font-mono font-bold text-error">DELETE</span> to confirm
                    </label>
                    <input
                      type="text"
                      value={deleteConfirm}
                      onChange={(e) => setDeleteConfirm(e.target.value)}
                      placeholder="DELETE"
                      className="flex h-10 w-full rounded-xl border border-border bg-transparent px-3 py-2 text-sm placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-error focus:ring-offset-1 max-w-xs font-mono"
                    />
                  </div>

                  <div className="flex justify-end mt-5">
                    <DangerButton onClick={handleDeleteAccount} disabled={deleteLoading || deleteConfirm !== 'DELETE'}>
                      <Trash2 className="w-4 h-4" />
                      {deleteLoading ? 'Deleting…' : 'Delete My Account'}
                    </DangerButton>
                  </div>
                </SettingsCard>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
