export type SubmissionStatus = 
  | 'Draft' 
  | 'Submitted' 
  | 'Under Technical Review' 
  | 'Under Ethical Review' 
  | 'Approved' 
  | 'Rejected';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface AISubmission {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  projectName: string;
  department: string;
  useCase: string;
  modelUsed: string;
  safetyEthical: string;
  estimatedRoi: string;
  contactEmail: string;
  status: SubmissionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewHistoryEntry {
  id: string;
  submissionId: string;
  reviewerName: string;
  reviewerEmail: string;
  statusFrom: SubmissionStatus;
  statusTo: SubmissionStatus;
  comment: string;
  createdAt: string;
}
