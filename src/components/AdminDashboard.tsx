import React, { useState, useEffect } from 'react';
import { databaseService } from '../lib/supabase';
import { UserProfile, AISubmission, ReviewHistoryEntry, SubmissionStatus } from '../types';
import { 
  FileCheck, 
  Layers, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter, 
  ShieldCheck, 
  MessageSquare, 
  Send,
  User,
  TrendingUp,
  AlertTriangle,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

interface AdminDashboardProps {
  adminUser: UserProfile;
}

export default function AdminDashboard({ adminUser }: AdminDashboardProps) {
  const [submissions, setSubmissions] = useState<AISubmission[]>([]);
  const [selectedSub, setSelectedSub] = useState<AISubmission | null>(null);
  const [history, setHistory] = useState<ReviewHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Status Change State
  const [newStatus, setNewStatus] = useState<SubmissionStatus>('Under Technical Review');
  const [comment, setComment] = useState('');

  // Filtering State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [deptFilter, setDeptFilter] = useState<string>('All');

  const fetchAllSubmissions = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchErr } = await databaseService.getSubmissions(adminUser);
      if (fetchErr) {
        setError(fetchErr.message);
      } else {
        setSubmissions(data);
        if (data.length > 0 && !selectedSub) {
          setSelectedSub(data[0]);
        } else if (selectedSub) {
          const refreshed = data.find(s => s.id === selectedSub.id);
          if (refreshed) setSelectedSub(refreshed);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch administration data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllSubmissions();

    // Subscribe to DB updates
    const unsubscribe = databaseService.onDatabaseChange(() => {
      fetchAllSubmissions();
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Fetch history for selected submission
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
        console.error('Failed to load review logs', err);
      }
    };

    fetchHistory();
    // Default the next status selector sensibly
    if (selectedSub) {
      if (selectedSub.status === 'Submitted') setNewStatus('Under Technical Review');
      else if (selectedSub.status === 'Under Technical Review') setNewStatus('Under Ethical Review');
      else if (selectedSub.status === 'Under Ethical Review') setNewStatus('Approved');
      else setNewStatus(selectedSub.status);
    }
  }, [selectedSub]);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedSub) return;
    if (!comment.trim()) {
      setError('A brief review explanation comment is required.');
      return;
    }

    setUpdating(true);

    try {
      const { success: updateOk, error: updateErr } = await databaseService.updateSubmissionStatus(
        selectedSub.id,
        selectedSub.status,
        newStatus,
        comment.trim(),
        adminUser
      );

      if (updateErr) {
        setError(updateErr.message);
      } else if (updateOk) {
        setSuccess(`Status successfully changed to ${newStatus}`);
        setComment('');
        await fetchAllSubmissions();
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to post status update.');
    } finally {
      setUpdating(false);
    }
  };

  // Helper Stats calculations
  const totalCount = submissions.length;
  const pendingCount = submissions.filter(s => s.status !== 'Approved' && s.status !== 'Rejected').length;
  const approvedCount = submissions.filter(s => s.status === 'Approved').length;
  const approvalRate = totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0;

  // Search/Filter matching
  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = sub.projectName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          sub.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          sub.userEmail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || sub.status === statusFilter;
    const matchesDept = deptFilter === 'All' || sub.department === deptFilter;
    return matchesSearch && matchesStatus && matchesDept;
  });

  const getStatusBadgeClass = (status: SubmissionStatus) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200/60';
      case 'Rejected':
        return 'bg-rose-50 text-rose-800 border-rose-200/60';
      case 'Submitted':
        return 'bg-slate-100 text-slate-800 border-slate-200/60';
      case 'Under Technical Review':
      case 'Under Ethical Review':
        return 'bg-amber-50 text-amber-800 border-amber-200/60';
      default:
        return 'bg-slate-50 text-slate-800 border-slate-200/60';
    }
  };

  return (
    <div id="admin-dashboard-root" className="space-y-6 font-sans">
      
      {/* STATS OVERVIEW DECK */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Proposed Initiatives</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tracking-tight">{totalCount}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Awaiting Decision</p>
          <p className="text-2xl font-bold text-slate-800 font-mono tracking-tight">{pendingCount}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Deployments Approved</p>
          <p className="text-2xl font-bold text-slate-850 font-mono tracking-tight">{approvedCount}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Initiative Approval Rate</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tracking-tight">{approvalRate}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: COMPACT SUBMISSIONS EXAMINER TABLE */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col max-h-[700px] overflow-hidden">
          
          {/* Header & filters */}
          <div className="p-5 bg-slate-50/40 border-b border-slate-100 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4.5 h-4.5 text-slate-900" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Governance Audit Queues</h3>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by title, owner email..."
                className="w-full pl-9 pr-3.5 py-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400 bg-white transition"
              />
            </div>

            {/* Select Dropdowns */}
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="flex items-center gap-1">
                <span className="text-slate-400 font-medium">Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-transparent font-semibold text-slate-700 focus:outline-none cursor-pointer max-w-[100px] truncate"
                >
                  <option value="All">All</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Under Technical Review">Tech Review</option>
                  <option value="Under Ethical Review">Ethical Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="flex items-center gap-1 justify-end">
                <span className="text-slate-400 font-medium">Dept:</span>
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="bg-transparent font-semibold text-slate-700 focus:outline-none cursor-pointer max-w-[100px] truncate"
                >
                  <option value="All">All</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Operations & Logistics">Operations</option>
                  <option value="Sales & Marketing">Marketing</option>
                  <option value="Customer Experience">CX Support</option>
                  <option value="Legal & Compliance">Legal</option>
                  <option value="Human Resources">HR & Staff</option>
                </select>
              </div>
            </div>
          </div>

          {/* List items */}
          <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading audit records...</div>
            ) : filteredSubmissions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No initiatives found matching filters.
              </div>
            ) : (
              filteredSubmissions.map((sub) => {
                const isSelected = selectedSub?.id === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSelectedSub(sub)}
                    className={`w-full text-left p-4 hover:bg-slate-50 transition border-l-2 cursor-pointer ${
                      isSelected 
                        ? 'bg-slate-50 border-slate-900' 
                        : 'border-transparent'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 font-mono">
                        <span className="truncate">{sub.userName}</span>
                        <span>{new Date(sub.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-950 font-sans tracking-tight truncate">
                        {sub.projectName}
                      </h4>
                      <div className="text-[11px] text-slate-500 font-mono flex items-center justify-between gap-2">
                        <span className="truncate">{sub.department}</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border shrink-0 ${getStatusBadgeClass(sub.status)}`}>
                          {sub.status === 'Under Technical Review' ? 'Tech Review' : sub.status === 'Under Ethical Review' ? 'Ethic Review' : sub.status}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: DETAIL WORKFLOW / AUDIT EXAMINER */}
        <div className="lg:col-span-7">
          {selectedSub ? (
            <div className="space-y-6">
              
              {/* Detailed specs */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
                
                {/* Proposal Title Block */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-5">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-400 font-mono">
                      Submission Owner: <span className="text-slate-700 font-semibold">{selectedSub.userName}</span> ({selectedSub.userEmail})
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 font-display tracking-tight">
                      {selectedSub.projectName}
                    </h2>
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded border self-start ${getStatusBadgeClass(selectedSub.status)}`}>
                    {selectedSub.status === 'Under Technical Review' ? 'Technical Review' : selectedSub.status === 'Under Ethical Review' ? 'Ethical Review' : selectedSub.status}
                  </span>
                </div>

                {/* Technical Use Case details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Technical Use Case Description</h4>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 leading-relaxed font-sans text-slate-700 whitespace-pre-wrap">
                      {selectedSub.useCase}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Safety & Privacy Safeguards</h4>
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 leading-relaxed font-sans text-slate-700 whitespace-pre-wrap">
                        {selectedSub.safetyEthical}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                        <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Target Engine</h5>
                        <span className="font-mono text-slate-800 font-semibold">{selectedSub.modelUsed}</span>
                      </div>
                      <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                        <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Estimated ROI</h5>
                        <span className="text-slate-900 font-semibold">{selectedSub.estimatedRoi}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ACTION CONSOLE / STATE TRANSITIONS */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
                <div className="border-b border-slate-100 pb-4 flex items-center gap-2">
                  <MessageSquare className="w-4.5 h-4.5 text-slate-900" />
                  <h3 className="text-sm font-bold text-slate-900 font-sans tracking-tight">Evaluate Proposal Status</h3>
                </div>

                <form onSubmit={handleUpdateStatus} className="space-y-4">
                  {error && (
                    <div className="p-3 bg-rose-50/50 border border-rose-200/50 rounded-xl text-rose-700 text-xs font-medium">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="p-3 bg-emerald-50/50 border border-emerald-200/50 rounded-xl text-emerald-800 text-xs font-medium">
                      {success}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Select new status */}
                    <div className="space-y-1.5 text-xs">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Escalate / Transition Status</label>
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value as SubmissionStatus)}
                        className="block w-full px-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400 bg-slate-50/50 cursor-pointer"
                      >
                        <option value="Submitted">Reset to Submitted</option>
                        <option value="Under Technical Review">Escalate to Tech Review</option>
                        <option value="Under Ethical Review">Escalate to Ethical Review</option>
                        <option value="Approved">Approve for Sandbox Deployment</option>
                        <option value="Rejected">Reject Initiative</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2.5 px-4 py-3 bg-slate-50 border border-slate-200 text-[11px] text-slate-600 rounded-xl">
                      <AlertTriangle className="w-5 h-5 shrink-0 text-slate-500" />
                      <span>Updates immediately trigger notifications to the initiative owner and write to the audit history log.</span>
                    </div>

                  </div>

                  {/* Comment */}
                  <div className="space-y-1 text-xs">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Reviewer Comment / Compliance Explanations *</label>
                    <textarea
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="e.g. Technical schema looks valid, data is adequately sandboxed. Escalating to Check Legal/IP licensing compliance..."
                      className="block w-full px-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400 bg-slate-50/50 focus:bg-white transition resize-none leading-relaxed"
                    />
                  </div>

                  <div className="flex justify-end pt-3">
                    <button
                      type="submit"
                      id="btn-admin-submit-review"
                      disabled={updating}
                      className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-full shadow-sm transition disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {updating ? 'Recording review...' : 'Submit Evaluation Log'}
                    </button>
                  </div>
                </form>
              </div>

              {/* AUDIT LOG HISTORY FOR SELECTED */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Historical Audit Logs ({history.length})</h3>

                <div className="border-l border-slate-200 pl-4 ml-2 space-y-6">
                  {history.length === 0 ? (
                    <div className="text-xs text-slate-400 py-2 italic">
                      No reviews logged yet. Submit an evaluation to create the initial audit block.
                    </div>
                  ) : (
                    history.map((log) => (
                      <div key={log.id} className="relative space-y-2 text-xs">
                        {/* Node */}
                        <span className="absolute -left-[21.5px] top-1.5 bg-white border-2 border-slate-900 h-3.5 w-3.5 rounded-full" />
                        
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-bold text-slate-900">
                            <span>{log.reviewerName}</span>
                            <span className="text-slate-400 font-mono font-normal">({log.reviewerEmail})</span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>

                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                          <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500 mb-1">
                            <span className="px-1.5 py-0.2 bg-slate-200 rounded text-slate-700">{log.statusFrom}</span>
                            <ChevronRight className="w-3 h-3" />
                            <span className="px-1.5 py-0.2 bg-slate-900 text-white font-bold rounded">{log.statusTo}</span>
                          </div>
                          <p className="text-slate-700 italic leading-relaxed">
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
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-12 text-center text-slate-400">
              Select an initiative on the left to review detailed specs and append audits.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
