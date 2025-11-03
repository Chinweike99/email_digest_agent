import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import type { EmailData, GmailMessage } from '../types/gmail.types';

export class GmailService {
  private oauth2Client: OAuth2Client;
  private gmail;

  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GMAIL_CLIENT_ID,
      process.env.GMAIL_CLIENT_SECRET,
      process.env.GMAIL_REDIRECT_URI
    );

    this.oauth2Client.setCredentials({
      refresh_token: process.env.GMAIL_REFRESH_TOKEN,
    });

    this.gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
  }

  async getUnreadEmails(maxResults: number = 20): Promise<EmailData[]> {
    try {
      // List unread messages
      const response = await this.gmail.users.messages.list({
        userId: 'me',
        q: 'is:unread',
        maxResults,
      });

      const messages = response.data.messages || [];

      if (messages.length === 0) {
        return [];
      }

      // Fetch full details for each message
      const emailPromises = messages.map(message => 
        this.getEmailDetails(message.id!)
      );

      const emails = await Promise.all(emailPromises);
      return emails.filter((email): email is EmailData => email !== null);
    } catch (error) {
      console.error('Error fetching unread emails:', error);
      throw new Error('Failed to fetch unread emails');
    }
  }

  private async getEmailDetails(messageId: string): Promise<EmailData | null> {
    try {
      const response = await this.gmail.users.messages.get({
        userId: 'me',
        id: messageId,
        format: 'full',
      });

      const message = response.data as GmailMessage;
      
      return this.parseEmail(message);
    } catch (error) {
      console.error(`Error fetching email ${messageId}:`, error);
      return null;
    }
  }

  private parseEmail(message: GmailMessage): EmailData {
    const headers = message.payload.headers;
    
    const from = headers.find(h => h.name.toLowerCase() === 'from')?.value || 'Unknown';
    const subject = headers.find(h => h.name.toLowerCase() === 'subject')?.value || 'No Subject';
    const date = headers.find(h => h.name.toLowerCase() === 'date')?.value || message.internalDate;

    // Extract email body
    let body = '';
    if (message.payload.body?.data) {
      body = Buffer.from(message.payload.body.data, 'base64').toString('utf-8');
    } else if (message.payload.parts) {
      // Look for text/plain or text/html parts
      for (const part of message.payload.parts) {
        if (part.mimeType === 'text/plain' && part.body?.data) {
          body = Buffer.from(part.body.data, 'base64').toString('utf-8');
          break;
        }
      }
      // Fallback to HTML if no plain text
      if (!body) {
        for (const part of message.payload.parts) {
          if (part.mimeType === 'text/html' && part.body?.data) {
            body = Buffer.from(part.body.data, 'base64').toString('utf-8');
            break;
          }
        }
      }
    }

    // Clean up body text (remove HTML tags if present)
    body = body.replace(/<[^>]*>/g, '').trim();
    // Limit body length for processing
    body = body.substring(0, 1000);

    return {
      id: message.id,
      from,
      subject,
      snippet: message.snippet,
      body: body || message.snippet,
      date: new Date(date),
      unread: true,
    };
  }

  async markAsRead(messageIds: string[]): Promise<void> {
    try {
      await this.gmail.users.messages.batchModify({
        userId: 'me',
        requestBody: {
          ids: messageIds,
          removeLabelIds: ['UNREAD'],
        },
      });
    } catch (error) {
      console.error('Error marking emails as read:', error);
    }
  }

  async getAuthUrl(): Promise<string> {
    const scopes = [
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.modify',
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
    });
  }

  async getTokenFromCode(code: string): Promise<void> {
    const { tokens } = await this.oauth2Client.getToken(code);
    this.oauth2Client.setCredentials(tokens);
    console.log('Refresh Token:', tokens.refresh_token);
  }
}