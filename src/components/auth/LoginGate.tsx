import React, { useState } from 'react';
import {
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
  Dumbbell,
  Carrot,
  Apple,
  Beef,
  Flame,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';

interface LoginGateProps {
  onSuccess?: () => void;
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

export const LoginGate: React.FC<LoginGateProps> = ({ onSuccess, initialMode = 'signin' }) => {
  const { login, register, sendOtp } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [activeTab, setActiveTab] = useState<'phone' | 'email'>('email');
  const [phoneLoginType, setPhoneLoginType] = useState<'otp' | 'password'>('password');
  const [emailLoginType, setEmailLoginType] = useState<'password' | 'otp'>('password');

  // Form Fields
  const [countryCode, setCountryCode] = useState('+1');
  const [phoneNumber, setPhoneNumber] = useState('5553829012');
  const [email, setEmail] = useState('alex.runner@fitlifepro.com');
  const [password, setPassword] = useState('Fitness2026!');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP State
  const [otpCode, setOtpCode] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [previewOtp, setPreviewOtp] = useState<string | null>(null);

  // Status
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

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
      setSuccessMessage(`Verification code sent to ${target}`);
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
            setErrorMessage('Please enter the 6-digit OTP code');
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

      setSuccessMessage('Signed in successfully! Loading FITLIFE PRO...');
      if (onSuccess) onSuccess();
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
      setSuccessMessage('Account registered successfully! Entering platform...');
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col justify-center items-center px-4 py-8 sm:px-6 lg:px-8 text-neutral-100 selection:bg-emerald-500 selection:text-black">
      {/* Background radial accent */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-black font-display text-xl mb-1 shadow-lg shadow-emerald-500/10">
            FL
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">
            FITLIFE PRO
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-sm mx-auto">
            Please sign in to access your workout plans, nutrition telemetry, and Fresh Market grocery ordering.
          </p>
        </div>

        {/* Feature Pills */}
        <div className="grid grid-cols-3 gap-2 text-[11px] text-neutral-300">
          <div className="p-2 rounded-xl bg-neutral-900/80 border border-neutral-800/80 text-center flex flex-col items-center gap-1">
            <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
            <span>Workouts</span>
          </div>
          <div className="p-2 rounded-xl bg-neutral-900/80 border border-neutral-800/80 text-center flex flex-col items-center gap-1">
            <Carrot className="w-3.5 h-3.5 text-emerald-400" />
            <span>Fresh Market</span>
          </div>
          <div className="p-2 rounded-xl bg-neutral-900/80 border border-neutral-800/80 text-center flex flex-col items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI Nutrition</span>
          </div>
        </div>

        {/* Auth Card */}
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-3xl p-5 sm:p-7 shadow-2xl shadow-black/80 backdrop-blur-md space-y-5">
          {/* Mode Switcher: Log In vs Sign In */}
          <div className="grid grid-cols-2 p-1.5 bg-neutral-950/90 rounded-2xl border border-neutral-800 text-xs font-bold gap-1">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMessage('');
              }}
              className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                mode === 'signin'
                  ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 font-black'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-900/60'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Log In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMessage('');
              }}
              className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                mode === 'signup'
                  ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 font-black'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-900/60'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              <span>Sign In / Register</span>
            </button>
          </div>

          {/* Alert Messages */}
          {errorMessage && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
          {successMessage && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* SIGN IN FORM */}
          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              {/* Tabs: Phone vs Email */}
              <div className="flex border-b border-neutral-800 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('phone');
                    setErrorMessage('');
                  }}
                  className={`flex-1 pb-2.5 font-bold flex items-center justify-center gap-1.5 border-b-2 transition-all ${
                    activeTab === 'phone'
                      ? 'border-emerald-500 text-emerald-400'
                      : 'border-transparent text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Phone Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('email');
                    setErrorMessage('');
                  }}
                  className={`flex-1 pb-2.5 font-bold flex items-center justify-center gap-1.5 border-b-2 transition-all ${
                    activeTab === 'email'
                      ? 'border-emerald-500 text-emerald-400'
                      : 'border-transparent text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email Login</span>
                </button>
              </div>

              {/* Phone Input View */}
              {activeTab === 'phone' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1">
                      Phone Number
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
                        required
                        value={phoneNumber}
                        onChange={e => setPhoneNumber(e.target.value)}
                        placeholder="555-0199"
                        className="flex-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>
                  </div>

                  {/* Login Type Switcher (OTP vs Password) */}
                  <div className="flex items-center justify-between text-[11px] text-neutral-400">
                    <span>Verify with:</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPhoneLoginType('otp')}
                        className={`px-2 py-0.5 rounded-md ${
                          phoneLoginType === 'otp'
                            ? 'bg-neutral-800 text-emerald-400 font-bold'
                            : 'text-neutral-500 hover:text-neutral-300'
                        }`}
                      >
                        SMS OTP
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhoneLoginType('password')}
                        className={`px-2 py-0.5 rounded-md ${
                          phoneLoginType === 'password'
                            ? 'bg-neutral-800 text-emerald-400 font-bold'
                            : 'text-neutral-500 hover:text-neutral-300'
                        }`}
                      >
                        Password
                      </button>
                    </div>
                  </div>

                  {phoneLoginType === 'otp' ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={otpCode}
                          onChange={e => setOtpCode(e.target.value)}
                          placeholder="6-digit OTP code"
                          className="flex-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white tracking-widest font-mono text-center focus:outline-none focus:border-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={isLoading || otpCooldown > 0}
                          className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-white rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap"
                        >
                          {otpCooldown > 0 ? `Resend (${otpCooldown}s)` : 'Send OTP'}
                        </button>
                      </div>
                      {previewOtp && (
                        <p className="text-[10px] text-emerald-400 font-mono">
                          Simulated OTP for demo: <span className="font-bold underline">{previewOtp}</span>
                        </p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-medium text-neutral-300 mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          placeholder="Account password"
                          className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-2.5 text-neutral-500 hover:text-neutral-300"
                        >
                          {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Email Input View */}
              {activeTab === 'email' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="alex.runner@fitlifepro.com"
                      className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Your password"
                        className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-neutral-500 hover:text-neutral-300"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <div className="text-[11px] text-neutral-500 pt-1 flex items-center justify-between">
                      <span>Demo Account:</span>
                      <span className="font-mono text-emerald-400">alex.runner@fitlifepro.com / Fitness2026!</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Logging in...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Log In & Open Website</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-auto" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* SIGN UP / SIGN IN FORM */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="e.g. Jordan Hayes"
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="jordan@example.com"
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Signing in & Registering...</span>
                  </>
                ) : (
                  <>
                    <UserIcon className="w-4 h-4" />
                    <span>Sign In & Create Profile</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-auto" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Switch Prompt */}
          <div className="pt-2 text-center text-xs text-neutral-400 flex items-center justify-center gap-1.5">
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
                <span>Already have an account?</span>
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

          <div className="pt-2 text-center text-[10px] text-neutral-500 border-t border-neutral-800/80 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Secure 256-bit encrypted authentication & biometric privacy</span>
          </div>
        </div>
      </div>
    </div>
  );
};
