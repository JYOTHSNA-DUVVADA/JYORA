import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Lock, Camera, Save } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { userAPI } from '../../services/api';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfile, updatePassword } = useAuthStore();
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    await updateProfile(profileForm);
    setSavingProfile(false);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setSavingPass(true);
    const res = await updatePassword(passForm);
    if (res.success) setPassForm({ currentPassword: '', newPassword: '' });
    setSavingPass(false);
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const api = (await import('../../services/api')).default;
      await api.put('/users/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Avatar updated!');
    } catch (err) {
      toast.error('Failed to upload avatar');
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-4xl font-light text-slate-100 mb-8">My Profile</h1>

        <div className="grid gap-6">
          {/* Avatar */}
          <div className="card p-6 flex items-center gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gold-500/15 border-2 border-gold-500/40 flex items-center justify-center overflow-hidden">
                {user?.avatar?.url
                  ? <img src={user.avatar.url} alt={user.name} className="w-full h-full object-cover" />
                  : <span className="font-display text-3xl font-semibold text-gold-400">{user?.name?.[0]?.toUpperCase()}</span>}
              </div>
              <label className={`absolute -bottom-1 -right-1 w-7 h-7 bg-gold-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-gold-400 transition-colors ${uploadingAvatar ? 'opacity-50' : ''}`}>
                <Camera className="w-3.5 h-3.5 text-obsidian-900" />
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>
            <div>
              <h2 className="font-semibold text-slate-200 text-lg">{user?.name}</h2>
              <p className="text-slate-500 text-sm">{user?.email}</p>
              <span className={`badge mt-1 ${user?.role === 'admin' ? 'badge-gold' : 'badge bg-obsidian-700/60 text-slate-400 border border-obsidian-600'}`}>
                {user?.role}
              </span>
            </div>
          </div>

          {/* Profile Form */}
          <div className="card p-6">
            <h3 className="font-semibold text-slate-200 mb-5 flex items-center gap-2">
              <User className="w-4 h-4 text-gold-400" /> Personal Information
            </h3>
            <form onSubmit={handleProfileSubmit} className="grid gap-4">
              <div>
                <label className="label">Full Name</label>
                <input type="text" value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} className="input" required />
              </div>
              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type="email" value={user?.email} className="input pl-10 opacity-60 cursor-not-allowed" disabled />
                </div>
              </div>
              <div>
                <label className="label">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type="tel" value={profileForm.phone} onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 9876543210" className="input pl-10" />
                </div>
              </div>
              <button type="submit" disabled={savingProfile} className="btn-primary gap-2 self-start">
                {savingProfile ? <span className="w-4 h-4 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </button>
            </form>
          </div>

          {/* Password Form */}
          <div className="card p-6">
            <h3 className="font-semibold text-slate-200 mb-5 flex items-center gap-2">
              <Lock className="w-4 h-4 text-gold-400" /> Change Password
            </h3>
            <form onSubmit={handlePasswordSubmit} className="grid gap-4">
              <div>
                <label className="label">Current Password</label>
                <input type="password" value={passForm.currentPassword} onChange={e => setPassForm(f => ({ ...f, currentPassword: e.target.value }))} className="input" required />
              </div>
              <div>
                <label className="label">New Password</label>
                <input type="password" value={passForm.newPassword} onChange={e => setPassForm(f => ({ ...f, newPassword: e.target.value }))} className="input" minLength={6} required />
              </div>
              <button type="submit" disabled={savingPass} className="btn-primary gap-2 self-start">
                {savingPass ? <span className="w-4 h-4 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin" /> : <Lock className="w-4 h-4" />}
                Update Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
