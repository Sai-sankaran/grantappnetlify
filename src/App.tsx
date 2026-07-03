import { useState, useEffect } from 'react';
import { authService, isSupabaseConfigured, hasSupabaseKeys } from './lib/supabase';
import { UserProfile } from './types';
import LandingScreen from './components/LandingScreen';
import AuthScreen from './components/AuthScreen';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import SupabaseSetupGuide from './components/SupabaseSetupGuide';
import { Bot, LogOut, ShieldCheck, User, Database, ArrowRight, CornerDownLeft, HelpCircle, Layers } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [view, setView] = useState<'landing' | 'auth' | 'portal'>('landing');
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    // Synchronize authentication state
    const unsubscribe = authService.onAuthStateChange((user) => {
      setCurrentUser(user);
      if (user) {
        setView('portal');
      } else if (view === 'portal') {
        setView('landing');
      }
      setAuthChecking(false);
    });

    return () => {
      unsubscribe();
    };
  }, [view]);

  const handleSignOut = async () => {
    await authService.signOut();
    setView('landing');
  };

  // Switch demo roles instantly for testing in sandbox (no-auth mode only)
  const handleSwapDemoRole = () => {
    if (isSupabaseConfigured || !currentUser) return;

    const nextRole = currentUser.role === 'admin' ? 'user' : 'admin';
    const nextUser: UserProfile = nextRole === 'admin'
      ? {
          id: 'admin-id-123',
          email: 'admin@corporate.ai',
          fullName: 'Eleanor Vance (AI Director)',
          role: 'admin',
          createdAt: new Date().toISOString(),
        }
      : {
          id: 'user-id-abc',
          email: 'developer@corporate.ai',
          fullName: 'Marcus Miller (Senior Architect)',
          role: 'user',
          createdAt: new Date().toISOString(),
        };

    localStorage.setItem('corp_ai_session', JSON.stringify(nextUser));
    setCurrentUser(nextUser);
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#fcfcfc] flex flex-col justify-center items-center font-sans">
        <div className="p-6 bg-white border border-slate-200 text-slate-900 rounded-2xl shadow-xs flex items-center gap-3 animate-pulse">
          <Bot className="w-5 h-5 text-slate-900" />
          <span className="text-xs font-semibold uppercase tracking-wider">Verifying Session...</span>
        </div>
      </div>
    );
  }

  // View routing
  if (view === 'landing') {
    return (
      <>
        <LandingScreen onGetStarted={() => setView('auth')} />
        <GlobalDbStatus />
      </>
    );
  }

  if (view === 'auth') {
    return (
      <>
        <AuthScreen 
          onAuthSuccess={() => setView('portal')} 
          onBackToLanding={() => setView('landing')} 
        />
        <GlobalDbStatus />
      </>
    );
  }

  return (
    <div id="app-portal-layout" className="min-h-screen bg-[#fcfcfc] text-slate-900 font-sans selection:bg-slate-100 selection:text-slate-900 pb-16">
      
      {/* PORTAL NAV HEADER */}
      <nav id="portal-navbar" className="bg-white text-slate-900 border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <button 
              type="button"
              onClick={() => setView('landing')}
              className="w-10 h-10 bg-slate-900 hover:bg-slate-800 text-white rounded-lg flex items-center justify-center transition shrink-0 cursor-pointer"
              title="Return to Landing Page"
            >
              <Bot className="w-5 h-5" id="nav-logo-icon" />
            </button>
            <div className="hidden sm:block">
              <h1 className="text-base font-bold font-display tracking-tight text-slate-900 leading-none">
                Corporate AI Governance
              </h1>
              <span className="text-[11px] text-slate-400 font-medium">Submission and Review Console</span>
            </div>
          </div>

          {/* Actions & Session indicators */}
          <div className="flex items-center gap-4">
            
            {/* Supabase Status Button */}
            <button
              type="button"
              id="btn-nav-supabase-toggle"
              onClick={() => setShowSetupGuide(!showSetupGuide)}
              className={`text-xs px-3.5 py-2 rounded-full font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                showSetupGuide
                  ? 'bg-slate-100 border-slate-300 text-slate-900'
                  : 'bg-white border-slate-250 hover:bg-slate-50 text-slate-600'
              }`}
            >
              <Database className="w-3.5 h-3.5 shrink-0 text-slate-500" />
              <span className="hidden md:inline">Supabase Connection</span>
              <span className={`h-1.5 w-1.5 rounded-full ${isSupabaseConfigured ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></span>
            </button>

            {/* Sandbox Quick Role Swapper */}
            {!isSupabaseConfigured && currentUser && (
              <button
                type="button"
                id="btn-role-swap"
                onClick={handleSwapDemoRole}
                className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs px-3.5 py-2 rounded-full font-semibold flex items-center gap-1.5 transition cursor-pointer"
                title="Toggle between Employee and Admin reviews immediately"
              >
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden lg:inline">Swap Testing Role</span>
                <span className="bg-slate-900 text-[9px] text-white px-1.5 py-0.5 rounded-full uppercase font-mono">
                  {currentUser.role === 'admin' ? 'Reviewer' : 'Employee'}
                </span>
              </button>
            )}

            {/* User credentials */}
            {currentUser && (
              <div className="flex items-center gap-3 border-l border-slate-200 pl-4 h-10 shrink-0">
                <div className="text-right hidden md:block">
                  <div className="text-xs font-bold text-slate-900 truncate max-w-[140px]">
                    {currentUser.fullName}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 flex items-center gap-1 justify-end">
                    {currentUser.role === 'admin' ? (
                      <span className="text-slate-900 font-semibold flex items-center gap-0.5">
                        <ShieldCheck className="w-3 h-3 shrink-0" /> Admin Reviewer
                      </span>
                    ) : (
                      <span className="text-slate-600 font-medium flex items-center gap-0.5">
                        <User className="w-3 h-3 shrink-0" /> Employee
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  id="btn-logout"
                  onClick={handleSignOut}
                  className="p-2 bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-500 hover:text-rose-600 rounded-full transition cursor-pointer"
                  title="Sign Out Session"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* CORE WORKSPACE */}
      <main id="portal-main-container" className="max-w-7xl mx-auto px-6 pt-6">
        
        {/* Toggleable Supabase Integration Console */}
        {showSetupGuide && (
          <div className="mb-6">
            <SupabaseSetupGuide />
          </div>
        )}

        {/* Dashboard Panels */}
        {currentUser && (
          currentUser.role === 'admin' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black tracking-tight text-slate-900 font-sans">AI Governance Control Panel</h2>
                  <p className="text-xs text-slate-500">Corporate-wide AI initiative review and system audit operations.</p>
                </div>
                {!isSupabaseConfigured && (
                  <span className="bg-amber-100 text-amber-900 text-[10px] font-bold font-mono px-2 py-0.5 rounded border border-amber-200">
                    Interactive Admin Sandbox View
                  </span>
                )}
              </div>
              <AdminDashboard adminUser={currentUser} />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black tracking-tight text-slate-900 font-sans">AI Initiative Proposals</h2>
                  <p className="text-xs text-slate-500">Draft, submit, and view review feedback logs for your AI initiatives.</p>
                </div>
                {!isSupabaseConfigured && (
                  <span className="bg-amber-100 text-amber-900 text-[10px] font-bold font-mono px-2 py-0.5 rounded border border-amber-200">
                    Interactive Employee Sandbox View
                  </span>
                )}
              </div>
              <UserDashboard user={currentUser} />
            </div>
          )
        )}
      </main>
      <GlobalDbStatus />
    </div>
  );
}

// Global Database Connection Status Floating Badge & Setup Modal Component
function GlobalDbStatus() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      {/* GLOBAL DATABASE STATUS BADGE */}
      <div className="fixed bottom-6 right-6 z-[9999]">
        <button
          type="button"
          id="btn-global-db-indicator"
          onClick={() => setShowModal(true)}
          className={`flex items-center gap-2.5 px-4 py-3 rounded-full border shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer text-xs font-semibold ${
            isSupabaseConfigured
              ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-100 backdrop-blur-xs'
              : 'bg-amber-950/95 border-amber-500/30 text-amber-100 backdrop-blur-xs animate-pulse'
          }`}
          title={isSupabaseConfigured ? "Database is online and connected" : "App is in Local Sandbox mode. Click to connect database."}
        >
          <Database className={`w-4 h-4 ${isSupabaseConfigured ? 'text-emerald-400' : 'text-amber-400'}`} />
          <span className="font-sans tracking-wide">
            Database: {isSupabaseConfigured ? 'Connected' : hasSupabaseKeys ? 'Sandbox (Bypassed)' : 'Local Sandbox'}
          </span>
          <span className="relative flex h-2 w-2">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isSupabaseConfigured ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isSupabaseConfigured ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
          </span>
        </button>
      </div>

      {/* Connection Guide Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div 
            className="absolute inset-0 cursor-default" 
            onClick={() => setShowModal(false)}
          />
          <div className="relative w-full max-w-4xl max-h-[85vh] overflow-y-auto bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl p-2 z-10">
            {/* Absolute close button */}
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white p-2 hover:bg-slate-800/80 rounded-full transition z-20 cursor-pointer"
              title="Close Panel"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="p-4 space-y-4">
              {!isSupabaseConfigured && hasSupabaseKeys && (
                <div className="p-4 bg-amber-950/60 border border-amber-500/30 rounded-xl space-y-2 text-xs text-amber-250">
                  <div className="font-bold flex items-center gap-1.5 text-amber-200 text-sm">
                    <Database className="w-4 h-4 text-amber-400" />
                    <span>Supabase Bypassed (Currently in Local Sandbox Mode)</span>
                  </div>
                  <p className="leading-relaxed text-amber-350">
                    You chose to run the application in Local Sandbox Mode to bypass registration limits or test offline. Since your environment has live Supabase credentials configured, you can re-enable the database at any time.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('force_local_sandbox');
                      window.location.reload();
                    }}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition cursor-pointer"
                  >
                    🔌 Re-connect live Supabase database
                  </button>
                </div>
              )}
              <SupabaseSetupGuide />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
