import React, { useState, useEffect } from 'react';
import { databaseService } from '../lib/supabase';
import { UserProfile, AISubmission, ReviewHistoryEntry, SubmissionStatus } from '../types';
import { 
  FilePlus, 
  Layers, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter, 
  Mail, 
  Activity, 
  ChevronRight, 
  ExternalLink,
  Plus,
  AlertCircle,
  Bot
} from 'lucide-react';

interface UserDashboardProps {
  user: UserProfile;
}

const MOCK_PROPOSALS = [
  {
    projectName: 'AutoCompliance Auditor',
    department: 'Legal & Compliance',
    modelUsed: 'Gemini 2.5 Pro',
    useCase: 'Automates regulatory audits by parsing multi-state compliance changes against internal wikis and corporate standard operating procedures (SOPs). Employs semantic RAG (Retrieval-Augmented Generation) pipelines to check alignment with new ISO/IEC and financial regulations.',
    safetyEthical: 'All legal data is fully isolated in an encrypted VPC, utilizing enterprise-tier tenant zero-data retention APIs. High-risk policy assessments are flagged for human-in-the-loop review by qualified legal counsel.',
    estimatedRoi: 'Reduces external compliance audit overhead by 40%, preventing up to $150K in potential multi-jurisdictional compliance fines annually.',
  },
  {
    projectName: 'OmniRoute Dispatch Optimizer',
    department: 'Operations & Logistics',
    modelUsed: 'Gemini 2.5 Flash',
    useCase: 'An intelligent logistics routing engine that processes telemetry feeds, traffic alerts, and fuel efficiency metrics in real-time. Predicts and schedules multi-stop regional distribution routes with instant routing updates.',
    safetyEthical: 'Strict driver telemetry privacy masking with anonymized geo-tracking. Integrates local labor laws to enforce safety breaks and prevents optimization of non-viable or unsafe transit routes.',
    estimatedRoi: 'Boosts fuel efficiency by 18% and reduces empty delivery miles, projected to save $220,000 in fleet operational costs per year.',
  },
  {
    projectName: 'Sentiment Pulse Analyzer',
    department: 'Customer Experience',
    modelUsed: 'Gemini 2.5 Flash',
    useCase: 'Monitors incoming multi-channel customer feedback, chat transcripts, and social media tickets to identify urgent service level agreements (SLAs), negative escalation vectors, and customer churn risk indicators.',
    safetyEthical: 'Automated PII masking filter strips credit card numbers, phone numbers, and full names before processing. Models do not train on customer transcripts.',
    estimatedRoi: 'Boosts proactive customer retention by 15% and saves customer experience staff 12 hours of weekly manual reporting.',
  },
  {
    projectName: 'Synthesized Talent Screener',
    department: 'Human Resources',
    modelUsed: 'Custom Fine-Tuned',
    useCase: 'Assists hiring managers by summarizing inbound resumes against technical job descriptions. Highlights key experience metrics, credentials, and open source contributions while normalizing structural inconsistencies.',
    safetyEthical: 'Enforces demographic-blind pre-filtering that strips names, genders, ages, locations, and university names to strictly minimize algorithmic bias and guarantee fair, merit-based screening.',
    estimatedRoi: 'Decreases time-to-hire by 50% and improves the pass-through rate of technical screening stages for underrepresented engineering talent.',
  },
  {
    projectName: 'HyperTarget Copy Generator',
    department: 'Sales & Marketing',
    modelUsed: 'Gemini 2.5 Flash',
    useCase: 'Generates high-converting hyper-localized ad copy variation experiments based on localized market segments, brand voice guidelines, and historic click-through metrics.',
    safetyEthical: 'Utilizes brand-safety keyword scrapers and legal disclaimer injection filters. Prevents generation of misleading pricing claims or prohibited promotional language.',
    estimatedRoi: 'Decreases external agency copy drafting costs by 65% and scales localized campaign throughput by 4x.',
  }
];

