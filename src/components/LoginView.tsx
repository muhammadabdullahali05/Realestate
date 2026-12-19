import { useState, FormEvent } from 'react';
import { 
  Fingerprint, 
  Lock, 
  Mail, 
  ChevronRight, 
  UserCheck, 
  User, 
  ShieldCheck, 
  Briefcase, 
  Phone, 
  HelpCircle, 
  ExternalLink,
  Laptop,
  CheckCircle,
  AlertTriangle,
  X,
  Eye,
  EyeOff
} from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';

interface LoginViewProps {
  onLoginSuccess: (user: { name: string; email: string; role: 'admin' | 'agent' | 'client'; agentId?: string; license?: string; phone?: string }) => void;
  onCancel: () => void;
}

export default function LoginView({ onLoginSuccess, onCancel }: LoginViewProps) {
  // Mode toggles
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showAuthGuide, setShowAuthGuide] = useState(false);

  // Form Fields - Login
  const [email, setEmail] = useState('elite@estateelite.pk');
  const [password, setPassword] = useState('elite2026');

  // Form Fields - Register
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');
  const [registerRole, setRegisterRole] = useState<'agent' | 'client'>('client');
  const [registerPassword, setRegisterPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPopupBlocked, setIsPopupBlocked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // OTP Verification flow states
  const [verificationStep, setVerificationStep] = useState<'form' | 'otp'>('form');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [sandboxOtp, setSandboxOtp] = useState<string | null>(null);
  const [otpInfoMsg, setOtpInfoMsg] = useState('');

  // Handle Google Sign In
  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setIsPopupBlocked(false);
    setIsSubmitting(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const firebaseUser = result.user;
      if (firebaseUser.email) {
        // Exchange session or create profile with API route
        const res = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: firebaseUser.email, password: "" })
        });
        const data = await res.json();
        
        if (res.ok && data.success) {
          onLoginSuccess(data.user);
        } else {
          // Sync new user as a VIP client automatically
          onLoginSuccess({
            name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
            email: firebaseUser.email,
            role: 'client'
          });
        }
      }
    } catch (err: any) {
      console.error("Google Auth error:", err);
      if (err.code === 'auth/popup-closed-by-user' || err.message?.includes('popup-closed-by-user')) {
        setIsPopupBlocked(true);
        setErrorMsg('The sign-in popup was closed or blocked. Browsers block popups inside iframe views.');
      } else {
        setErrorMsg(err.message || 'Google Auth flow was interrupted. Please confirm provider setup in Firebase.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Sign In submission
  const handleSignInSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsPopupBlocked(false);
    setIsSubmitting(true);

    try {
      // 1. Try Firebase Auth client-side email/password authentication
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (authErr) {
        console.warn("Firebase Auth email password client fallback: ", authErr);
      }

      // 2. Query standard system credential authorization and session builder
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      
      if (res.ok && data.success) {
        onLoginSuccess(data.user);
      } else {
        setErrorMsg(data.error || 'Authentication rejected. Verify your credentials.');
        setIsSubmitting(false);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg('API offline. Please retry in a few moments.');
      setIsSubmitting(false);
    }
  };

  // Handle Resend OTP Request
  const handleResendOtp = async () => {
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/register/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: registerName,
          email: registerEmail,
          role: registerRole,
          phone: registerPhone
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSandboxOtp(data.demoOtp || null);
        setOtpInfoMsg(`A fresh OTP code has been successfully dispatched to ${registerEmail}.`);
      } else {
        setErrorMsg(data.error || 'Failed to dispatch verification code.');
      }
    } catch (err) {
      setErrorMsg('Failed to connect to verification server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Corporate Sign Up submission
  const handleSignUpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsPopupBlocked(false);
    setIsSubmitting(true);

    if (verificationStep === 'form') {
      if (!registerName.trim() || !registerEmail.trim() || !registerPassword.trim()) {
        setErrorMsg('Please complete all fundamental registration fields.');
        setIsSubmitting(false);
        return;
      }

      try {
        // 1. Dispatch OTP email first before committing database entries
        const res = await fetch("/api/register/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: registerName,
            email: registerEmail,
            role: registerRole,
            phone: registerPhone
          })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          setSandboxOtp(data.demoOtp || null);
          setOtpInfoMsg(data.message || `An email containing your 6-digit OTP code was sent to ${registerEmail}.`);
          setVerificationStep('otp');
        } else {
          setErrorMsg(data.error || 'Failed to dispatch verification OTP code.');
        }
      } catch (err: any) {
        console.error(err);
        setErrorMsg('API offline. Please retry in a few moments.');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // verificationStep === 'otp'
      if (!enteredOtp.trim() || enteredOtp.trim().length !== 6) {
        setErrorMsg('Please enter a valid 6-digit OTP code.');
        setIsSubmitting(false);
        return;
      }

      try {
        // 1. Verify OTP with backend
        const verifyRes = await fetch("/api/register/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: registerEmail,
            otp: enteredOtp.trim()
          })
        });
        const verifyData = await verifyRes.json();

        if (!verifyRes.ok || !verifyData.success) {
          setErrorMsg(verifyData.error || 'Incorrect OTP code. Please try again.');
          setIsSubmitting(false);
          return;
        }

        // 2. Create the authentication credentials in Firebase Auth
        try {
          await createUserWithEmailAndPassword(auth, registerEmail, registerPassword);
        } catch (authRegErr: any) {
          console.warn("Firebase credential writing warning:", authRegErr.message);
        }

        // 3. Complete actual account creation/profile entry in the database
        const registerRes = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: registerName,
            email: registerEmail,
            role: registerRole,
            phone: registerPhone,
            password: registerPassword
          })
        });
        const registerData = await registerRes.json();

        if (registerRes.ok && registerData.success) {
          onLoginSuccess(registerData.user);
        } else {
          setErrorMsg(registerData.error || 'Failed to complete registration profile entries.');
          setIsSubmitting(false);
        }
      } catch (err: any) {
        console.error(err);
        setErrorMsg('An unexpected error occurred during verification. Please retry.');
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-6 md:py-16 select-none text-left">
      <div className="glass-card rounded-[32px] overflow-hidden grid grid-cols-1 md:grid-cols-2 min-h-[620px] border border-slate-200 shadow-xl relative bg-surface">
        
        {/* Left Side: Interactive Branding & Activation Guide Panel */}
        <div className="bg-slate-50 relative p-10 md:p-12 flex flex-col justify-between text-left overflow-hidden border-r border-slate-100 transition-all">
          {/* Subtle elegant gradient backdrop dots */}
          <div className="absolute top-0 left-0 w-80 h-80 bg-blue-500/5 blur-[100px] rounded-full pointer-events-none"></div>
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-sky-500/5 blur-[100px] rounded-full pointer-events-none"></div>
          
          <div className="relative z-10 flex items-center justify-between">
            <span 
              onClick={onCancel}
              className="font-black text-2xl text-blue-600 tracking-tight font-sans block cursor-pointer select-none"
            >
              EstateElite
            </span>
            <button
              type="button"
              onClick={() => setShowAuthGuide(!showAuthGuide)}
              className="text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200/50 px-3 py-1.5 rounded-full transition-all flex items-center gap-1 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              {showAuthGuide ? "Show Core Intro" : "Authenticators Guide"}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {!showAuthGuide ? (
              <motion.div 
                key="branding"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.25 }}
                className="space-y-6 relative z-10 py-10"
              >
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-full inline-block">
                  {isRegisterMode ? "Registry Signup Portal" : "Authority Portal"}
                </span>

                <h2 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight font-sans">
                  {isRegisterMode 
                    ? "Join Pakistan's Elite Real Estate Network" 
                    : "Gateway to Complete Portfolios"
                  }
                </h2>
                <p className="text-slate-600 font-sans text-body-lg leading-relaxed">
                  {isRegisterMode
                    ? "Establish dynamic broker listings or buyer profiles. Access secure database sync, coordinates and instant express interest boards."
                    : "Manage first-class luxury listings in Lahore DHA, Gulberg III & Margalla sectors. Instantly synchronize your secure buyer interests in real-time."
                  }
                </p>
                <div className="pt-4 flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping"></div>
                  <span className="text-xs font-bold text-slate-500 font-sans uppercase tracking-wider">
                    Secured by Google Firebase
                  </span>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="guide"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-5 relative z-10 py-6"
              >
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-full inline-block">
                  Auth Setup Guide 📐
                </span>
                
                <h3 className="text-xl font-bold text-slate-800 tracking-tight">How to Enable Authentication</h3>
                
                <div className="space-y-3.5">
                  <div className="flex gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center font-mono text-[10px] font-bold text-blue-600 flex-shrink-0 mt-0.5">1</div>
                    <div className="text-xs text-slate-600 leading-normal">
                      <p className="font-bold text-slate-800">Activate in Firebase Console</p>
                      <p className="mt-0.5">Go to the <a href="https://console.firebase.google.com/project/xerotic-totality-btpfc/authentication/providers" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline font-bold inline-flex items-center gap-0.5">Firebase Auth Panel <ExternalLink className="w-3 h-3" /></a>, click <strong className="text-slate-700">Get Started</strong>, select <strong className="text-slate-700">Google</strong>, enable it &amp; save.</p>
                    </div>
                  </div>

                  <div className="flex gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center font-mono text-[10px] font-bold text-blue-600 flex-shrink-0 mt-0.5">2</div>
                    <div className="text-xs text-slate-600 leading-normal">
                      <p className="font-bold text-slate-800">Resolve Iframe Popup Blocks</p>
                      <p className="mt-0.5">This live demo runs inside an iframe. Click the <strong className="text-slate-800">"New Tab" icon ↗</strong> in the top-right corner to open the app stand-alone which allows Google popup auth to operate freely.</p>
                    </div>
                  </div>

                  <div className="flex gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center font-mono text-[10px] font-bold text-blue-600 flex-shrink-0 mt-0.5">3</div>
                    <div className="text-xs text-slate-600 leading-normal">
                      <p className="font-bold text-slate-800">Bypass Authentication Anytime</p>
                      <p className="mt-0.5">You don't need real credentials. Use our preconfigured bypass accounts inside the login form to explore immediately.</p>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-2xl">
                  <p className="text-[10px] text-slate-500 font-mono leading-relaxed">
                    Firebase Project ID: <br/>{auth.app.options.projectId}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative z-10 flex gap-4 text-xs font-bold uppercase text-blue-600/70 tracking-wider font-mono">
            <span>ISLAMABAD E-7</span>
            <span>•</span>
            <span>GULBERG III</span>
            <span>•</span>
            <span>DHA SECTORS</span>
          </div>
        </div>

        {/* Right Side: Interactive Forms with Mode Switching */}
        <div className="p-8 md:p-12 flex flex-col justify-center text-left bg-surface relative">
          <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 blur-[80px] rounded-full pointer-events-none"></div>

          {/* Mode Switcher Tabs */}
          <div className="flex border-b border-slate-100 mb-6 gap-4">
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode(false);
                setErrorMsg('');
                setIsPopupBlocked(false);
                setVerificationStep('form');
                setEnteredOtp('');
                setSandboxOtp(null);
              }}
              className={`pb-3 font-sans text-xs font-bold tracking-wider uppercase transition-colors relative cursor-pointer ${
                !isRegisterMode 
                  ? 'text-blue-600' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Log In
              {!isRegisterMode && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-blue-600 rounded-full"></span>}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode(true);
                setErrorMsg('');
                setIsPopupBlocked(false);
                setVerificationStep('form');
                setEnteredOtp('');
                setSandboxOtp(null);
              }}
              className={`pb-3 font-sans text-xs font-bold tracking-wider uppercase transition-colors relative cursor-pointer ${
                isRegisterMode 
                  ? 'text-blue-600' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Create Account
              {isRegisterMode && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-blue-600 rounded-full"></span>}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-5 p-4 bg-red-50 border border-red-100 text-red-600 text-xs rounded-2xl font-medium select-none text-left space-y-2"
              >
                <div className="flex items-center gap-2 font-bold text-red-700">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Authentication Concern</span>
                </div>
                <p className="leading-relaxed">{errorMsg}</p>
                
                {isPopupBlocked && (
                  <div className="mt-2.5 p-3 bg-surface border border-red-100 rounded-xl space-y-1.5 text-[11px] text-slate-600">
                    <p className="font-bold text-slate-800">💡 Browser Settings & Setup Tips:</p>
                    <ul className="list-disc pl-4 space-y-1 leading-normal text-slate-500">
                      <li>
                        Confirm Google Sign-In is <strong className="text-slate-700">Enabled</strong> in the console.
                      </li>
                      <li>
                        Click <strong className="text-slate-700">"Open App in New Tab" ↗</strong> on the top-right toolbar.
                      </li>
                      <li>
                        Select Google popup, authorize, and sync instantly.
                      </li>
                    </ul>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {!isRegisterMode ? (
            /* --- LOGIN FORM --- */
            <div className="space-y-6">
              <form onSubmit={handleSignInSubmit} className="space-y-4">
                {/* Username/Email Input */}
                <div className="space-y-1.5 relative">
                  <label htmlFor="login-email" className="text-[10px] text-slate-500 font-bold tracking-wider uppercase block">ADMIN &amp; AGENT EMAIL</label>
                  <div className="relative flex items-center">
                    <Mail className="absolute left-4 w-4.5 h-4.5 text-blue-500 flex-shrink-0" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="elite@estateelite.pk"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-surface rounded-2xl pl-12 pr-4 py-3 focus:outline-none text-slate-800 font-sans text-sm transition-all shadow-xs"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-1.5 relative">
                  <label htmlFor="login-password" className="text-[10px] text-slate-500 font-bold tracking-wider uppercase block">SECURE KEY (PASSWORD)</label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-4 w-4.5 h-4.5 text-blue-500 flex-shrink-0" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-surface rounded-2xl pl-12 pr-12 py-3 focus:outline-none text-slate-800 font-sans text-sm transition-all shadow-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 grid place-items-center w-8 h-8 rounded-full text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Default Bypass Instructions */}
                <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-2xl select-none">
                  <div className="flex gap-2.5 items-start">
                    <UserCheck className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-left">
                      <div className="text-[10px] text-blue-700 font-extrabold uppercase tracking-wider flex items-center gap-1">
                        <span>Instant Access Bypass Credentials</span>
                        <span className="bg-blue-100 text-[8px] text-blue-800 font-black px-1 rounded">PRO</span>
                      </div>
                      <p className="text-[10.5px] text-slate-600 mt-1 leading-relaxed">
                        Email: <strong className="text-slate-800 font-semibold">elite@estateelite.pk</strong> <br/>
                        Password: <strong className="text-slate-800 font-semibold">elite2026</strong>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Rows */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={onCancel}
                    type="button"
                    className="text-slate-400 hover:text-slate-600 text-[10px] font-bold uppercase tracking-widest hover:underline cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-full flex items-center gap-1.5 shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20 transition-all active:scale-95 text-[11px] uppercase tracking-widest disabled:opacity-50 cursor-pointer select-none"
                  >
                    {isSubmitting ? (
                      <>
                        <Fingerprint className="w-3.5 h-3.5 animate-pulse text-white" /> Unlocking...
                      </>
                    ) : (
                      <>
                        Authorize <ChevronRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* OR Divider */}
              <div className="relative flex items-center justify-center pt-2">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-100" />
                </div>
                <span className="relative bg-surface px-3 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                  Or Secure Auth
                </span>
              </div>

              {/* Google login CTA */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 border border-blue-200 hover:border-blue-300 rounded-2xl flex items-center justify-center gap-2.5 hover:bg-blue-50/30 transition-colors cursor-pointer bg-surface text-slate-700 font-bold text-[10px] uppercase tracking-widest shadow-xs"
                >
                  <svg className="w-3.5 h-3.5 flex-shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.13-4.53z" />
                  </svg>
                  Continue with Google
                </button>
                <p className="text-[10px] text-slate-400 text-center leading-normal">
                  Trouble logging in? Toggle the <span className="font-bold text-blue-500 hover:underline cursor-pointer" onClick={() => setShowAuthGuide(true)}>Setup Guide</span> at the left side of this portal.
                </p>
              </div>
            </div>
          ) : (
            /* --- REGISTRATION FORM & OTP PANEL --- */
            verificationStep === 'otp' ? (
              <form onSubmit={handleSignUpSubmit} className="space-y-4">
                <div className="text-left space-y-2">
                  <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 border border-blue-100 px-3 py-1 rounded-full inline-block">
                    Verification Needed 📨
                  </span>
                  <h3 className="text-lg font-black text-slate-800 tracking-tight">Enter OTP Code</h3>
                  <p className="text-xs text-slate-600 leading-normal">
                    {otpInfoMsg}
                  </p>
                </div>

                {/* Simulated sandbox OTP badge */}
                {sandboxOtp && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-2xl select-none text-left">
                    <p className="text-[10.5px] text-emerald-800 font-bold leading-normal">
                      💡 Sandbox Environment OTP:
                    </p>
                    <p className="text-xs text-emerald-700 mt-1 leading-normal">
                      Since real SMTP server credentials aren't configured yet, your registration OTP has been routed here: <strong className="text-emerald-900 font-extrabold text-sm font-mono select-all bg-surface px-2 py-0.5 rounded border border-emerald-200">{sandboxOtp}</strong>. Feel free to copy-paste it!
                    </p>
                  </div>
                )}

                {/* OTP Input */}
                <div className="space-y-1 relative">
                  <label className="text-[10px] text-slate-500 font-bold tracking-wider uppercase block">6-Digit Verification Code (OTP)</label>
                  <div className="relative flex items-center">
                    <Fingerprint className="absolute left-4 w-4.5 h-4.5 text-blue-500 flex-shrink-0" />
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={enteredOtp}
                      onChange={(e) => setEnteredOtp(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="e.g. 123456"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-surface rounded-2xl pl-12 pr-4 py-3 focus:outline-none text-slate-800 font-mono text-center text-lg tracking-[0.25em] font-extrabold transition-all shadow-xs"
                    />
                  </div>
                </div>

                {/* Resend and Actions row */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isSubmitting}
                    className="text-blue-600 hover:text-blue-800 text-[10px] font-bold uppercase tracking-widest hover:underline cursor-pointer disabled:opacity-50"
                  >
                    Resend OTP Code
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setVerificationStep('form');
                      setErrorMsg('');
                    }}
                    className="text-slate-400 hover:text-slate-600 text-[10px] font-bold uppercase tracking-widest hover:underline cursor-pointer"
                  >
                    Change Details
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-5 rounded-2xl flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/10 hover:shadow-lg transition-all active:scale-95 text-[11px] uppercase tracking-widest disabled:opacity-50 cursor-pointer select-none mt-4"
                >
                  {isSubmitting ? (
                    <>Completing Signup...</>
                  ) : (
                    <>Verify &amp; Create Account <ChevronRight className="w-3.5 h-3.5" /></>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
                
                {/* Name */}
                <div className="space-y-1 relative">
                  <label className="text-[10px] text-slate-500 font-bold tracking-wider uppercase block">Full Name</label>
                  <div className="relative flex items-center">
                    <User className="absolute left-4 w-4 h-4 text-blue-500 flex-shrink-0" />
                    <input
                      type="text"
                      required
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      placeholder="e.g. Faisal Iqbal"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-surface rounded-2xl pl-11 pr-4 py-2.5 text-sm focus:outline-none text-slate-800 font-sans shadow-xs transition-all"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-1 relative">
                  <label className="text-[10px] text-slate-500 font-bold tracking-wider uppercase block">Email Address</label>
                  <div className="relative flex items-center">
                    <Mail className="absolute left-4 w-4 h-4 text-blue-500 flex-shrink-0" />
                    <input
                      type="email"
                      required
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="e.g. faisal@estateelite.pk"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-surface rounded-2xl pl-11 pr-4 py-2.5 text-sm focus:outline-none text-slate-800 font-sans shadow-xs transition-all"
                    />
                  </div>
                </div>

                {/* Role Selection Slider / Buttons */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-bold tracking-wider uppercase block">I am registering as an:</label>
                  <div className="grid grid-cols-2 gap-3 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setRegisterRole('client')}
                      className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                        registerRole === 'client' 
                          ? 'bg-blue-50 border-blue-400 text-blue-700' 
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      <span className="text-[10px] font-bold font-sans">VIP Client</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegisterRole('agent')}
                      className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                        registerRole === 'agent' 
                          ? 'bg-blue-50 border-blue-400 text-blue-700' 
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700'
                      }`}
                    >
                      <Briefcase className="w-4 h-4" />
                      <span className="text-[10px] font-bold font-sans">Licensed Agent</span>
                    </button>
                  </div>
                </div>

                {/* Conditional Phone */}
                <div className="space-y-1 relative">
                  <label className="text-[10px] text-slate-500 font-bold tracking-wider uppercase block">
                    Phone Number {registerRole === 'agent' ? '(Required for Brokerage)' : '(Optional)'}
                  </label>
                  <div className="relative flex items-center">
                    <Phone className="absolute left-4 w-4 h-4 text-blue-500 flex-shrink-0" />
                    <input
                      type="text"
                      required={(registerRole === 'agent')}
                      value={registerPhone}
                      onChange={(e) => setRegisterPhone(e.target.value)}
                      placeholder="e.g. +92 300 1234567"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-surface rounded-2xl pl-11 pr-4 py-2.5 text-sm focus:outline-none text-slate-800 font-sans shadow-xs transition-all"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1 relative">
                  <label className="text-[10px] text-slate-500 font-bold tracking-wider uppercase block">Secure Password</label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-4 w-4 h-4 text-blue-500 flex-shrink-0" />
                    <input
                      type="password"
                      required
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-surface rounded-2xl pl-11 pr-4 py-2.5 text-sm focus:outline-none text-slate-800 font-sans shadow-xs transition-all"
                    />
                  </div>
                </div>

                {/* Agent terms note */}
                {registerRole === 'agent' && (
                  <div className="p-2.5 bg-blue-50/50 border border-blue-100 rounded-2xl text-left select-none">
                    <div className="flex gap-2 items-start">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <p className="text-[10px] text-slate-600 leading-normal font-medium">
                        Agents are auto-assigned a certified license number (e.g. <strong className="text-blue-700">LIC2026-XXXX</strong>) and registered instantly onto the live portal.
                      </p>
                    </div>
                  </div>
                )}

                {/* Footer CTA */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setIsRegisterMode(false)}
                    className="text-slate-400 hover:text-slate-600 text-[10px] font-bold uppercase tracking-widest cursor-pointer"
                  >
                    Back to Sign In
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-full flex items-center gap-1 shadow-md shadow-blue-500/10 hover:shadow-lg transition-all active:scale-95 text-[11px] uppercase tracking-widest disabled:opacity-50 cursor-pointer select-none"
                  >
                    {isSubmitting ? (
                      <>Signing Up...</>
                    ) : (
                      <>Register Account <ChevronRight className="w-3.5 h-3.5" /></>
                    )}
                  </button>
                </div>
              </form>
            ))}
        </div>
      </div>
    </div>
  );
}
