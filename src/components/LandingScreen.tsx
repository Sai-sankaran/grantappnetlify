import { ArrowRight, Bot, ShieldAlert, Cpu, TrendingUp, HelpCircle, FileText, CheckCircle2 } from 'lucide-react';

interface LandingScreenProps {
  onGetStarted: () => void;
}

export default function LandingScreen({ onGetStarted }: LandingScreenProps) {
  const policies = [
    {
      icon: <ShieldAlert className="w-5 h-5 text-slate-900" />,
      title: "Data Isolation & Privacy",
      desc: "All corporate datasets must remain strictly siloed. Storing proprietary code or client secrets in external public large language model weights is strictly forbidden."
    },
    {
      icon: <Cpu className="w-5 h-5 text-slate-900" />,
      title: "Bias & Algorithmic Integrity",
      desc: "Proposals must supply mitigation plans for potential algorithmic bias, outlining representative training data splits or robust fine-tuning guardrails."
    },
    {
      icon: <TrendingUp className="w-5 h-5 text-slate-900" />,
      title: "Quantifiable ROI Alignment",
      desc: "Every initiative must outline tangible efficiency metrics, projected hour reductions, or structural workflow improvements with clear measurement methods."
    }
  ];

  const steps = [
    { number: "01", name: "Register Profile", desc: "Create your corporate associate profile with departmental authorization credentials." },
    { number: "02", name: "Submit Initiative", desc: "Fill in technical details, preferred AI frameworks, safety measures, and ROI expectations." },
    { number: "03", name: "Technical Review", desc: "AI governance directors evaluate structural feasibility, system load, and API costs." },
    { number: "04", name: "Ethical & Legal Audit", desc: "Legal teams inspect proprietary data handling pipelines and licensing compliance." },
    { number: "05", name: "Approved Staging", desc: "Gain access to the secure sandbox cluster to build out, fine-tune, and deploy your model." }
  ];

  return (
    <div id="landing-page-root" className="bg-[#fcfcfc] min-h-screen text-slate-900 font-sans selection:bg-slate-100 selection:text-slate-900">
      
      {/* Premium Corporate Navbar */}
      <header id="landing-header" className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-slate-900 rounded-sm flex items-center justify-center">
              <span className="text-white font-bold text-xs font-mono">AI</span>
            </div>
            <span className="font-display font-bold tracking-tight text-slate-900 text-lg">
              CorpPortal
            </span>
          </div>
          <button
            type="button"
            id="nav-get-started"
            onClick={onGetStarted}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-full transition-all duration-200 shadow-sm hover:shadow-slate-900/15 cursor-pointer"
          >
            Launch Submission Console
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section id="hero-section" className="relative py-24 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient from-slate-100/40 to-transparent pointer-events-none" />
        
        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white border border-slate-200 rounded-full text-slate-800 text-xs font-semibold uppercase tracking-wider shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-slate-900" />
            Empowering Secure Corporate Intelligence
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold tracking-tight text-slate-900 max-w-4xl mx-auto leading-none">
            Scale enterprise AI workflows with <span className="underline decoration-slate-300 decoration-4 underline-offset-8">complete governance</span>
          </h1>
          
          <p className="text-base sm:text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed pt-2">
            Welcome to the AI Submission and Review Portal. Before custom weights, agent tools, or automated pipeline integrations are stage-tested, they must undergo structured corporate validation.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
            <button
              type="button"
              id="hero-btn-start"
              onClick={onGetStarted}
              className="w-full sm:w-auto px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-full transition-all shadow-lg shadow-slate-900/10 flex items-center justify-center gap-2 group cursor-pointer"
            >
              Get Started
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <a
              href="#policy-section"
              className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-semibold rounded-full transition-all border border-slate-200 flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              Review Governance Policies
            </a>
          </div>
        </div>
      </section>

      {/* Summary Metrics */}
      <section id="metrics-section" className="max-w-5xl mx-auto px-6 pb-20 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-slate-50 text-slate-900 rounded-xl shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="text-3xl font-bold text-slate-950 font-mono tracking-tight">140+</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Submissions Evaluated</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-slate-50 text-slate-900 rounded-xl shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="text-3xl font-bold text-slate-950 font-mono tracking-tight">48</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active AI Implementations</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-slate-50 text-slate-900 rounded-xl shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="text-3xl font-bold text-slate-950 font-mono tracking-tight">100%</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Privacy Compliance Rate</div>
          </div>
        </div>
      </section>

      {/* Governance Standards */}
      <section id="policy-section" className="py-24 bg-white border-y border-slate-200 px-6">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-display font-bold tracking-tight text-slate-900">Enterprise AI Governance Policies</h2>
            <p className="text-slate-500 max-w-xl mx-auto text-sm leading-relaxed">
              All submissions are audited against three primary core tenets to enforce privacy, accountability, and maximum return.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {policies.map((p, idx) => (
              <div key={idx} className="space-y-4 p-6 rounded-2xl hover:bg-slate-50/50 transition border border-transparent hover:border-slate-200/60">
                <div className="p-3 bg-slate-100 rounded-xl w-max">
                  {p.icon}
                </div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">{p.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Review Process Pipeline */}
      <section id="pipeline-section" className="py-24 px-6 bg-slate-50/50">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-display font-bold tracking-tight text-slate-900">Submission & Governance Lifecycle</h2>
            <p className="text-slate-500 max-w-xl mx-auto text-sm leading-relaxed">
              Your proposal travels through a rigorous vetting process designed to isolate risks before production launch.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 pt-6">
            {steps.map((s, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-2xs relative flex flex-col justify-between h-full hover:shadow-xs hover:border-slate-300 transition duration-200">
                <div className="space-y-4">
                  <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded">
                    {s.number}
                  </span>
                  <h4 className="font-bold text-sm text-slate-900 tracking-tight pt-1">{s.name}</h4>
                  <p className="text-slate-500 text-xs leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer Callout */}
      <footer id="landing-footer" className="bg-white border-t border-slate-200 text-slate-500 py-16 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 border-b border-slate-100 pb-10">
          <div className="space-y-2 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3 text-slate-900">
              <div className="w-8 h-8 bg-slate-900 rounded-sm flex items-center justify-center">
                <span className="text-white font-bold text-xs font-mono">AI</span>
              </div>
              <span className="font-bold font-display tracking-tight text-lg">CorpPortal</span>
            </div>
            <p className="text-xs text-slate-400">Securing the future of enterprise automation, today.</p>
          </div>
          <button
            type="button"
            id="footer-btn-start"
            onClick={onGetStarted}
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-full shadow-sm transition-all cursor-pointer"
          >
            Launch Core Portal
          </button>
        </div>
        <div className="max-w-5xl mx-auto pt-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400 font-mono">
          <div>© {new Date().getFullYear()} CorpPortal. All rights reserved.</div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-900 transition">Security Audit Logs</a>
            <a href="#" className="hover:text-slate-900 transition">Ethical AI Charter</a>
            <a href="#" className="hover:text-slate-900 transition">Developer API Rules</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
