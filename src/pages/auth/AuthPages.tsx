import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { DEMO_ACCOUNTS, useStore } from '../../context/StoreContext';
import { BrandLogo } from '../../components/BrandLogo';
import { UserRole } from '../../types';

export function RoleLoginPage({ role }: { role: UserRole }) {
  const { loginWithCredentials, loginDemo } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState(DEMO_ACCOUNTS[role].email);
  const [password, setPassword] = useState(DEMO_ACCOUNTS[role].password);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const defaultDest =
    role === 'admin' ? '/admin/dashboard' : role === 'employee' ? '/employee/dashboard' : '/account';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const res = loginWithCredentials(email, password, role);
      setLoading(false);
      if (!res.ok) {
        setError(res.error || 'Sign-in failed.');
        return;
      }
      navigate(from || defaultDest, { replace: true });
    }, 250);
  };

  const handleOneClick = () => {
    loginDemo(role);
    navigate(from || defaultDest, { replace: true });
  };

  const title =
    role === 'admin'
      ? 'Admin / Owner Sign In'
      : role === 'employee'
      ? 'Employee Portal Sign In'
      : 'Customer Sign In';

  return (
    <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-4">
      <div className="bg-white border border-[#E8E4DC] rounded-lg max-w-md w-full p-8 space-y-6 shadow-sm">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo size="md" showParent />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#171717]">{title}</h1>
          <p className="text-xs text-[#737373]">
            Simulated demonstration authentication — not intended as production security.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-[#DC2626]/5 border border-[#DC2626]/30 text-xs text-[#DC2626]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-[#171717] mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md focus:outline-none focus:border-[#C9A34E]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-medium text-[#171717]">Password</label>
              {role === 'customer' && (
                <Link to="/forgot-password" className="text-[#E50012] hover:underline">
                  Forgot password?
                </Link>
              )}
            </div>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 pr-10 border border-[#E8E4DC] rounded-md focus:outline-none focus:border-[#C9A34E]"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737373]"
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-md bg-[#E50012] hover:bg-[#C80010] text-white font-semibold transition-colors"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E8E4DC] space-y-3 text-xs">
          <button
            type="button"
            onClick={handleOneClick}
            className="w-full py-2.5 rounded-md border border-[#171717] text-[#171717] font-semibold hover:bg-[#FAF8F3]"
          >
            One-Click Demo {role.charAt(0).toUpperCase() + role.slice(1)} Login
          </button>

          <div className="p-3 rounded bg-[#FAF8F3] border border-[#E8E4DC] text-[11px] font-mono-num text-[#737373]">
            Demo Email: {DEMO_ACCOUNTS[role].email}
            <br />
            Demo Pass: {DEMO_ACCOUNTS[role].password}
          </div>

          <div className="flex items-center justify-between pt-1">
            {role === 'customer' ? (
              <Link to="/register" className="text-[#E50012] font-semibold hover:underline">
                Create Customer Account
              </Link>
            ) : (
              <Link to="/" className="text-[#737373] hover:text-[#171717]">
                Back to Storefront
              </Link>
            )}
            <Link to="/demo" className="text-[#A38139] font-semibold hover:underline">
              Role Switcher
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { registerCustomer } = useStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter your full name and a valid email address.');
      return;
    }
    if (!/^[0-9]{10}$/.test(phone.replace(/\D/g, ''))) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const res = registerCustomer({ fullName, email, phone });
    if (!res.ok) {
      setError(res.error || 'Could not create account.');
      return;
    }
    navigate('/account');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-4">
      <div className="bg-white border border-[#E8E4DC] rounded-lg max-w-md w-full p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandLogo size="md" showParent />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#171717]">Create Customer Account</h1>
          <p className="text-xs text-[#737373]">Demonstration registration (no real passwords stored).</p>
        </div>

        {error && (
          <div className="p-3 rounded bg-[#DC2626]/5 border border-[#DC2626]/30 text-xs text-[#DC2626]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-medium mb-1">Full Name</label>
            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Email Address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Mobile Number (10 digits)</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 pr-10 border border-[#E8E4DC] rounded-md"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737373]"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-md bg-[#E50012] text-white font-semibold hover:bg-[#C80010]">
            Register & Sign In
          </button>
        </form>

        <div className="text-center text-xs text-[#737373]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#E50012] font-semibold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [newPass, setNewPass] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [err, setErr] = useState('');

  return (
    <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-4">
      <div className="bg-white border border-[#E8E4DC] rounded-lg max-w-md w-full p-8 space-y-5 text-xs">
        <div className="flex justify-center">
          <BrandLogo size="sm" showParent />
        </div>
        <h1 className="font-display text-2xl font-semibold text-center text-[#171717]">
          Password Reset Demonstration
        </h1>

        {step === 'request' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^\S+@\S+\.\S+$/.test(email)) {
                setErr('Enter a valid email address.');
                return;
              }
              setErr('');
              setStep('reset');
            }}
            className="space-y-4"
          >
            {err && <p className="text-[#DC2626]">{err}</p>}
            <p className="text-[#737373]">
              Enter your registered email to simulate receiving a password reset link.
            </p>
            <input
              type="email"
              placeholder="customer@demo.example"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md"
            />
            <button type="submit" className="w-full py-2.5 rounded-md bg-[#E50012] text-white font-semibold">
              Continue to Reset Demo
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newPass.length < 6) {
                setErr('Password must be at least 6 characters.');
                return;
              }
              setErr('');
              setStep('done');
            }}
            className="space-y-4"
          >
            {err && <p className="text-[#DC2626]">{err}</p>}
            <p className="text-[#737373]">Resetting password for {email} (Simulated).</p>
            <input
              type="password"
              placeholder="Enter new demonstration password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md"
            />
            <button type="submit" className="w-full py-2.5 rounded-md bg-[#171717] text-white font-semibold">
              Save New Password (Demo)
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center space-y-4 py-4">
            <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
            <p className="text-[#171717] font-semibold">Simulated password reset complete.</p>
            <Link to="/login" className="inline-block px-5 py-2.5 rounded-md bg-[#E50012] text-white font-semibold">
              Return to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
