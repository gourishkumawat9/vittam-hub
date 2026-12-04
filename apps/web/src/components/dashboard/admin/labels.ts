/** Plain-English names for what the admin pages show. Plain strings, so they read the same everywhere. */

export const ROLE_LABEL: Record<string, string> = {
  FOUNDER: "Founder",
  INVESTOR: "Investor",
  MENTOR: "Mentor",
  INCUBATOR: "Incubator",
  UNIVERSITY: "University",
  SERVICE_PROVIDER: "Service provider",
  JOB_SEEKER: "Job seeker",
  ADMIN: "Admin",
};

export const ROLE_LABEL_PLURAL: Record<string, string> = {
  FOUNDER: "Founders",
  INVESTOR: "Investors",
  MENTOR: "Mentors",
  INCUBATOR: "Incubators",
  UNIVERSITY: "Universities",
  SERVICE_PROVIDER: "Service providers",
  JOB_SEEKER: "Job seekers",
  ADMIN: "Admins",
};

export const CONNECTION_STATUS_LABEL: Record<string, string> = {
  PENDING: "Waiting for an answer",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  IGNORED: "Ignored",
  WITHDRAWN: "Withdrawn",
};

export const BOOKING_STATUS_LABEL: Record<string, string> = {
  PENDING: "Waiting for the mentor",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
};

export const POST_TYPE_LABEL: Record<string, string> = {
  FOUNDER_POST: "Post",
  STARTUP_UPDATE: "Startup update",
  ANNOUNCEMENT: "Announcement",
  POLL: "Poll",
  EVENT: "Event",
};

/** The audit log's action codes, said the way a person would. */
export const AUDIT_ACTION_LABEL: Record<string, string> = {
  "auth.login": "Signed in",
  "admin.user_suspended": "Suspended a member",
  "admin.user_restored": "Restored a member",
  "admin.post_removed": "Removed a community post",
  "plan_limit.updated": "Changed a plan's connect-request limit",
};

export function auditActionLabel(action: string): string {
  return AUDIT_ACTION_LABEL[action] ?? action;
}
