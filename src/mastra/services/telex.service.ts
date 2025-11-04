import type { EmailDigest } from '../types/gmail.types';

export class TelexService {
  private channelId: string;
  private apiUrl: string;

  constructor() {
    this.channelId = process.env.TELEX_CHANNEL_ID || '';
    this.apiUrl = process.env.TELEX_API_URL || 'https://api.telex.im';
  }

  async postDigest(digest: EmailDigest): Promise<void> {
    const message = this.formatDigestMessage(digest);

    try {
      // Post to Telex channel
      const response = await fetch(`${this.apiUrl}/channels/${this.channelId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: message,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Telex API error: ${response.statusText}`);
      }

      console.log('Digest posted to Telex successfully');
    } catch (error) {
      console.error('Error posting to Telex:', error);
      throw error;
    }
  }

  private formatDigestMessage(digest: EmailDigest): string {
    const { totalUnread, categories, summary, generatedAt } = digest;

    let message = `📧 **Email Digest** - ${generatedAt.toLocaleString()}\n\n`;
    message += `📊 **Total Unread:** ${totalUnread} emails\n\n`;

    if (summary) {
      message += `🤖 **AI Summary:**\n${summary}\n\n`;
    }

    // Urgent emails
    if (categories.urgent.length > 0) {
      message += `🚨 **Urgent (${categories.urgent.length}):**\n`;
      categories.urgent.forEach(email => {
        message += `  • **${email.subject}**\n`;
        message += `    From: ${email.from}\n`;
        message += `    ${email.snippet.substring(0, 100)}...\n\n`;
      });
    }

    // Important emails
    if (categories.important.length > 0) {
      message += `⭐ **Important (${categories.important.length}):**\n`;
      categories.important.slice(0, 5).forEach(email => {
        message += `  • **${email.subject}**\n`;
        message += `    From: ${email.from}\n`;
        message += `    ${email.snippet.substring(0, 80)}...\n\n`;
      });
    }

    // Newsletters
    if (categories.newsletters.length > 0) {
      message += `📰 **Newsletters (${categories.newsletters.length}):**\n`;
      categories.newsletters.slice(0, 3).forEach(email => {
        message += `  • ${email.subject} - ${email.from}\n`;
      });
      message += '\n';
    }

    // Other emails
    if (categories.other.length > 0) {
      message += `📬 **Other (${categories.other.length}):**\n`;
      categories.other.slice(0, 3).forEach(email => {
        message += `  • ${email.subject} - ${email.from}\n`;
      });
    }

    return message;
  }
}
