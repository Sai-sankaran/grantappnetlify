import React, { useState } from 'react';
import { authService, isSupabaseConfigured, hasSupabaseKeys } from '../lib/supabase';
import { Bot, KeyRound, Mail, User, ShieldCheck, ArrowRight, CornerDownLeft, Info, HelpCircle } from 'lucide-react';

interface AuthScreenProps {
  onAuthSuccess: () => void;
  onBackToLanding: () => void;
}

export default function AuthScreen({ onAuthSuccess, onBackToLanding }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'user' | 'admin'>('user'); // Sandbox-friendly role selection
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validate inputs
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }
    if (!isLogin && !fullName) {
      setError('Please fill in your full name.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const { user, error: loginError } = await authService.signIn(email, password);
        if (loginError) {
          setError(loginError.message);
        } else if (user) {
          setSuccess(`Logged in successfully! Welcome, ${user.fullName}.`);
          setTimeout(() => {
            onAuthSuccess();
          }, 800);
        }
      } else {
        const { user, error: signUpError } = await authService.signUp(
          email,
          password,
          fullName,
          role === 'admin'
        );
        if (signUpError) {
          setError(signUpError.message);
        } else if (user) {
          setSuccess(`Account registered successfully as ${role === 'admin' ? 'Admin' : 'User'}! Logging you in...`);
          setTimeout(() => {
            onAuthSuccess();
          }, 1000);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected authentication error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoCredentials = (selectedRole: 'user' | 'admin') => {
    if (selectedRole === 'admin') {
      setEmail('admin@corporate.ai');
      setPassword('password123');
      setIsLogin(true);
    } else {
      setEmail('developer@corporate.ai');
      setPassword('password123');
      setIsLogin(true);
    }
  };

  const handleInstantAutoRegister = async (selectedRole: 'user' | 'admin') => {
    setError(null);
    setSuccess(null);
    setLoading(true);

    const names = selectedRole === 'admin' ? [
      'Director Eleanor Vance', 'Auditor Marcus Miller', 'Controller Frank Castle', 'Supervisor Diana Prince', 'Archivist Bruce Wayne'
    ] : [
      'Jane Foster', 'Liam Cooper', 'Elena Rostova', 'Robert Chen', 'Amara Okafor', 'Sarah Jenkins', 'Devon Brooks', 'Asha Nair'
    ];

    const randomName = names[Math.floor(Math.random() * names.length)];
    const cleanName = randomName.toLowerCase().replace(/[^a-z]/g, '');
    const randomNum = Math.floor(100 + Math.random() * 900);
    const dummyEmail = `${cleanName}.${randomNum}@corporate.ai`;
    const dummyPassword = 'password123';

    setEmail(dummyEmail);
    setPassword(dummyPassword);
    setFullName(randomName);
    setRole(selectedRole);
    setIsLogin(false);

    try {
      const { user, error: signUpError } = await authService.signUp(
        dummyEmail,
        dummyPassword,
        randomName,
        selectedRole === 'admin'
      );
      if (signUpError) {
        setError(signUpError.message);
      } else if (user) {
        setSuccess(`Mock Profile "${randomName}" registered successfully! Syncing credentials with database...`);
        setTimeout(() => {
          onAuthSuccess();
        }, 1200);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to auto-register mock credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-screen-root" className="min-h-screen bg-[#fcfcfc] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      
      {/* Back button */}
      <div className="absolute top-6 left-6">
        <button
          type="button"
          id="btn-back-to-landing"
          onClick={onBackToLanding}
          className="flex items-center gap-2 px-3.5 py-1.5 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-xs font-semibold rounded-full border border-slate-200 transition shadow-2xs cursor-pointer"
        >
          <CornerDownLeft className="w-3.5 h-3.5" />
          Back to Portal Landing
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-12 h-12 bg-slate-900 rounded-sm flex items-center justify-center">
            <span className="text-white font-bold text-base font-mono">AI</span>
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-display font-bold text-slate-900 tracking-tight">
          {isLogin ? 'Sign in to your account' : 'Create Submission Profile'}
        </h2>
        <p className="mt-2 text-center text-xs text-slate-400 font-medium">
          Corporate AI Governance Submission Console
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xs sm:rounded-2xl sm:px-10 border border-slate-200/80">
          
          {/* Active Mode Notice */}
          <div className="mb-6">
            {isSupabaseConfigured ? (
              <div className="p-3 bg-emerald-50/50 border border-emerald-200/50 rounded-xl flex items-center gap-2.5 text-xs text-emerald-800 font-medium">
                <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse shrink-0"></div>
                <span>Secured by Supabase Authentication</span>
              </div>
            ) : hasSupabaseKeys ? (
              <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl flex flex-col gap-1.5 text-xs text-amber-850">
                <div className="flex items-center gap-2 font-medium">
                  <div className="h-2 w-2 bg-amber-500 rounded-full animate-pulse shrink-0"></div>
                  <span className="font-bold">Local Sandbox (Supabase Bypassed)</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem('force_local_sandbox');
                    window.location.reload();
                  }}
                  className="text-[10px] text-amber-900 font-bold hover:underline text-left mt-0.5 cursor-pointer"
                >
                  ⚙️ Re-connect live Supabase database
                </button>
              </div>
            ) : (
              <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center gap-2.5 text-xs text-slate-700 font-medium">
                <div className="h-2 w-2 bg-slate-400 rounded-full animate-pulse shrink-0"></div>
                <span>Offline Demo Active (Automatic Session Persistence)</span>
              </div>
            )}
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && (
              <div className="space-y-2.5">
                <div className="p-3 bg-rose-50/50 border border-rose-200/50 rounded-xl text-rose-700 text-xs font-medium leading-relaxed">
                  {error}
                </div>
                
                {/* Rate Limit Escape Hatch */}
                {isSupabaseConfigured && (
                  <div className="p-3 bg-amber-50/90 border border-amber-300 rounded-xl space-y-2 text-xs text-amber-900">
                    <div className="font-bold flex items-center gap-1.5 text-amber-950">
                      <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Supabase Signup Blocked or Rate-Limited?</span>
                    </div>
                    <p className="text-[11px] leading-normal text-amber-800">
                      Supabase restricts new email registrations per hour per IP. To bypass this restriction instantly, you can run the app in <strong>Local Sandbox Mode</strong>. You will keep all submission and governance features!
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.setItem('force_local_sandbox', 'true');
                        window.location.reload();
                      }}
                      className="w-full py-2 px-3 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-center font-bold text-[11px] transition shadow-2xs cursor-pointer"
                    >
                      ⚡ Bypass Limit: Switch to Local Sandbox Mode
                    </button>
                  </div>
                )}
              </div>
            )}
            
            {success && (
              <div className="p-3 bg-emerald-50/50 border border-emerald-200/50 rounded-xl text-emerald-800 text-xs font-medium leading-relaxed">
                {success}
              </div>
            )}

            {!isLogin && (
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    id="input-fullname"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="E.g., Marcus Miller"
                    className="block w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-lg focus:border-slate-400 focus:outline-none focus:ring-0 text-sm bg-white transition"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Corporate Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="email"
                  required
                  id="input-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. developer@corporate.ai"
                  className="block w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-lg focus:border-slate-400 focus:outline-none focus:ring-0 text-sm bg-white transition"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Security Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <KeyRound className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="password"
                  required
                  id="input-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-lg focus:border-slate-400 focus:outline-none focus:ring-0 text-sm bg-white transition"
                />
              </div>
            </div>

            {/* Role selector for registration to easily test both roles in sandbox */}
            {!isLogin && (
              <div className="space-y-2 pt-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assigned Corporate Role</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    id="role-user-selector"
                    onClick={() => setRole('user')}
                    className={`p-3 border rounded-xl flex flex-col items-center justify-center text-center transition cursor-pointer ${
                      role === 'user'
                        ? 'border-slate-950 bg-slate-50 text-slate-900 font-semibold ring-1 ring-slate-900/10'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-500'
                    }`}
                  >
                    <User className="w-4 h-4 mb-1 text-slate-600" />
                    <span className="text-xs">Employee</span>
                    <span className="text-[10px] text-slate-400 font-normal">AI Submitter</span>
                  </button>

                  <button
                    type="button"
                    id="role-admin-selector"
                    onClick={() => setRole('admin')}
                    className={`p-3 border rounded-xl flex flex-col items-center justify-center text-center transition cursor-pointer ${
                      role === 'admin'
                        ? 'border-slate-950 bg-slate-50 text-slate-900 font-semibold ring-1 ring-slate-900/10'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-500'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 mb-1 text-slate-600" />
                    <span className="text-xs">AI Reviewer</span>
                    <span className="text-[10px] text-slate-400 font-normal">Governance Admin</span>
                  </button>
                </div>
              </div>
            )}

            <div className="pt-3">
              <button
                type="submit"
                id="btn-submit-auth"
                disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-full shadow-sm text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    {isLogin ? 'Sign In' : 'Create Profile'}
                    <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-6 text-center">
            <button
              type="button"
              id="auth-toggle-btn"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
                setSuccess(null);
              }}
              className="text-xs font-semibold text-slate-900 hover:underline transition cursor-pointer"
            >
              {isLogin ? "Need a submission profile? Register here" : "Already have a profile? Sign in"}
            </button>
          </div>
        </div>

        {/* Testing Autopilot & Demo Helper Deck */}
        <div className="mt-4 bg-slate-100/50 p-5 rounded-2xl border border-slate-200/80 text-xs text-slate-600 space-y-4">
          <div className="flex items-center gap-1.5 font-bold text-slate-900">
            <Bot className="w-4.5 h-4.5 text-slate-700 shrink-0" />
            <span>⚡ Automated Testing Autopilot</span>
          </div>
          
          <p className="text-slate-500 leading-normal">
            Generate and register a brand new dummy employee or administrator profile immediately with {isSupabaseConfigured ? 'your live Supabase database' : 'local sandbox'}:
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              id="btn-auto-register-user"
              onClick={() => handleInstantAutoRegister('user')}
              className="py-2 px-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-center font-bold transition shadow-xs cursor-pointer text-[11px]"
              title="Automatically generate an employee name/email and sign them up in Supabase"
            >
              📝 Create & Sign Up Employee
            </button>
            <button
              type="button"
              id="btn-auto-register-admin"
              onClick={() => handleInstantAutoRegister('admin')}
              className="py-2 px-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-center font-bold transition shadow-xs cursor-pointer text-[11px]"
              title="Automatically generate an administrator name/email and sign them up in Supabase"
            >
              ⚖️ Create & Sign Up Admin
            </button>
          </div>

          {!isSupabaseConfigured ? (
            <div className="pt-3 border-t border-slate-200/60 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <Info className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>Sandbox Default Accounts</span>
              </div>
              <p className="text-[11px] text-slate-400">Or log into pre-seeded offline sandbox accounts:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  id="btn-fast-user"
                  onClick={() => handleDemoCredentials('user')}
                  className="py-1.5 px-2 bg-white border border-slate-200 hover:border-slate-300 rounded-lg text-center font-medium text-slate-700 transition shadow-2xs cursor-pointer"
                >
                  📝 Pre-fill Employee
                </button>
                <button
                  type="button"
                  id="btn-fast-admin"
                  onClick={() => handleDemoCredentials('admin')}
                  className="py-1.5 px-2 bg-white border border-slate-200 hover:border-slate-300 rounded-lg text-center font-medium text-slate-700 transition shadow-2xs cursor-pointer"
                >
                  ⚖️ Pre-fill Admin
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-2 text-center text-[10px] text-slate-400">
              Profiles are securely stored in the <code className="bg-slate-200/50 px-1 py-0.2 rounded font-mono text-slate-600">profiles</code> table of your Supabase instance.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
