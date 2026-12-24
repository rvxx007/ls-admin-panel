import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required').max(30),
  password: z.string().min(1, 'Password is required'),
});

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
});

export const requestResetSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username'),
});

export const confirmResetSchema = z.object({
  username: z.string().trim().min(1),
  code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
});

export const saveUserSchema = z.object({
  id: z.string().optional(),
  username: z.string().trim().regex(/^[a-z0-9._-]{3,30}$/, 'Username must be 3–30 chars (lowercase letters, numbers, . _ -)'),
  name: z.string().trim().min(1, 'Name is required'),
  role: z.enum(['admin', 'user']),
  active: z.boolean(),
  email: z.string().trim().email().or(z.literal('')).optional(),
  password: z.string().min(6).or(z.literal('')).optional(),
});

export const sendHrSchema = z.object({
  items: z.array(
    z.object({
      traineeId: z.string().min(1),
      hrEmail: z.string().email('Invalid HR email'),
      company: z.string().optional(),
      position: z.string().optional(),
      subject: z.string().trim().min(1, 'Subject is required').max(250),
      body: z.string().trim().min(1, 'Body is required'),
    })
  ).min(1).max(100),
  opts: z.object({
    cc: z.boolean().optional(),
    log: z.boolean().optional(),
    skipDuplicates: z.boolean().optional(),
    kind: z.enum(['Application', 'Follow-up', 'Thank you']).optional(),
    campaign: z.string().max(120).optional(),
  }).optional(),
});

export const traineeSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, 'Name is required'),
  joiningDate: z.string().optional().nullable(),
  contactNo: z.string().optional().nullable(),
  courseDuration: z.string().optional().nullable(),
  previousCompany: z.string().optional().nullable(),
  previousDesignation: z.string().optional().nullable(),
  email: z.string().email().or(z.literal('')).optional().nullable(),
  status: z.string().default('In Training'),
  experience: z.string().optional().nullable(),
  experienceLevel: z.string().optional().nullable(),
  keySkills: z.string().optional().nullable(),
  emailSubject: z.string().optional().nullable(),
  emailTemplate: z.string().optional().nullable(),
  interviewGuide: z.string().optional().nullable(),
  cvLink: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const leadSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, 'Name is required'),
  contactNo: z.string().trim().min(10, 'Contact number looks too short'),
  email: z.string().email().or(z.literal('')).optional().nullable(),
  education: z.string().optional().nullable(),
  source: z.string().optional().nullable(),
  dateAdded: z.string().optional().nullable(),
  courseInterested: z.string().optional().nullable(),
  callStatus: z.string().default('New'),
  callDate: z.string().optional().nullable(),
  callBackAt: z.string().optional().nullable(),
  nextFollowUp: z.string().optional().nullable(),
  calledBy: z.string().optional().nullable(),
  totalFees: z.number().nonnegative().optional().nullable(),
  amountPaid: z.number().nonnegative().optional().nullable(),
  paymentMode: z.string().optional().nullable(),
  paymentDate: z.string().optional().nullable(),
  receiptNo: z.string().optional().nullable(),
  remarks: z.string().optional().nullable(),
});
