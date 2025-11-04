// import { createTool } from '@mastra/core/tools';
// import { z } from 'zod';
// import { GmailService } from '../services/gmail.service';

// const gmailService = new GmailService();

// export const getUnreadEmailsTool = createTool({
//   id: 'get-unread-emails',
//   description: 'Fetches unread emails from Gmail inbox',
//   inputSchema: z.object({
//     maxResults: z.number().min(1).max(50).default(20).describe('Maximum number of emails to fetch'),
//   }),
//   outputSchema: z.object({
//     totalUnread: z.number(),
//     emails: z.array(
//       z.object({
//         from: z.string(),
//         subject: z.string(),
//         snippet: z.string(),
//         date: z.string(),
//       })
//     ),
//   }),
//   execute: async ({ context }) => {
//     const emails = await gmailService.getUnreadEmails(context.maxResults);

//     return {
//       totalUnread: emails.length,
//       emails: emails.map(email => ({
//         from: email.from,
//         subject: email.subject,
//         snippet: email.snippet,
//         date: email.date.toISOString(),
//       })),
//     };
//   },
// });

// export const searchEmailsTool = createTool({
//   id: 'search-emails',
//   description: 'Searches for specific emails based on criteria',
//   inputSchema: z.object({
//     query: z.string().describe('Search query (e.g., sender name, subject keywords)'),
//   }),
//   outputSchema: z.object({
//     found: z.boolean(),
//     count: z.number(),
//     results: z.array(
//       z.object({
//         from: z.string(),
//         subject: z.string(),
//         snippet: z.string(),
//       })
//     ),
//   }),
//   execute: async ({ context }) => {
//     // For simplicity, search within unread emails
//     const emails = await gmailService.getUnreadEmails(50);
    
//     const query = context.query.toLowerCase();
//     const filtered = emails.filter(
//       email =>
//         email.from.toLowerCase().includes(query) ||
//         email.subject.toLowerCase().includes(query) ||
//         email.snippet.toLowerCase().includes(query)
//     );

//     return {
//       found: filtered.length > 0,
//       count: filtered.length,
//       results: filtered.slice(0, 10).map(email => ({
//         from: email.from,
//         subject: email.subject,
//         snippet: email.snippet,
//       })),
//     };
//   },
// });


import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { GmailService } from '../services/gmail.service';

const gmailService = new GmailService();

export const getUnreadEmailsTool = createTool({
  id: 'get-unread-emails',
  description: 'Fetches unread emails from Gmail inbox',
  inputSchema: z.object({
    maxResults: z.number().min(1).max(50).default(20).describe('Maximum number of emails to fetch'),
  }),
  outputSchema: z.object({
    totalUnread: z.number(),
    emails: z.array(
      z.object({
        from: z.string(),
        subject: z.string(),
        snippet: z.string(),
        date: z.string(),
      })
    ),
  }),
  execute: async ({ context }) => {
    const emails = await gmailService.getUnreadEmails(context.maxResults);

    return {
      totalUnread: emails.length,
      emails: emails.map(email => ({
        from: email.from,
        subject: email.subject,
        snippet: email.snippet,
        date: email.date.toISOString(),
      })),
    };
  },
});

export const searchEmailsTool = createTool({
  id: 'search-emails',
  description: 'Searches for specific emails based on criteria',
  inputSchema: z.object({
    query: z.string().describe('Search query (e.g., sender name, subject keywords)'),
  }),
  outputSchema: z.object({
    found: z.boolean(),
    count: z.number(),
    results: z.array(
      z.object({
        from: z.string(),
        subject: z.string(),
        snippet: z.string(),
      })
    ),
  }),
  execute: async ({ context }) => {
    const emails = await gmailService.getUnreadEmails(50);
    
    const query = context.query.toLowerCase();
    const filtered = emails.filter(
      email =>
        email.from.toLowerCase().includes(query) ||
        email.subject.toLowerCase().includes(query) ||
        email.snippet.toLowerCase().includes(query)
    );

    return {
      found: filtered.length > 0,
      count: filtered.length,
      results: filtered.slice(0, 10).map(email => ({
        from: email.from,
        subject: email.subject,
        snippet: email.snippet,
      })),
    };
  },
});
