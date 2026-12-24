import { Resend } from 'resend';

function getResendClient(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured in environment variables.');
  }
  return new Resend(apiKey);
}

export function getFromAddress(displayName?: string): string {
  const base = process.env.RESEND_FROM_EMAIL ?? 'Luvantaz Solutions <onboarding@resend.dev>';
  const match = base.match(/<([^>]+)>/);
  const email = match ? match[1] : base;
  return displayName ? `${displayName} <${email}>` : base;
}

export function textToHtml(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>')
    .replace(/\n/g, '<br>');
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#222">${escaped}</div>`;
}

export async function sendHrApplicationEmail(params: {
  to: string;
  subject: string;
  body: string;
  candidateName: string;
  replyTo?: string;
  cc?: string;
}): Promise<{ id: string }> {
  const resend = getResendClient();
  const { data, error } = await resend.emails.send({
    from: getFromAddress(`${params.candidateName} (via Luvantaz Solutions)`),
    to: [params.to],
    subject: params.subject.slice(0, 250),
    text: params.body,
    html: textToHtml(params.body),
    ...(params.replyTo ? { replyTo: params.replyTo } : {}),
    ...(params.cc ? { cc: [params.cc] } : {}),
  });

  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to send email via Resend');
  }
  return { id: data.id };
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name: string;
  username: string;
  code: string;
  forOther?: boolean;
}): Promise<void> {
  const resend = getResendClient();
  const intro = params.forOther
    ? `<p><b>${params.name} (@${params.username})</b> asked to reset their password. They have no email on file, so the code was sent to you.</p>`
    : `<p>Hi ${params.name},</p>`;

  const { error } = await resend.emails.send({
    from: getFromAddress('Luvantaz Trainee Portal'),
    to: [params.to],
    subject: 'Luvantaz Trainee Portal — password reset code',
    html: `${intro}<p>Your password reset code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${params.code}</p><p>It is valid for 15 minutes. If you did not ask for this, ignore this email.</p>`,
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function sendDigestEmail(params: {
  to: string;
  leadsCount: number;
  followUpsCount: number;
  pendingEmiCount: number;
  html: string;
}): Promise<void> {
  const resend = getResendClient();
  const { error } = await resend.emails.send({
    from: getFromAddress('Luvantaz Trainee Portal'),
    to: [params.to],
    subject: `Luvantaz: ${params.leadsCount} leads to call, ${params.followUpsCount} follow-ups, ${params.pendingEmiCount} pending EMIs`,
    html: params.html,
  });

  if (error) {
    throw new Error(error.message);
  }
}
