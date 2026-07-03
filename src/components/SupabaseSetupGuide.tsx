import { useState } from 'react';
import { SUPABASE_SQL_SETUP, isSupabaseConfigured } from '../lib/supabase';
import { Database, Check, Copy, AlertTriangle, Terminal, Key } from 'lucide-react';

export default function SupabaseSetupGuide() {
  const [copied, setCopied] = useState(false);
  const [showSql, setShowSql] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SETUP);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="supabase-setup-guide-container" className="bg-slate-900 border border-slate-800 text-slate-100 rounded-xl p-6 shadow-2xl overflow-hidden max-w-4xl mx-auto my-8">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <Database className="w-6 h-6" id="db-icon" />
          </div>
          <div>
            <h3 className="text-lg font-semibold font-sans tracking-tight">Supabase Integration Panel</h3>
            <p className="text-xs text-slate-400">Database and authentication infrastructure state</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isSupabaseConfigured ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
            <span className={`relative inline-flex rounded-full h-3 w-3 ${isSupabaseConfigured ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
          </span>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
            {isSupabaseConfigured ? 'Live Supabase Connected' : 'Demo Mode (Local State)'}
          </span>
        </div>
      </div>

      {!isSupabaseConfigured ? (
        <div className="space-y-4">
          <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" id="alert-warning" />
            <div className="text-sm text-amber-200">
              <span className="font-semibold text-amber-300">Local Sandbox Mode Active:</span> All user registrations, form submissions, reviews, and status changes are currently safely persisted in your local browser storage (`localStorage`). To deploy this to your production database, follow the simple steps below.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs mt-4">
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-850 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                <Key className="w-4 h-4" />
                <span>1. Add Environment Variables</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Add the following secrets to your environment configuration (using the Secrets menu in AI Studio or in your local `.env` file):
              </p>
              <div className="bg-slate-900 p-2.5 rounded font-mono text-slate-300 select-all space-y-1 border border-slate-800">
                <div>VITE_SUPABASE_URL="https://your-project.supabase.co"</div>
                <div>VITE_SUPABASE_ANON_KEY="your-anon-key"</div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-lg border border-slate-850 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                <Terminal className="w-4 h-4" />
                <span>2. Provision Database Schema</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Open your Supabase Dashboard, click on <span className="text-slate-200 font-semibold">SQL Editor</span>, create a new query, paste the custom schema definition, and run it.
              </p>
              <button
                type="button"
                id="btn-toggle-sql"
                onClick={() => setShowSql(!showSql)}
                className="w-full text-center py-2 px-3 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-medium rounded transition border border-emerald-500/20 cursor-pointer"
              >
                {showSql ? 'Hide SQL Script' : 'Reveal SQL Script'}
              </button>
            </div>
          </div>

          {showSql && (
            <div className="space-y-2 mt-4">
              <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                <span>Supabase SQL Script</span>
                <button
                  type="button"
                  id="btn-copy-sql"
                  onClick={handleCopy}
                  className="flex items-center gap-1 hover:text-emerald-400 transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4.5 h-4.5 text-emerald-400" />
                      <span className="text-emerald-400 font-medium">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4.5 h-4.5" />
                      <span>Copy SQL</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="text-xs bg-slate-950 p-4 rounded-lg border border-slate-850 overflow-x-auto max-h-60 font-mono text-slate-300 select-all leading-normal">
                {SUPABASE_SQL_SETUP}
              </pre>
            </div>
          )}
        </div>
      ) : (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-start gap-3">
          <Check className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" id="alert-success" />
          <div className="text-sm text-slate-200">
            <span className="font-semibold text-emerald-400">Successfully Connected!</span> The portal is connected to your production Supabase database. Authentication processes, form entries, status workflows, and administrative audits are saving in real-time to your custom Supabase server.
          </div>
        </div>
      )}
    </div>
  );
}
