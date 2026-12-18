import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  LogIn,
  MailCheck,
  UserPlus,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/useAuth';

const TABS = [
  { id: 'signin', label: 'Sign in', icon: LogIn },
  { id: 'signup', label: 'Sign up', icon: UserPlus },
  { id: 'verify', label: 'Verify email', icon: MailCheck },
  { id: 'reset', label: 'Reset password', icon: KeyRound },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkPasswordRules(password) {
  return [
    { id: 'len', label: 'At least 8 characters', ok: password.length >= 8 },
    { id: 'upper', label: 'One uppercase letter', ok: /[A-Z]/.test(password) },
    { id: 'lower', label: 'One lowercase letter', ok: /[a-z]/.test(password) },
    { id: 'num', label: 'One number', ok: /[0-9]/.test(password) },
    {
      id: 'sym',
      label: 'One symbol (!@#$%^&*)',
      ok: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

function isPasswordValid(password) {
  return checkPasswordRules(password).every((rule) => rule.ok);
}

export default function LoginPage() {
  const {
    user,
    isDemoMode,
    signIn,
    signUp,
    verifyEmail,
    resendCode,
    startPasswordReset,
    finishPasswordReset,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from || '/account';

  const [activeTab, setActiveTab] = useState('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetRequested, setResetRequested] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (user) {
      navigate(redirectTarget, { replace: true });
    }
  }, [user, navigate, redirectTarget]);

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setFieldErrors({});
    setFormError('');
    setStatusMessage('');
  };

  const handleSignIn = async (event) => {
    event.preventDefault();
    const errs = {};
    if (!EMAIL_RE.test(email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!password) {
      errs.password = 'Enter your password.';
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setFormError('');
    try {
      await signIn({ email, password });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async (event) => {
    event.preventDefault();
    const errs = {};
    if (name.trim().length < 2) {
      errs.name = 'Enter your name (at least 2 characters).';
    }
    if (!EMAIL_RE.test(email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!isPasswordValid(password)) {
      errs.password = 'Password must meet all rules listed below.';
    }
    if (confirmPass !== password) {
      errs.confirmPass = 'Passwords do not match.';
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setFormError('');
    try {
      const res = await signUp({ name, email, password });
      setStatusMessage(res.message);
      if (res.needsVerification) {
        setActiveTab('verify');
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyEmail = async (event) => {
    event.preventDefault();
    const errs = {};
    if (!EMAIL_RE.test(email.trim())) {
      errs.email = 'Enter the email address you signed up with.';
    }
    if (!/^[0-9]{6}$/.test(code.trim())) {
      errs.code = 'Enter the 6-digit verification code.';
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setFormError('');
    try {
      await verifyEmail({ email, code });
      setStatusMessage('Email verified. You can now sign in.');
      setActiveTab('signin');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (!EMAIL_RE.test(email.trim())) {
      setFieldErrors({ email: 'Enter your email address first.' });
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await resendCode(email);
      setStatusMessage('If an account exists, a new verification code was sent.');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetRequest = async (event) => {
    event.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setFieldErrors({ email: 'Enter a valid email address.' });
      return;
    }
    setSubmitting(true);
    setFieldErrors({});
    setFormError('');
    try {
      const res = await startPasswordReset(email);
      setResetRequested(true);
      setStatusMessage(res.message);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetConfirm = async (event) => {
    event.preventDefault();
    const errs = {};
    if (!EMAIL_RE.test(email.trim())) {
      errs.email = 'Enter your email address.';
    }
    if (!/^[0-9]{6}$/.test(code.trim())) {
      errs.code = 'Enter the 6-digit reset code.';
    }
    if (!isPasswordValid(newPassword)) {
      errs.newPassword = 'New password must meet all password rules.';
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setFormError('');
    try {
      await finishPasswordReset({ email, code, newPassword });
      setResetRequested(false);
      setCode('');
      setNewPassword('');
      setStatusMessage('Password updated. You can now sign in.');
      setActiveTab('signin');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const rulesToCheck =
    activeTab === 'reset' ? newPassword : password;
  const passwordRules = checkPasswordRules(rulesToCheck);

  return (
    <>
      <PageHeader
        title="Login & Sign Up"
        description="Access your saved Indian places, travel plans, checklists, and winter preferences."
        badge={isDemoMode ? 'Demo Mode' : 'Amazon Cognito'}
        icon={LogIn}
      />

      <section className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-5">
        {isDemoMode && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-amber bg-white/95 px-4 py-3 text-xs sm:text-sm text-ink shadow-sm"
          >
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber" aria-hidden="true" />
            <span>
              <strong>Demo mode:</strong> Amazon Cognito environment variables are
              not configured. Sign-in stays in memory only and never stores or
              checks real passwords.
            </span>
          </div>
        )}

        <Card padding="p-5 sm:p-7">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Authentication options"
            className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl bg-snow p-1.5 border border-frost-gray mb-6"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => switchTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                    selected
                      ? 'bg-winter-blue text-ink-light shadow-xs'
                      : 'text-ink-muted hover:text-ink hover:bg-ice-blue/40'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {statusMessage && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2 rounded-xl border border-cyan/50 bg-ice-blue/60 px-3.5 py-2.5 text-xs sm:text-sm text-navy"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-winter-blue" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-amber/60 bg-amber/15 px-3.5 py-2.5 text-xs sm:text-sm text-ink"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          {/* Sign in */}
          {activeTab === 'signin' && (
            <form onSubmit={handleSignIn} noValidate className="space-y-4">
              <div>
                <label htmlFor="signin-email" className="block text-sm font-medium text-ink">
                  Email address
                </label>
                <input
                  id="signin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-frost-gray bg-snow px-3.5 py-2.5 text-sm text-ink focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="signin-password" className="block text-sm font-medium text-ink">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-frost-gray bg-snow pl-3.5 pr-10 py-2.5 text-sm text-ink focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.password}</p>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>
          )}

          {/* Sign up */}
          {activeTab === 'signup' && (
            <form onSubmit={handleSignUp} noValidate className="space-y-4">
              <div>
                <label htmlFor="signup-name" className="block text-sm font-medium text-ink">
                  Full name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-frost-gray bg-snow px-3.5 py-2.5 text-sm text-ink focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-sm font-medium text-ink">
                  Email address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-frost-gray bg-snow px-3.5 py-2.5 text-sm text-ink focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-sm font-medium text-ink">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-frost-gray bg-snow pl-3.5 pr-10 py-2.5 text-sm text-ink focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.password}</p>
                )}

                <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">
                  {passwordRules.map((rule) => (
                    <li
                      key={rule.id}
                      className={
                        rule.ok ? 'text-emerald-700 font-medium' : 'text-ink-muted'
                      }
                    >
                      {rule.ok ? '✓' : '•'} {rule.label}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <label htmlFor="signup-confirm" className="block text-sm font-medium text-ink">
                  Confirm password
                </label>
                <input
                  id="signup-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-frost-gray bg-snow px-3.5 py-2.5 text-sm text-ink focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
                />
                {fieldErrors.confirmPass && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.confirmPass}</p>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? 'Creating account...' : 'Create account'}
              </Button>
            </form>
          )}

          {/* Verify email */}
          {activeTab === 'verify' && (
            <form onSubmit={handleVerifyEmail} noValidate className="space-y-4">
              <div>
                <label htmlFor="verify-email" className="block text-sm font-medium text-ink">
                  Email address
                </label>
                <input
                  id="verify-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-frost-gray bg-snow px-3.5 py-2.5 text-sm text-ink focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="verify-code" className="block text-sm font-medium text-ink">
                  6-digit verification code
                </label>
                <input
                  id="verify-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className="mt-1.5 w-full rounded-xl border border-frost-gray bg-snow px-3.5 py-2.5 text-sm text-ink focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
                />
                {fieldErrors.code && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.code}</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1"
                  disabled={submitting}
                >
                  {submitting ? 'Verifying...' : 'Verify email'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleResendCode}
                  disabled={submitting}
                >
                  Resend code
                </Button>
              </div>
            </form>
          )}

          {/* Reset password */}
          {activeTab === 'reset' && (
            <form
              onSubmit={resetRequested ? handleResetConfirm : handleResetRequest}
              noValidate
              className="space-y-4"
            >
              <div>
                <label htmlFor="reset-email" className="block text-sm font-medium text-ink">
                  Email address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-frost-gray bg-snow px-3.5 py-2.5 text-sm text-ink focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
                )}
              </div>

              {resetRequested && (
                <>
                  <div>
                    <label htmlFor="reset-code" className="block text-sm font-medium text-ink">
                      6-digit reset code
                    </label>
                    <input
                      id="reset-code"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-frost-gray bg-snow px-3.5 py-2.5 text-sm text-ink focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
                    />
                    {fieldErrors.code && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.code}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="reset-newpass" className="block text-sm font-medium text-ink">
                      New password
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="reset-newpass"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-xl border border-frost-gray bg-snow pl-3.5 pr-10 py-2.5 text-sm text-ink focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.newPassword && (
                      <p className="mt-1 text-xs text-red-700">
                        {fieldErrors.newPassword}
                      </p>
                    )}
                    <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">
                      {passwordRules.map((rule) => (
                        <li
                          key={rule.id}
                          className={
                            rule.ok ? 'text-emerald-700 font-medium' : 'text-ink-muted'
                          }
                        >
                          {rule.ok ? '✓' : '•'} {rule.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={submitting}
              >
                {submitting
                  ? 'Submitting...'
                  : resetRequested
                    ? 'Confirm new password'
                    : 'Send reset code'}
              </Button>
            </form>
          )}
        </Card>
      </section>
    </>
  );
}
