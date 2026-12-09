import React, { useEffect, useState } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { UserAccount } from '../../shared/types';
import { api, setAuthToken } from '../utils/api';
import { PublicPageRoute } from './PublicPages';

export const AuthPortal: React.FC<{
  initialMode: 'signin' | 'signup';
  onSuccess: (user: UserAccount) => void;
  onBackHome: () => void;
  onOpenPublicPage: (page: PublicPageRoute) => void;
}> = ({ initialMode, onSuccess, onBackHome, onOpenPublicPage }) => {
  const [tab, setTab] = useState<'signin' | 'signup' | 'admin'>(initialMode);
  const [authMethod, setAuthMethod] = useState<'otp' | 'password'>('otp');

  // Sign In state
  const [email, setEmail] = useState('builder-demo@reratrack.edu.in');
  const [password, setPassword] = useState('');
  const [demoRole, setDemoRole] = useState<'builder' | 'buyer'>('builder');
  const [issuedOtp, setIssuedOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');

  // Sign Up state
  const [signupForm, setSignupForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'builder' as 'builder' | 'buyer',
    acceptedTerms: false,
    acceptedPrivacy: false,
    optionalAnalytics: false,
    optionalCommunications: false,
  });
  const [signupOtpStep, setSignupOtpStep] = useState<{
    email: string;
    demoOtp: string;
    user: UserAccount;
    token: string;
  } | null>(null);
  const [signupOtpCode, setSignupOtpCode] = useState('');

  // Admin claim/login state
  const [adminClaimed, setAdminClaimed] = useState<boolean | null>(null);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [adminConfirmPasscode, setAdminConfirmPasscode] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getAdminStatus().then((res) => setAdminClaimed(res.claimed)).catch(() => setAdminClaimed(true));
  }, []);

  const handleRequestDemoOtp = async (roleChoice: 'builder' | 'buyer', targetEmail?: string) => {
    setError(null);
    setLoading(true);
    try {
      const chosenEmail =
        targetEmail ||
        (roleChoice === 'builder' ? 'builder-demo@reratrack.edu.in' : 'buyer-demo@reratrack.edu.in');
      setEmail(chosenEmail);
      setDemoRole(roleChoice);
      const res = await api.requestOtp(chosenEmail, roleChoice);
      setIssuedOtp(res.demoOtp);
      setOtpInput(res.demoOtp);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to issue Demo OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.verifyOtp(email, otpInput, demoRole);
      setAuthToken(res.token);
      onSuccess(res.user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.login({ email, password });
      setAuthToken(res.token);
      onSuccess(res.user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.register(signupForm);
      setSignupOtpStep({
        email: res.user.email,
        demoOtp: res.demoOtp,
        user: res.user,
        token: res.token,
      });
      setSignupOtpCode(res.demoOtp);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySignupOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupOtpStep) return;
    setError(null);
    setLoading(true);
    try {
      const res = await api.verifyOtp(signupOtpStep.email, signupOtpCode, signupForm.role);
      setAuthToken(res.token);
      onSuccess(res.user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (adminClaimed === false) {
        if (adminPasscode !== adminConfirmPasscode) {
          throw new Error('Passcodes do not match.');
        }
        const res = await api.claimAdmin(adminPasscode);
        setAuthToken(res.token);
        onSuccess(res.user);
      } else {
        const res = await api.login({
          email: 'rathikapriyanka0206@gmail.com',
          password: adminPasscode,
          role: 'admin',
        });
        setAuthToken(res.token);
        onSuccess(res.user);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Administrator authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1C2024] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-xl">
        <button
          type="button"
          onClick={onBackHome}
          className="mb-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#646A72] hover:text-[#8E2800] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to RERA TRACK Overview
        </button>

        <div className="border-2 border-[#1C2024] bg-white p-6 sm:p-8 shadow-[0_6px_28px_rgba(28,32,36,0.06)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCD8D0] pb-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#8E2800]">
                RERA TRACK · ACCESS LEDGER
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C2024]">
                RERA TRACK Access Portal
              </h1>
              <p className="text-xs text-[#646A72]">Role-Separated Compliance & Financial Monitoring</p>
            </div>
            <div className="flex border border-[#1C2024] bg-[#FAF8F5] p-0.5 text-xs font-mono">
              {(['signin', 'signup', 'admin'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTab(t);
                    setError(null);
                  }}
                  className={`px-3 py-1.5 transition-colors whitespace-nowrap uppercase tracking-wider cursor-pointer ${
                    tab === t
                      ? 'bg-[#8E2800] text-white font-semibold'
                      : 'text-[#646A72] hover:text-[#1C2024]'
                  }`}
                >
                  {t === 'signin' ? 'Sign In' : t === 'signup' ? 'Sign Up' : 'Admin'}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mt-4 border border-[#8E2800] bg-[#8E2800]/10 p-3 text-xs text-[#8E2800]">
              {error}
            </div>
          )}

          {/* SIGN IN TAB */}
          {tab === 'signin' && (
            <div className="mt-6 space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('otp');
                    handleRequestDemoOtp('builder');
                  }}
                  className="border border-[#DCD8D0] bg-[#FAF8F5] p-3.5 text-left hover:border-[#8E2800] cursor-pointer"
                >
                  <div className="text-xs font-semibold text-[#1C2024]">Demo Builder OTP</div>
                  <div className="mt-0.5 text-[11px] text-[#646A72]">Rathika Developers Workspace</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('otp');
                    handleRequestDemoOtp('buyer');
                  }}
                  className="border border-[#DCD8D0] bg-[#FAF8F5] p-3.5 text-left hover:border-[#8E2800] cursor-pointer"
                >
                  <div className="text-xs font-semibold text-[#1C2024]">Demo Buyer OTP</div>
                  <div className="mt-0.5 text-[11px] text-[#646A72]">Allottee Read & Payment View</div>
                </button>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setAuthMethod('otp')}
                  className={`pb-1 border-b-2 cursor-pointer ${
                    authMethod === 'otp'
                      ? 'border-[#8E2800] text-[#1C2024] font-semibold'
                      : 'border-transparent text-[#646A72]'
                  }`}
                >
                  Email / Demo OTP Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMethod('password')}
                  className={`pb-1 border-b-2 cursor-pointer ${
                    authMethod === 'password'
                      ? 'border-[#8E2800] text-[#1C2024] font-semibold'
                      : 'border-transparent text-[#646A72]'
                  }`}
                >
                  Password Sign In
                </button>
              </div>

              {authMethod === 'otp' ? (
                <form onSubmit={handleVerifyOtpSignIn} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#646A72] mb-1">Email Address</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#646A72] mb-1">Role</label>
                      <select
                        value={demoRole}
                        onChange={(e) => setDemoRole(e.target.value as 'builder' | 'buyer')}
                        className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                      >
                        <option value="builder">Builder / Promoter</option>
                        <option value="buyer">Buyer / Allottee</option>
                      </select>
                    </div>
                  </div>

                  {!issuedOtp ? (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleRequestDemoOtp(demoRole, email)}
                      className="w-full bg-[#8E2800] px-4 py-2.5 font-mono text-xs uppercase tracking-wider font-semibold text-white hover:bg-[#6E1F00] cursor-pointer"
                    >
                      Send Demo 6-Digit OTP
                    </button>
                  ) : (
                    <>
                      <div className="border border-[#1B663E] bg-[#1B663E]/10 p-3 text-xs text-[#1B663E]">
                        Prototype Demo OTP issued for <strong>{email}</strong>:{' '}
                        <span className="font-mono font-bold tracking-widest">{issuedOtp}</span>
                      </div>
                      <div>
                        <label className="block text-xs text-[#646A72] mb-1">Enter 6-Digit OTP</label>
                        <input
                          required
                          value={otpInput}
                          onChange={(e) => setOtpInput(e.target.value)}
                          className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-sm tracking-widest text-[#1C2024]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#8E2800] px-4 py-2.5 font-mono text-xs uppercase tracking-wider font-semibold text-white hover:bg-[#6E1F00] cursor-pointer"
                      >
                        {loading ? 'Verifying…' : 'Verify OTP & Enter Workspace'}
                      </button>
                    </>
                  )}
                </form>
              ) : (
                <form onSubmit={handlePasswordLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs text-[#646A72] mb-1">Registered Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#646A72] mb-1">Password</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#8E2800] px-4 py-2.5 font-mono text-xs uppercase tracking-wider font-semibold text-white hover:bg-[#6E1F00] cursor-pointer"
                  >
                    {loading ? 'Signing In…' : 'Sign In'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* SIGN UP TAB */}
          {tab === 'signup' && !signupOtpStep && (
            <form onSubmit={handleSignUp} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#646A72] mb-1">Full Name</label>
                  <input
                    required
                    value={signupForm.name}
                    onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                    className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#646A72] mb-1">Select Account Role</label>
                  <select
                    value={signupForm.role}
                    onChange={(e) => setSignupForm({ ...signupForm, role: e.target.value as 'builder' | 'buyer' })}
                    className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                  >
                    <option value="builder">Builder / Promoter</option>
                    <option value="buyer">Buyer / Allottee</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#646A72] mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#646A72] mb-1">Mobile Number</label>
                  <input
                    required
                    value={signupForm.phone}
                    onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                    className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#646A72] mb-1">Password (min 6 characters)</label>
                <input
                  type="password"
                  minLength={6}
                  required
                  value={signupForm.password}
                  onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                />
              </div>

              <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-4 space-y-2.5 text-xs">
                <div className="font-semibold text-[#1C2024]">DPDP Notice & Consent Preferences</div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={signupForm.acceptedTerms}
                    onChange={(e) => setSignupForm({ ...signupForm, acceptedTerms: e.target.checked })}
                    className="mt-0.5 accent-[#8E2800]"
                  />
                  <span className="text-[#1C2024]">
                    I accept the{' '}
                    <button
                      type="button"
                      onClick={() => onOpenPublicPage('terms')}
                      className="underline text-[#8E2800]"
                    >
                      Terms and Conditions
                    </button>{' '}
                    (Required).
                  </span>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={signupForm.acceptedPrivacy}
                    onChange={(e) => setSignupForm({ ...signupForm, acceptedPrivacy: e.target.checked })}
                    className="mt-0.5 accent-[#8E2800]"
                  />
                  <span className="text-[#1C2024]">
                    I acknowledge the{' '}
                    <button
                      type="button"
                      onClick={() => onOpenPublicPage('privacy')}
                      className="underline text-[#8E2800]"
                    >
                      RERA TRACK Privacy Policy (DPDP Notice)
                    </button>{' '}
                    for account processing (Required).
                  </span>
                </label>
                <div className="border-t border-[#DCD8D0] pt-2 space-y-2 text-[#646A72]">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={signupForm.optionalAnalytics}
                      onChange={(e) => setSignupForm({ ...signupForm, optionalAnalytics: e.target.checked })}
                      className="mt-0.5 accent-[#8E2800]"
                    />
                    <span>Optional: Allow anonymised academic prototype usability analytics.</span>
                  </label>
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={signupForm.optionalCommunications}
                      onChange={(e) => setSignupForm({ ...signupForm, optionalCommunications: e.target.checked })}
                      className="mt-0.5 accent-[#8E2800]"
                    />
                    <span>Optional: Receive prototype regulatory alert digest emails.</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#8E2800] px-4 py-2.5 font-mono text-xs uppercase tracking-wider font-semibold text-white hover:bg-[#6E1F00] cursor-pointer"
              >
                {loading ? 'Creating Account…' : 'Register & Send Verification OTP'}
              </button>
            </form>
          )}

          {tab === 'signup' && signupOtpStep && (
            <form onSubmit={handleVerifySignupOtp} className="mt-6 space-y-4">
              <div className="border border-[#1B663E] bg-[#1B663E]/10 p-3 text-xs text-[#1B663E]">
                Account created for <strong>{signupOtpStep.email}</strong>. Prototype Verification OTP:{' '}
                <span className="font-mono font-bold tracking-widest">{signupOtpStep.demoOtp}</span>
              </div>
              <div>
                <label className="block text-xs text-[#646A72] mb-1">Enter 6-Digit Verification OTP</label>
                <input
                  required
                  value={signupOtpCode}
                  onChange={(e) => setSignupOtpCode(e.target.value)}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 font-mono text-sm tracking-widest text-[#1C2024]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#8E2800] px-4 py-2.5 font-mono text-xs uppercase tracking-wider font-semibold text-white hover:bg-[#6E1F00]"
              >
                Confirm OTP & Enter Workspace
              </button>
            </form>
          )}

          {/* ADMIN TAB */}
          {tab === 'admin' && (
            <form onSubmit={handleAdminSubmit} className="mt-6 space-y-4">
              <div className="border border-[#DCD8D0] bg-[#FAF8F5] p-4 text-xs space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-[#1C2024]">
                  <ShieldCheck className="h-4 w-4 text-[#8E2800]" />
                  Platform Administrator Access (Rathika Priyanka S A)
                </div>
                <p className="text-[#646A72]">
                  {adminClaimed === false
                    ? 'First-run Administrator Setup: No server ADMIN_PASSCODE or admin credential is stored yet. Choose an 8+ character passcode to securely claim Admin access (hashed with scrypt on the server).'
                    : 'Enter your server-verified Administrator passcode to manage rules, review flagged documents, and inspect audit logs.'}
                </p>
              </div>
              <div>
                <label className="block text-xs text-[#646A72] mb-1">
                  {adminClaimed === false ? 'Create Administrator Passcode (min 8 chars)' : 'Administrator Passcode'}
                </label>
                <input
                  type="password"
                  required
                  minLength={adminClaimed === false ? 8 : 1}
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                />
              </div>
              {adminClaimed === false && (
                <div>
                  <label className="block text-xs text-[#646A72] mb-1">Confirm Administrator Passcode</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={adminConfirmPasscode}
                    onChange={(e) => setAdminConfirmPasscode(e.target.value)}
                    className="w-full border border-[#DCD8D0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C2024]"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#8E2800] px-4 py-2.5 font-mono text-xs uppercase tracking-wider font-semibold text-white hover:bg-[#6E1F00]"
              >
                {adminClaimed === false ? <KeyRound className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                {adminClaimed === false ? 'Claim & Initialize Admin Access' : 'Authenticate as Administrator'}
              </button>
            </form>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-[#DCD8D0] pt-4 text-[11px] font-mono text-[#646A72]">
            <span className="inline-flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5" /> Server-verified RBAC
            </span>
            <button
              type="button"
              onClick={() => onOpenPublicPage('privacy')}
              className="hover:text-[#8E2800] underline cursor-pointer"
            >
              DPDP Privacy Notice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
