export interface GmailMessage {
  id: string;
  threadId: string;
  snippet: string;
  internalDate: string;
  payload: {
    headers: Array<{
      name: string;
      value: string;
    }>;
    body?: {
      data?: string;
    };
    parts?: Array<{
      mimeType: string;
      body?: {
        data?: string;
      };
    }>;
  };
}

export interface EmailData {
  id: string;
  from: string;
  subject: string;
  snippet: string;
  body: string;
  date: Date;
  unread: boolean;
}

export interface EmailDigest {
  totalUnread: number;
  emails: EmailData[];
  summary: string;
  categories: {
    urgent: EmailData[];
    important: EmailData[];
    newsletters: EmailData[];
    other: EmailData[];
  };
  generatedAt: Date;
}