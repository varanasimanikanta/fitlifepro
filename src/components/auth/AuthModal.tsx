import React, { useState, useEffect } from 'react';
import {
  X,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
  User as UserIcon,
  ArrowRight,
  RotateCw,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Smartphone,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'phone' | 'email';
  initialMode?: 'signin' | 'signup';
}

const COUNTRY_CODES = [
  { code: '+1', country: 'US/CA', flag: '🇺🇸' },
  { code: '+91', country: 'IN', flag: '🇮🇳' },
  { code: '+44', country: 'UK', flag: '🇬🇧' },
  { code: '+61', country: 'AU', flag: '🇦🇺' },
  { code: '+49', country: 'DE', flag: '🇩🇪' },
  { code: '+81', country: 'JP', flag: '🇯🇵' },
  { code: '+971', country: 'UAE', flag: '🇦🇪' },
  { code: '+65', country: 'SG', flag: '🇸🇬' },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'phone',
  initialMode = 'signin',
}) => {
  const { login, register, sendOtp } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [activeTab, setActiveTab] = useState<'phone' | 'email'>(initialTab);
  const [phoneLoginType, setPhoneLoginType] = useState<'otp' | 'password'>('otp');
  const [emailLoginType, setEmailLoginType] = useState<'password' | 'otp'>('password');

  // Form Fields
  const [countryCode, setCountryCode] = useState('+1');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP State
  const [otpCode, setOtpCode] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [previewOtp, setPreviewOtp] = useState<string | null>(null);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);

  // Status
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Sync initialTab and initialMode
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      if (initialMode) setMode(initialMode);
      setErrorMessage('');
      setSuccessMessage('');
      setIsOtpSent(false);
      setPreviewOtp(null);
      setOtpMessage(null);
    }
  }, [isOpen, initialTab, initialMode]);

  // Cooldown countdown timer
  useEffect(() => {
    if (otpCooldown <= 0) return;
    const interval = setInterval(() => {
      setOtpCooldown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [otpCooldown]);

  if (!isOpen) return null;

  const getFullPhone = () => {
    const rawDigits = phoneNumber.trim().replace(/^0+/, '');
    return `${countryCode} ${rawDigits}`;
  };

  const handleSendOtp = async () => {
    setErrorMessage('');
    const target = activeTab === 'phone' ? getFullPhone() : email.trim();

    if (activeTab === 'phone' && phoneNumber.trim().length < 6) {
      setErrorMessage('Please enter a valid phone number (minimum 6 digits)');
      return;
    }
    if (activeTab === 'email' && (!email.trim() || !email.includes('@'))) {
      setErrorMessage('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    try {
      const channel = activeTab === 'phone' ? 'sms' : 'email';
      const res = await sendOtp(target, channel);
      setIsOtpSent(true);
      setOtpCooldown(45);
      setPreviewOtp(res.codePreview || '778899');
      setOtpMessage(res.message);
      setSuccessMessage(`Verification code dispatched to ${target}`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to dispatch verification code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    try {
      if (activeTab === 'phone') {
        const fullPhone = getFullPhone();
        if (phoneLoginType === 'otp') {
          if (!otpCode.trim()) {
            setErrorMessage('Please enter the 6-digit OTP code received');
            setIsLoading(false);
            return;
          }
          await login({ phone: fullPhone, otp: otpCode.trim() });
        } else {
          if (!password) {
            setErrorMessage('Please enter your account password');
            setIsLoading(false);
            return;
          }
          await login({ phone: fullPhone, password });
        }
      } else {
        // Email login
        const cleanEmail = email.trim();
        if (emailLoginType === 'otp') {
          if (!otpCode.trim()) {
            setErrorMessage('Please enter the 6-digit verification code');
            setIsLoading(false);
            return;
          }
          await login({ email: cleanEmail, otp: otpCode.trim() });
        } else {
          if (!password) {
            setErrorMessage('Please enter your account password');
            setIsLoading(false);
            return;
          }
          await login({ email: cleanEmail, password });
        }
      }

      setSuccessMessage('Signed in successfully! Loading your athlete telemetry...');
      setTimeout(() => {
        onClose();
      }, 600);
    } catch (err: any) {
      setErrorMessage(err.message || 'Sign in failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!fullName.trim()) {
      setErrorMessage('Full name is required');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('A valid email address is required');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long');
      return;
    }

    setIsLoading(true);
    try {
      const fullPhone = phoneNumber.trim() ? getFullPhone() : '';
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: fullPhone,
        password,
        fitnessGoal: 'General Fitness',
        fitnessLevel: 'Beginner',
      });
      setSuccessMessage('Account created successfully! Welcome to FITLIFE PRO.');
      setTimeout(() => {
        onClose();
      }, 700);
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Demo Auto-Fill Shortcut for Single Athlete
  const autoFillAthlete = () => {
    setActiveTab('phone');
    setPhoneLoginType('password');
    setCountryCode('+1');
    setPhoneNumber('5553829012');
    setEmail('alex.runner@fitlifepro.com');
    setPassword('Fitness2026!');
    setErrorMessage('');
  };

  return (
    <div
      id="auth-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl shadow-black/80 overflow-hidden">
        {/* Top Header Banner */}
        <div className="relative px-6 pt-6 pb-4 border-b border-neutral-800/80 bg-neutral-950/60">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800/60 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs">
              FL
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              FITLIFE PRO Personal Portal
            </span>
          </div>

          <h2 className="text-xl font-bold font-display text-white tracking-tight">
            {mode === 'signin' ? 'Sign In to Your Account' : 'Create Athlete Profile'}
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            {mode === 'signin'
              ? 'Access your biometrics, daily workout routines & meal schedules'
              : 'Start your personal nutrition and fitness telemetry'}
          </p>

          {/* Mode Switcher Tabs (Log In vs Sign In / Register) */}
          <div className="flex items-center gap-1 mt-4 p-1 bg-neutral-900 border border-neutral-800 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMessage('');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                mode === 'signin'
                  ? 'bg-emerald-500 text-black shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Log In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMessage('');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                mode === 'signup'
                  ? 'bg-emerald-500 text-black shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Sign In / Register</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Quick Demo Shortcut Banner */}
          <div className="mb-4 p-2.5 bg-neutral-950/80 border border-neutral-800/80 rounded-xl flex items-center justify-between text-xs">
            <span className="text-[11px] text-neutral-400 font-medium flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Quick 1-click test:
            </span>
            <button
              type="button"
              onClick={autoFillAthlete}
              className="px-2.5 py-1 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 hover:text-white rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1.5"
            >
              <span>Auto-Fill Demo Athlete</span>
            </button>
          </div>

          {/* Alert Messages */}
          {errorMessage && (
            <div className="mb-4 p-3 bg-red-950/40 border border-red-800/60 rounded-xl text-xs text-red-300 flex items-start gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-xs text-emerald-300 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* SIMULATED SMS / EMAIL NOTIFICATION BANNER */}
          {isOtpSent && previewOtp && (
            <div className="mb-4 p-3.5 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-xs text-emerald-200">
              <div className="flex items-center justify-between font-bold text-[11px] uppercase tracking-wider text-emerald-400 mb-1">
                <span className="flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5" />
                  Simulated Carrier Dispatch
                </span>
                <span className="font-mono text-emerald-300">Live Code</span>
              </div>
              <p className="text-neutral-300 text-xs mb-2">
                {otpMessage || `Your FITLIFE PRO verification code is `}
                <strong className="text-emerald-400 font-mono tracking-widest text-sm bg-neutral-900 px-2 py-0.5 rounded border border-emerald-800 ml-1">
                  {previewOtp}
                </strong>
              </p>
              <button
                type="button"
                onClick={() => setOtpCode(previewOtp)}
                className="w-full py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-lg text-[11px] font-semibold transition-colors"
              >
                Auto-fill Code ({previewOtp})
              </button>
            </div>
          )}

          {/* -------------------- SIGN IN MODE -------------------- */}
          {mode === 'signin' && (
            <>
              {/* Channel Selector: Phone Number vs Email ID */}
              <div className="flex items-center justify-center gap-4 mb-4 pb-3 border-b border-neutral-800/70">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('phone');
                    setErrorMessage('');
                  }}
                  className={`flex items-center gap-2 pb-1.5 text-xs font-semibold border-b-2 transition-colors ${
                    activeTab === 'phone'
                      ? 'text-emerald-400 border-emerald-400'
                      : 'text-neutral-400 border-transparent hover:text-neutral-200'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  Phone Number
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('email');
                    setErrorMessage('');
                  }}
                  className={`flex items-center gap-2 pb-1.5 text-xs font-semibold border-b-2 transition-colors ${
                    activeTab === 'email'
                      ? 'text-emerald-400 border-emerald-400'
                      : 'text-neutral-400 border-transparent hover:text-neutral-200'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  Email Address
                </button>
              </div>

              <form onSubmit={handleSignIn} className="space-y-4">
                {/* --- PHONE NUMBER LOGIN --- */}
                {activeTab === 'phone' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-neutral-300 mb-1">
                        Mobile Phone Number
                      </label>
                      <div className="flex gap-2">
                        {/* Country Code Picker */}
                        <select
                          value={countryCode}
                          onChange={e => setCountryCode(e.target.value)}
                          className="w-28 px-2 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 transition-colors"
                        >
                          {COUNTRY_CODES.map(c => (
                            <option key={c.code} value={c.code}>
                              {c.flag} {c.code}
                            </option>
                          ))}
                        </select>
                        <div className="relative flex-1">
                          <input
                            type="tel"
                            value={phoneNumber}
                            onChange={e => setPhoneNumber(e.target.value)}
                            placeholder="555-382-9012"
                            className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Method toggle: OTP vs Password */}
                    <div className="flex items-center justify-between text-xs px-1">
                      <span className="text-[11px] text-neutral-400">Login method:</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPhoneLoginType('otp')}
                          className={`text-[11px] font-semibold ${
                            phoneLoginType === 'otp'
                              ? 'text-emerald-400 underline underline-offset-4'
                              : 'text-neutral-400 hover:text-neutral-200'
                          }`}
                        >
                          Instant OTP (SMS)
                        </button>
                        <span className="text-neutral-600">•</span>
                        <button
                          type="button"
                          onClick={() => setPhoneLoginType('password')}
                          className={`text-[11px] font-semibold ${
                            phoneLoginType === 'password'
                              ? 'text-emerald-400 underline underline-offset-4'
                              : 'text-neutral-400 hover:text-neutral-200'
                          }`}
                        >
                          Password
                        </button>
                      </div>
                    </div>

                    {/* If Phone with OTP */}
                    {phoneLoginType === 'otp' ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-medium text-neutral-300">
                            6-Digit Verification Code
                          </label>
                          <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={isLoading || otpCooldown > 0}
                            className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold disabled:opacity-50 transition-colors"
                          >
                            {otpCooldown > 0
                              ? `Resend in ${otpCooldown}s`
                              : isOtpSent
                              ? 'Resend SMS'
                              : 'Send Verification Code'}
                          </button>
                        </div>
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            maxLength={6}
                            value={otpCode}
                            onChange={e => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                            placeholder="Enter 6-digit OTP (e.g. 778899)"
                            className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors font-mono tracking-widest"
                          />
                        </div>
                      </div>
                    ) : (
                      /* If Phone with Password */
                      <div>
                        <label className="block text-xs font-medium text-neutral-300 mb-1">
                          Account Password
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className="w-full pl-9 pr-10 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(p => !p)}
                            className="absolute right-3 top-2.5 text-neutral-400 hover:text-neutral-200"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* --- EMAIL ADDRESS LOGIN --- */}
                {activeTab === 'email' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-neutral-300 mb-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder="athlete@fitlifepro.com"
                          className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors"
                        />
                      </div>
                    </div>

                    {/* Method selector: Password vs Magic Code OTP */}
                    <div className="flex items-center justify-between text-xs px-1">
                      <span className="text-[11px] text-neutral-400">Login method:</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEmailLoginType('password')}
                          className={`text-[11px] font-semibold ${
                            emailLoginType === 'password'
                              ? 'text-emerald-400 underline underline-offset-4'
                              : 'text-neutral-400 hover:text-neutral-200'
                          }`}
                        >
                          Password
                        </button>
                        <span className="text-neutral-600">•</span>
                        <button
                          type="button"
                          onClick={() => setEmailLoginType('otp')}
                          className={`text-[11px] font-semibold ${
                            emailLoginType === 'otp'
                              ? 'text-emerald-400 underline underline-offset-4'
                              : 'text-neutral-400 hover:text-neutral-200'
                          }`}
                        >
                          Email Magic OTP
                        </button>
                      </div>
                    </div>

                    {emailLoginType === 'password' ? (
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-medium text-neutral-300">Password</label>
                          <button
                            type="button"
                            onClick={() => setEmailLoginType('otp')}
                            className="text-[11px] text-emerald-400 hover:underline"
                          >
                            Use OTP instead
                          </button>
                        </div>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className="w-full pl-9 pr-10 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(p => !p)}
                            className="absolute right-3 top-2.5 text-neutral-400 hover:text-neutral-200"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-medium text-neutral-300">
                            Email Verification OTP
                          </label>
                          <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={isLoading || otpCooldown > 0}
                            className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold disabled:opacity-50 transition-colors"
                          >
                            {otpCooldown > 0
                              ? `Resend in ${otpCooldown}s`
                              : isOtpSent
                              ? 'Resend Email'
                              : 'Send Code'}
                          </button>
                        </div>
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            maxLength={6}
                            value={otpCode}
                            onChange={e => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                            placeholder="Enter 6-digit code (e.g. 778899)"
                            className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors font-mono tracking-widest"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Submit Sign In Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 mt-2 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Authenticating Athlete...</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {activeTab === 'phone'
                          ? phoneLoginType === 'otp'
                            ? 'Verify Phone & Sign In'
                            : 'Sign In with Phone'
                          : emailLoginType === 'otp'
                          ? 'Verify Email & Sign In'
                          : 'Sign In with Email'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}

          {/* -------------------- CREATE ACCOUNT MODE -------------------- */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="e.g. Jordan Smith"
                    className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="jordan.fitness@gmail.com"
                    className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Mobile Phone (for SMS telemetry & alerts)
                </label>
                <div className="flex gap-2">
                  <select
                    value={countryCode}
                    onChange={e => setCountryCode(e.target.value)}
                    className="w-24 px-2 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-200 focus:outline-none focus:border-emerald-500"
                  >
                    {COUNTRY_CODES.map(c => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={e => setPhoneNumber(e.target.value)}
                    placeholder="555-0199"
                    className="flex-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-9 pr-10 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-3 top-2.5 text-neutral-400 hover:text-neutral-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 mt-2 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Creating Profile...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In & Create Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Switch Prompt */}
          <div className="mt-4 pt-3 border-t border-neutral-800/60 text-center text-xs text-neutral-400 flex items-center justify-center gap-1.5">
            {mode === 'signin' ? (
              <>
                <span>New to FITLIFE PRO?</span>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setErrorMessage('');
                  }}
                  className="font-bold text-emerald-400 hover:underline"
                >
                  Sign In / Register here
                </button>
              </>
            ) : (
              <>
                <span>Already registered?</span>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setErrorMessage('');
                  }}
                  className="font-bold text-emerald-400 hover:underline"
                >
                  Log In here
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
