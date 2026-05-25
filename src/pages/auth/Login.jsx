import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, Crown } from 'lucide-react';
import useAuthStore from '../../store/authStore';

const AuthLayout = ({ children, title, subtitle }) => (
  <div className="min-h-screen pt-16 flex items-center justify-center px-4">
    <div className="w-full max-w-md">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-8"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-gold-400 to-gold-600 rounded-xl flex items-center justify-center shadow-gold">
              <Crown className="w-5 h-5 text-obsidian-900" />
            </div>
            <span className="font-display text-2xl font-semibold text-slate-100">JYORA</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-100 mb-1">{title}</h1>
          <p className="text-slate-500 text-sm">{subtitle}</p>
        </div>
        {children}
      </motion.div>
    </div>
  </div>
);

export const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const { login, isLoading } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await login(form);
    if (res.success) navigate(res.user?.role === 'admin' ? '/admin' : from, { replace: true });
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to your JYORA account">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" className="input pl-10" required />
          </div>
        </div>
        <div>
          <div className="flex justify-between mb-1.5">
            <label className="label mb-0">Password</label>
            <Link to="/forgot-password" className="text-xs text-gold-400 hover:text-gold-300 transition-colors">Forgot password?</Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" className="input pl-10 pr-10" required />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={isLoading} className="btn-primary w-full py-3.5 text-base">
          {isLoading ? <span className="w-5 h-5 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin mx-auto" /> : 'Sign In'}
        </button>
      </form>
      <p className="text-center text-sm text-slate-500 mt-6">
        Don't have an account?{' '}
        <Link to="/register" state={{ from: location.state?.from }} className="text-gold-400 hover:text-gold-300 font-medium transition-colors">Create Account</Link>
      </p>
    </AuthLayout>
  );
};

export const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const { register: registerUser, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await registerUser(form);
    if (res.success) navigate('/');
  };

  return (
    <AuthLayout title="Create Account" subtitle="Join JYORA and discover premium shopping">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Full Name</label>
          <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="John Doe" className="input" required />
        </div>
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" className="input pl-10" required />
          </div>
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Min. 6 characters" className="input pl-10 pr-10" minLength={6} required />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <p className="text-xs text-slate-500">By creating an account, you agree to our Terms of Service and Privacy Policy.</p>
        <button type="submit" disabled={isLoading} className="btn-primary w-full py-3.5 text-base">
          {isLoading ? <span className="w-5 h-5 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin mx-auto" /> : 'Create Account'}
        </button>
      </form>
      <p className="text-center text-sm text-slate-500 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-gold-400 hover:text-gold-300 font-medium transition-colors">Sign In</Link>
      </p>
    </AuthLayout>
  );
};

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { forgotPassword } = useAuthStore();
  const { authAPI } = require('../../services/api');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const api = (await import('../../services/api')).authAPI;
      await api.forgotPassword({ email });
      setSent(true);
    } catch (err) {
      const toast = (await import('react-hot-toast')).default;
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  if (sent) return (
    <AuthLayout title="Email Sent!" subtitle="Check your inbox for the reset link">
      <div className="text-center py-4">
        <div className="w-16 h-16 bg-emerald-500/15 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <Mail className="w-8 h-8 text-emerald-400" />
        </div>
        <p className="text-slate-400 text-sm mb-6">We sent a password reset link to <strong className="text-slate-200">{email}</strong></p>
        <Link to="/login" className="btn-primary w-full">Back to Login</Link>
      </div>
    </AuthLayout>
  );

  return (
    <AuthLayout title="Forgot Password" subtitle="Enter your email to reset your password">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="input pl-10" required />
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
          {loading ? <span className="w-5 h-5 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin mx-auto" /> : 'Send Reset Link'}
        </button>
        <Link to="/login" className="block text-center text-sm text-slate-500 hover:text-gold-400 transition-colors mt-2">Back to Login</Link>
      </form>
    </AuthLayout>
  );
};

export const ResetPassword = () => {
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const { token } = require('react-router-dom').useParams();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      const toast = (await import('react-hot-toast')).default;
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const api = (await import('../../services/api')).authAPI;
      await api.resetPassword(token, { password: form.password });
      const toast = (await import('react-hot-toast')).default;
      toast.success('Password reset successfully!');
      navigate('/login');
    } catch (err) {
      const toast = (await import('react-hot-toast')).default;
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset Password" subtitle="Enter your new password">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">New Password</label>
          <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Min. 6 characters" className="input" minLength={6} required />
        </div>
        <div>
          <label className="label">Confirm Password</label>
          <input type="password" value={form.confirmPassword} onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))} placeholder="Repeat your password" className="input" required />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
          {loading ? <span className="w-5 h-5 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin mx-auto" /> : 'Reset Password'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Login;
