export const CONFIG = {
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  TELEX_API_KEY: process.env.TELEX_API_KEY || '',
  TELEX_BASE_URL: process.env.TELEX_BASE_URL || 'https://api.telex.im',
  TELEX_CHANNEL_ID: process.env.TELEX_CHANNEL_ID || '',
  EMAIL_CHECK_INTERVAL: 10 * 60 * 60 * 1000,
  PORT: process.env.PORT || 4000,
  BASE_URL: process.env.BASE_URL || 'http://localhost:4000',
  NODE_ENV: process.env.NODE_ENV || 'development',
};

export const AGENT_CARD = {
  name: "Email Digest Agent",
  description: "Summarizes unread emails and posts digests to Telex IM every 10 hours",
  version: "1.0.0",
  provider: {
    organization: "Email Digest Org",
    url: "https://github.com/Chinweike99/email_digest_agent"
  }
} as const;