export default function UserDashboard({ user }: UserDashboardProps) {
  const [submissions, setSubmissions] = useState<AISubmission[]>([]);
  const [selectedSub, setSelectedSub] = useState<AISubmission | null>(null);
  const [history, setHistory] = useState<ReviewHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Tab states: 'list' | 'new'
  const [activeTab, setActiveTab] = useState<'list' | 'new'>('list');

  // New Form states
  const [projectName, setProjectName] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [modelUsed, setModelUsed] = useState('Gemini 2.5 Flash');
  const [useCase, setUseCase] = useState('');
  const [safetyEthical, setSafetyEthical] = useState('');
  const [estimatedRoi, setEstimatedRoi] = useState('');
  const [contactEmail, setContactEmail] = useState(user.email);

  // Search/Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Mock index
  const [mockIndex, setMockIndex] = useState(0);

  const fetchSubmissions = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchErr } = await databaseService.getSubmissions(user);
      if (fetchErr) {
        setError(fetchErr.message);
      } else {
        setSubmissions(data);
        if (data.length > 0 && !selectedSub) {
          setSelectedSub(data[0]);
        } else if (selectedSub) {
          // Keep current selection refreshed
          const refreshed = data.find(s => s.id === selectedSub.id);
          if (refreshed) setSelectedSub(refreshed);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load submissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();

    // Subscribe to DB updates
    const unsubscribe = databaseService.onDatabaseChange(() => {
      fetchSubmissions();
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Fetch review history for the selected submission
  useEffect(() => {
    const fetchHistory = async () => {
      if (!selectedSub) {
        setHistory([]);
        return;
      }
      try {
        const { data, error: histErr } = await databaseService.getReviewHistory(selectedSub.id);
        if (!histErr) {
          setHistory(data);
        }
      } catch (err) {
        console.error('Failed to fetch review history', err);
      }
    };

    fetchHistory();
  }, [selectedSub]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!projectName || !useCase || !safetyEthical || !estimatedRoi || !contactEmail) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);

    try {
      const { data, error: insertErr } = await databaseService.createSubmission(user, {
        projectName,
        department,
        modelUsed,
        useCase,
        safetyEthical,
        estimatedRoi,
        contactEmail,
      });

      if (insertErr) {
        setError(insertErr.message);
      } else if (data) {
        setSuccess('AI Initiative submitted successfully! Check progress in your dashboard.');
        // Clear form
        setProjectName('');
        setUseCase('');
        setSafetyEthical('');
        setEstimatedRoi('');
        // Refresh list and select the new submission
        await fetchSubmissions();
        setSelectedSub(data);
        // Switch to list tab
        setActiveTab('list');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to submit the proposal.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillMockData = async (autoSubmit = false) => {
    setError(null);
    setSuccess(null);
    
    const mock = MOCK_PROPOSALS[mockIndex];
    setProjectName(mock.projectName);
    setDepartment(mock.department);
    setModelUsed(mock.modelUsed);
    setUseCase(mock.useCase);
    setSafetyEthical(mock.safetyEthical);
    setEstimatedRoi(mock.estimatedRoi);
    setContactEmail(user.email);

    // Rotate to next mock project for consecutive clicks
    setMockIndex((prev) => (prev + 1) % MOCK_PROPOSALS.length);

    if (autoSubmit) {
      setSubmitting(true);
      try {
        const { data, error: insertErr } = await databaseService.createSubmission(user, {
          projectName: mock.projectName,
          department: mock.department,
          modelUsed: mock.modelUsed,
          useCase: mock.useCase,
          safetyEthical: mock.safetyEthical,
          estimatedRoi: mock.estimatedRoi,
          contactEmail: user.email,
        });

        if (insertErr) {
          setError(insertErr.message);
        } else if (data) {
          setSuccess(`AI Initiative "${mock.projectName}" submitted successfully! Check progress in your dashboard.`);
          // Clear form fields
          setProjectName('');
          setUseCase('');
          setSafetyEthical('');
          setEstimatedRoi('');
          // Refresh list and select the new submission
          await fetchSubmissions();
          setSelectedSub(data);
          // Switch to list tab
          setActiveTab('list');
        }
      } catch (err: any) {
        setError(err?.message || 'Failed to submit the proposal.');
      } finally {
        setSubmitting(false);
      }
    } else {
      setSuccess(`Form populated with mock proposal: "${mock.projectName}"! Review or edit before submitting.`);
    }
  };

  // Status helper mapping
  const getStatusStyle = (status: SubmissionStatus) => {
    switch (status) {
      case 'Approved':
        return { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200/60', icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" /> };
      case 'Rejected':
        return { bg: 'bg-rose-50 text-rose-800 border-rose-200/60', icon: <XCircle className="w-4 h-4 text-rose-600" /> };
      case 'Submitted':
        return { bg: 'bg-slate-100 text-slate-800 border-slate-200/60', icon: <Clock className="w-4 h-4 text-slate-600" /> };
      case 'Under Technical Review':
      case 'Under Ethical Review':
        return { bg: 'bg-amber-50 text-amber-800 border-amber-200/60', icon: <Activity className="w-4 h-4 text-amber-600" /> };
      default:
        return { bg: 'bg-slate-50 text-slate-800 border-slate-200/60', icon: <Clock className="w-4 h-4 text-slate-600" /> };
    }
  };

  // Search & filter filtering logic
  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = sub.projectName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          sub.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          sub.modelUsed.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'All' || sub.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  // Calculate timeline progress index (0 to 3)
  const getTimelineStepIndex = (status: SubmissionStatus): number => {
    switch (status) {
      case 'Submitted': return 0;
      case 'Under Technical Review': return 1;
      case 'Under Ethical Review': return 2;
      case 'Approved':
      case 'Rejected': return 3;
      default: return 0;
    }
  };

  const steps = [
    { label: "Submitted", desc: "Initiative registered" },
    { label: "Technical Review", desc: "Architecture & costs" },
    { label: "Ethical Review", desc: "Data isolation & bias" },
    { label: "Final Decision", desc: "Sandbox deployment" }
  ];

  return (
    <div id="user-dashboard-root" className="grid grid-cols-1 lg:grid-cols-12 gap-8 font-sans">
      
      {/* LEFT COLUMN / MENU SELECTION / INITIATIVE CREATION */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* Profile Card & Tab Selectors */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 text-white rounded-sm flex items-center justify-center font-mono font-bold text-xs">
              {user.fullName.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 font-sans tracking-tight">{user.fullName}</h4>
              <p className="text-[10px] text-slate-400 font-mono">{user.email}</p>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-4 flex gap-2">
            <button
              type="button"
              id="tab-my-submissions"
              onClick={() => setActiveTab('list')}
              className={`flex-1 py-2 px-3 rounded-full text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === 'list'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              My Proposals ({submissions.length})
            </button>
            <button
              type="button"
              id="tab-new-submission"
              onClick={() => setActiveTab('new')}
              className={`flex-1 py-2 px-3 rounded-full text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === 'new'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              Propose AI
            </button>
          </div>
        </div>

        {activeTab === 'list' ? (
          /* SUBMISSIONS LISTING & FILTERS */
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col max-h-[600px]">
            <div className="p-4 border-b border-slate-100 space-y-3 bg-slate-50/50">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-slate-500" />
                Submitted Proposals
              </h3>
              
              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search project name..."
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400 bg-white transition"
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5 text-xs">
                <Filter className="w-3 h-3 text-slate-400" />
                <span className="text-slate-500">Filter:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Under Technical Review">Tech Review</option>
                  <option value="Under Ethical Review">Ethical Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            {/* List */}
            <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
              {loading ? (
                <div className="p-8 text-center text-xs text-slate-500">Loading proposals...</div>
              ) : filteredSubmissions.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 space-y-1">
                  <div>No matching proposals found.</div>
                  <button type="button" onClick={() => { setSearchTerm(''); setStatusFilter('All'); }} className="text-indigo-600 hover:underline">Clear filters</button>
                </div>
              ) : (
                filteredSubmissions.map((sub) => {
                  const statusInfo = getStatusStyle(sub.status);
                  const isSelected = selectedSub?.id === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSelectedSub(sub)}
                      className={`w-full text-left p-4 hover:bg-slate-50 transition-all flex items-start justify-between gap-4 border-l-2 cursor-pointer ${
                        isSelected 
                          ? 'bg-slate-50 border-slate-900' 
                          : 'border-transparent'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                          <span>{sub.department}</span>
                          <span>•</span>
                          <span>{sub.modelUsed}</span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-950 font-sans tracking-tight truncate">
                          {sub.projectName}
                        </h4>
                        <div className="text-[11px] text-slate-500 line-clamp-1">
                          {sub.useCase}
                        </div>
                      </div>
                      <div className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border flex items-center gap-1 shrink-0 ${statusInfo.bg}`}>
                        {statusInfo.icon}
                        <span>{sub.status === 'Under Technical Review' ? 'Tech Review' : sub.status === 'Under Ethical Review' ? 'Ethic Review' : sub.status}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          /* CREATE INITIATIVE PROPOSAL FORM */
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 font-sans tracking-tight">
                  <FilePlus className="w-4 h-4 text-slate-900" />
                  Submit New AI Initiative
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-medium">Provide technical and safety details for evaluation.</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  id="btn-fill-mock-data"
                  onClick={() => handleFillMockData(false)}
                  className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                  title="Populate form fields with high-quality mock data to review before manual submission"
                >
                  <Bot className="w-3.5 h-3.5 text-slate-500" />
                  Fill Form
                </button>
                <button
                  type="button"
                  id="btn-fill-and-submit-mock"
                  onClick={() => handleFillMockData(true)}
                  className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                  title="Generate mock data and immediately submit directly to Supabase"
                >
                  ⚡ Instant Submit
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-700 text-xs font-semibold">
                  {error}
                </div>
              )}

              {success && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-800 text-xs font-semibold">
                  {success}
                </div>
              )}

              {/* Project Name */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project Name *</label>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Smart Customer Classifier"
                  className="block w-full px-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400 bg-slate-50/50 focus:bg-white transition"
                />
              </div>

              {/* Department & Model */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="block w-full px-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400 bg-slate-50/50 cursor-pointer"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Operations & Logistics">Operations</option>
                    <option value="Sales & Marketing">Marketing</option>
                    <option value="Customer Experience">CX Support</option>
                    <option value="Legal & Compliance">Legal</option>
                    <option value="Human Resources">HR & Staff</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Model</label>
                  <select
                    value={modelUsed}
                    onChange={(e) => setModelUsed(e.target.value)}
                    className="block w-full px-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400 bg-slate-50/50 cursor-pointer"
                  >
                    <option value="Gemini 2.5 Flash">Gemini 2.5 Flash</option>
                    <option value="Gemini 2.5 Pro">Gemini 2.5 Pro</option>
                    <option value="Custom Fine-Tuned">Custom Fine-Tuned</option>
                    <option value="Open Source (Llama/Mistral)">Open Source LLM</option>
                  </select>
                </div>
              </div>

              {/* Use Case */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Technical Use Case Description *</label>
                <textarea
                  required
                  rows={3}
                  value={useCase}
                  onChange={(e) => setUseCase(e.target.value)}
                  placeholder="Explain the AI application, logic, and operational context in detail..."
                  className="block w-full px-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400 bg-slate-50/50 focus:bg-white transition resize-none leading-relaxed"
                />
              </div>

              {/* Safety & Ethical Safeguards */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Safety & Privacy Measures *</label>
                <textarea
                  required
                  rows={2}
                  value={safetyEthical}
                  onChange={(e) => setSafetyEthical(e.target.value)}
                  placeholder="e.g. Data isolation, compliance, bias mitigation protocols..."
                  className="block w-full px-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400 bg-slate-50/50 focus:bg-white transition resize-none leading-relaxed"
                />
              </div>

              {/* Estimated ROI */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Estimated ROI & Efficiency Gains *</label>
                <input
                  type="text"
                  required
                  value={estimatedRoi}
                  onChange={(e) => setEstimatedRoi(e.target.value)}
                  placeholder="e.g. Slashes review time by 30%, saving ~$80K annually"
                  className="block w-full px-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400 bg-slate-50/50 focus:bg-white transition"
                />
              </div>

              {/* Contact Email */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Primary Contact Email *</label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="e.g. your-email@corporate.ai"
                  className="block w-full px-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400 bg-slate-50/50 focus:bg-white transition"
                />
              </div>

              <button
                type="submit"
                id="btn-submit-proposal"
                disabled={submitting}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-full shadow-sm transition disabled:opacity-50 cursor-pointer mt-2"
              >
                {submitting ? 'Submitting AI Proposal...' : 'Submit AI Initiative'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* RIGHT COLUMN / DETAILED PORTAL WORKFLOW / REVIEW TIMELINE */}
      <div className="lg:col-span-8">
        {selectedSub ? (
          <div className="space-y-6">
            
            {/* Main Details Panel */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
              
              {/* Top Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div className="space-y-1">
                  <div className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                    <span>ID: {selectedSub.id}</span>
                    <span>•</span>
                    <span>Created {new Date(selectedSub.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 font-display tracking-tight">
                    {selectedSub.projectName}
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="text-[10px] font-mono px-2.5 py-1 bg-slate-50 border border-slate-200 text-slate-600 rounded">
                    {selectedSub.department}
                  </span>
                  <span className="text-[10px] font-mono px-2.5 py-1 bg-slate-50 border border-slate-200 text-slate-600 rounded">
                    {selectedSub.modelUsed}
                  </span>
                  <div className={`text-[10px] font-bold px-2.5 py-1 rounded border flex items-center gap-1.5 ${getStatusStyle(selectedSub.status).bg}`}>
                    {getStatusStyle(selectedSub.status).icon}
                    <span>{selectedSub.status === 'Under Technical Review' ? 'Technical Review' : selectedSub.status === 'Under Ethical Review' ? 'Ethical Review' : selectedSub.status}</span>
                  </div>
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Technical Use Case</h4>
                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 font-sans whitespace-pre-wrap">
                    {selectedSub.useCase}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Safety & Algorithmic Guardrails</h4>
                    <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 font-sans whitespace-pre-wrap">
                      {selectedSub.safetyEthical}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                      <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Estimated ROI</h5>
                      <p className="text-xs text-slate-900 font-semibold">{selectedSub.estimatedRoi}</p>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                      <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contact Email</h5>
                      <a href={`mailto:${selectedSub.contactEmail}`} className="text-xs text-slate-900 hover:underline flex items-center gap-1 truncate font-mono">
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        {selectedSub.contactEmail}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Timeline Tracker */}
              <div className="border-t border-slate-100 pt-6 space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-slate-400" />
                  Real-Time Governance Status Timeline
                </h4>

                <div className="relative pt-3 pb-2">
                  {/* Progress Line */}
                  <div className="absolute top-7 left-4 right-4 h-0.5 bg-slate-100 -z-0" />
                  
                  {/* Interactive timeline checkpoints */}
                  <div className="relative z-10 grid grid-cols-4 gap-2">
                    {steps.map((step, idx) => {
                      const currentStepIdx = getTimelineStepIndex(selectedSub.status);
                      const isCompleted = idx < currentStepIdx || (idx === 3 && selectedSub.status === 'Approved');
                      const isActive = idx === currentStepIdx;
                      const isRejectedState = idx === 3 && selectedSub.status === 'Rejected';

                      return (
                        <div key={idx} className="flex flex-col items-center text-center space-y-2">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                            isRejectedState
                              ? 'bg-rose-500 border-rose-600 text-white shadow-sm'
                              : isCompleted 
                              ? 'bg-emerald-500 border-emerald-600 text-white' 
                              : isActive 
                              ? 'bg-slate-900 border-slate-950 text-white shadow-sm ring-4 ring-slate-100' 
                              : 'bg-white border-slate-200 text-slate-400'
                          }`}>
                            {isRejectedState ? (
                              <XCircle className="w-4 h-4" />
                            ) : isCompleted ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <span className="text-xs font-bold font-mono">{idx + 1}</span>
                            )}
                          </div>
                          <div className="space-y-0.5">
                            <p className={`text-[11px] font-bold ${
                              isRejectedState 
                                ? 'text-rose-600'
                                : isActive 
                                ? 'text-slate-900 font-bold' 
                                : isCompleted 
                                ? 'text-slate-800' 
                                : 'text-slate-400'
                            }`}>
                              {idx === 3 && selectedSub.status === 'Rejected' ? 'Initiative Rejected' : step.label}
                            </p>
                            <p className="text-[9px] text-slate-400 leading-normal hidden sm:block max-w-[120px] mx-auto">{step.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Administrative Review Comments Logs */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-slate-400" />
                Administrative Review History
              </h3>

              <div className="relative border-l border-slate-200 pl-4 ml-2 space-y-6">
                {history.length === 0 ? (
                  <div className="text-xs text-slate-400 py-2 italic">
                    No administrative audit notes registered for this submission yet.
                  </div>
                ) : (
                  history.map((log) => (
                    <div key={log.id} className="relative space-y-2">
                      {/* Chronological Indicator node */}
                      <span className="absolute -left-[21.5px] top-1.5 bg-white border-2 border-slate-900 h-3.5 w-3.5 rounded-full" />
                      
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900">{log.reviewerName}</span>
                          <span className="text-slate-400 font-mono">({log.reviewerEmail})</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
                        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500 mb-1">
                          <span className="px-1.5 py-0.2 bg-slate-200 rounded text-slate-700">{log.statusFrom}</span>
                          <ChevronRight className="w-3 h-3" />
                          <span className="px-1.5 py-0.2 bg-slate-900 text-white font-bold rounded">{log.statusTo}</span>
                        </div>
                        <p className="text-slate-700 leading-relaxed italic">
                          "{log.comment}"
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-12 text-center text-slate-400 space-y-3">
            <Bot className="w-12 h-12 text-slate-300 mx-auto animate-pulse" />
            <h3 className="font-bold font-sans tracking-tight text-slate-900 text-sm">No Initiative Selected</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto font-medium">
              Please submit a new corporate AI proposal using the button on the left or select an existing submission to view live reviews.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
