export type UserRole = 'admin' | 'user';

export type SheetName =
  | 'Trainees'
  | 'Placements'
  | 'Applications'
  | 'Leads'
  | 'Jobs'
  | 'Outbox'
  | 'Companies'
  | 'FollowUps';

// ===== DOMAIN ENUMS / LITERAL UNIONS =====
export type TraineeStatus =
  | 'In Training'
  | 'Job Searching'
  | 'Placed'
  | 'On Hold'
  | 'Inactive'
  | 'Dropped';

export type CourseDuration = '1 Month' | '2 Month' | '3 Month' | '6 Month' | '1 year';

export type ExperienceRange =
  | 'Fresher'
  | '0-1 year'
  | '1-2 years'
  | '2-3 years'
  | '3-4 years'
  | '4-5 years'
  | '5+ years';

export type LeadCallStatus =
  | 'New'
  | 'No Answer'
  | 'Call Back'
  | 'Interested'
  | 'Not Interested'
  | 'Payment Done'
  | 'Converted';

export type JobStatus = 'Open' | 'Re-check' | 'Closed';

export type OutboxStatus =
  | 'Queued'
  | 'Sent'
  | 'Replied'
  | 'Bounced'
  | 'Failed'
  | 'Cancelled';

export type EmailKind = 'Application' | 'Follow-up' | 'Thank you';

export type CompanyStatus =
  | 'Not Contacted'
  | 'Contacted'
  | 'Interested'
  | 'Meeting Scheduled'
  | 'Collaborated'
  | 'Not Interested';

export type FollowUpStatus = 'Open' | 'Converted' | 'Not Interested' | 'Closed';

// ===== ENTITY RECORD INTERFACES =====
export interface PublicUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  active: boolean;
  email: string;
}

export interface TraineeRecord {
  id: string;
  name: string;
  joiningDate: string | null;
  contactNo: string | null;
  courseDuration: string | null;
  previousCompany: string | null;
  previousDesignation: string | null;
  email: string | null;
  status: string;
  experience: string | null;
  experienceLevel: string | null;
  keySkills: string | null;
  emailSubject: string | null;
  emailTemplate: string | null;
  interviewGuide: string | null;
  cvLink: string | null;
  notes: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

export interface PlacementRecord {
  id: string;
  traineeName: string;
  company: string;
  designation: string | null;
  joiningDate: string | null;
  grossSalary: number | null;
  feeTerms: string | null;
  emi1Amount: number | null;
  emi1DueDate: string | null;
  emi1ReceivedOn: string | null;
  emi2Amount: number | null;
  emi2DueDate: string | null;
  emi2ReceivedOn: string | null;
  badDebt: string | null;
  recoveryAction: string | null;
  remarks: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

export interface ApplicationRecord {
  id: string;
  traineeName: string;
  date: string;
  company: string;
  companyHrEmail: string | null;
  position: string | null;
  feedback: string | null;
  interviewScheduled: string | null;
  outcomeRemarks: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

export interface LeadRecord {
  id: string;
  name: string;
  contactNo: string;
  email: string | null;
  education: string | null;
  source: string | null;
  dateAdded: string | null;
  courseInterested: string | null;
  callStatus: string;
  callDate: string | null;
  callBackAt: string | null;
  nextFollowUp: string | null;
  calledBy: string | null;
  totalFees: number | null;
  amountPaid: number | null;
  paymentMode: string | null;
  paymentDate: string | null;
  receiptNo: string | null;
  remarks: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

export interface JobRecord {
  id: string;
  company: string;
  role: string;
  hrName: string | null;
  hrEmail: string;
  hrPhone: string | null;
  location: string | null;
  workMode: string | null;
  experience: string | null;
  salary: string | null;
  source: string | null;
  postedOn: string | null;
  applyBy: string | null;
  status: string;
  jobLink: string | null;
  jobDescription: string | null;
  notes: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

export interface OutboxRecord {
  id: string;
  sender: string | null;
  traineeId: string | null;
  traineeName: string | null;
  to: string;
  company: string | null;
  position: string | null;
  subject: string;
  body: string;
  ccCandidate: string | null;
  attachCv: string | null;
  kind: string | null;
  campaign: string | null;
  resumeFile: string | null;
  status: string;
  sentAt: string | null;
  resendId: string | null;
  repliedAt: string | null;
  replySnippet: string | null;
  error: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

export interface OutboxSummaryRecord {
  id: string;
  traineeId: string | null;
  to: string;
  kind: string | null;
  status: string;
}

export interface CompanyRecord {
  id: string;
  companyName: string;
  industry: string | null;
  location: string | null;
  website: string | null;
  contactPerson: string | null;
  designation: string | null;
  contactNo: string | null;
  email: string | null;
  status: string;
  lastContacted: string | null;
  nextFollowUp: string | null;
  contactedBy: string | null;
  rolesTheyHire: string | null;
  notes: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

export interface FollowUpRecord {
  id: string;
  name: string;
  contactNo: string | null;
  followUpDate: string | null;
  note: string | null;
  status: string;
  leadId: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

export interface PortalRecords {
  Trainees: TraineeRecord[];
  Placements: PlacementRecord[];
  Applications: ApplicationRecord[];
  Leads: LeadRecord[];
  Jobs: JobRecord[];
  Outbox: OutboxRecord[] | OutboxSummaryRecord[];
  Companies: CompanyRecord[];
  FollowUps: FollowUpRecord[];
}

export interface PortalStats {
  trainees: number;
  placed: number;
  leads: number;
  jobs: number;
  applications: number;
  feesCollected: number;
}

// ===== API RESPONSE & EMAIL TYPES =====
export type ApiSuccess<T> = {
  ok: true;
  data: T;
};

export type ApiError = {
  ok: false;
  error: string;
};

export type ApiResponse<T = null> = ApiSuccess<T> | ApiError;

export interface HrEmailItem {
  traineeId: string;
  hrEmail: string;
  company?: string;
  position?: string;
  subject: string;
  body: string;
}

export interface HrEmailResult {
  traineeId: string;
  trainee: string;
  hrEmail: string;
  status: 'sent' | 'skipped' | 'failed';
  note: string;
  resendId?: string;
}

export interface SendHrOptions {
  cc?: boolean;
  log?: boolean;
  skipDuplicates?: boolean;
  kind?: EmailKind;
  campaign?: string;
}
