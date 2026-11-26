export type ContactType = "interno" | "cliente" | "fornitore";
export type ContactTier = "vip" | "standard";

export interface Contact {
  id: string;
  name: string;
  email: string;
  type: ContactType;
  role?: string;
  company?: string;
  tier?: ContactTier;
}

export interface EmailAttachment {
  name: string;
  type: string;
  sizeKb: number;
}

export interface EmailDeadline {
  date: string;
  description: string;
}

export interface CalendarEventDraft {
  title: string;
  start: string;
  durationMinutes: number;
}

export interface SuggestedContact {
  name: string;
  email: string;
  company: string;
  type: ContactType;
}

export type EmailCategory =
  | "cliente"
  | "fornitore"
  | "interno"
  | "newsletter"
  | "spam"
  | "phishing";

export type EmailPriority = "alta" | "media" | "bassa";

export type EmailStatus =
  | "da_gestire"
  | "gestita"
  | "archiviata"
  | "posticipata";

export interface EmailAI {
  category: EmailCategory;
  folder: string;
  isSpam: boolean;
  isNewsletter: boolean;
  priority: EmailPriority;
  priorityReason: string;
  flagReason: string | null;
  summary: string;
  deadlines: EmailDeadline[];
  taskIds: string[];
  suggestedReply: string | null;
  calendarEvent: CalendarEventDraft | null;
  attachmentSummary: string | null;
  suggestedContact: SuggestedContact | null;
  confidence: number;
}

export interface Email {
  id: string;
  fromId: string | null;
  from: string;
  to: string[];
  date: string;
  subject: string;
  body: string;
  attachments: EmailAttachment[];
  ai: EmailAI;
  status: EmailStatus;
}

export interface Task {
  id: string;
  emailId: string;
  title: string;
  ownerId: string;
  dueDate: string;
  priority: EmailPriority;
  done: boolean;
}

export interface AutonomySettings {
  autoArchiveNewsletter: boolean;
  autoMoveSpam: boolean;
  autoCreateTasks: boolean;
  autoSendReply: boolean;
  autoAddCalendar: boolean;
  autoAddContact: boolean;
  minConfidenceForAutoAction: number;
}

export interface Settings {
  mailboxOwnerId: string;
  demoToday: string;
  folders: string[];
  autonomy: AutonomySettings;
  priority: {
    vipTiers: string[];
    urgentKeywords: string[];
  };
  filters: {
    trustedDomains: string[];
    blockedDomains: string[];
  };
  privacy: {
    maskPersonalData: boolean;
    dataRegion: string;
    retentionDays: number;
    sendAttachmentsToAI: boolean;
  };
}

export interface CalendarEvent {
  id: string;
  emailId?: string;
  title: string;
  start: string;
  durationMinutes: number;
  participants: string[];
  status: "confirmed" | "draft" | "discarded";
  location?: string;
}

export type AuditActionType =
  | "archive_newsletter"
  | "move_spam"
  | "approve_reply"
  | "confirm_calendar"
  | "discard_calendar"
  | "postpone_email"
  | "mark_not_spam"
  | "add_contact"
  | "toggle_task"
  | "autonomy_change"
  | "sollecito";

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actionType: AuditActionType;
  actor: "ai" | "user";
  description: string;
  reason: string;
  emailId?: string;
  taskId?: string;
  eventId?: string;
  undone: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "info" | "warning" | "error";
  auditId?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  citedEmailIds?: string[];
  citedTaskIds?: string[];
}

export type ReplyTone = "formale" | "cordiale";
