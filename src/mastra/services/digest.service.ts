// import { GmailService } from './gmail.service';
// import { TelexService } from './telex.service';
// import { mastra } from '../config/mastra.config';
// import type { EmailData, EmailDigest } from '../types/gmail.types';

// export class DigestService {
//   private gmailService: GmailService;
//   private telexService: TelexService;

//   constructor() {
//     this.gmailService = new GmailService();
//     this.telexService = new TelexService();
//   }

//   async generateAndPostDigest(): Promise<EmailDigest> {
//     console.log('Starting email digest generation...');

//     // Fetch unread emails
//     const emails = await this.gmailService.getUnreadEmails(50);

//     if (emails.length === 0) {
//       console.log('No unread emails found');
//       const emptyDigest: EmailDigest = {
//         totalUnread: 0,
//         emails: [],
//         summary: 'No unread emails at this time.',
//         categories: {
//           urgent: [],
//           important: [],
//           newsletters: [],
//           other: [],
//         },
//         generatedAt: new Date(),
//       };
//       await this.telexService.postDigest(emptyDigest);
//       return emptyDigest;
//     }

//     console.log(`Found ${emails.length} unread emails`);

//     // Categorize emails
//     const categories = this.categorizeEmails(emails);

//     // Generate AI summary using Mastra agent
//     const summary = await this.generateAISummary(emails, categories);

//     const digest: EmailDigest = {
//       totalUnread: emails.length,
//       emails,
//       summary,
//       categories,
//       generatedAt: new Date(),
//     };

//     // Post to Telex
//     await this.telexService.postDigest(digest);

//     console.log('Digest posted successfully');
//     return digest;
//   }

//   private categorizeEmails(emails: EmailData[]): EmailDigest['categories'] {
//     const categories: EmailDigest['categories'] = {
//       urgent: [],
//       important: [],
//       newsletters: [],
//       other: [],
//     };

//     emails.forEach(email => {
//       const subject = email.subject.toLowerCase();
//       const from = email.from.toLowerCase();
//       const body = email.body.toLowerCase();

//       // Urgent keywords
//       const urgentKeywords = ['urgent', 'asap', 'important', 'action required', 'deadline', 'critical', 'emergency'];
//       const isUrgent = urgentKeywords.some(keyword => 
//         subject.includes(keyword) || body.includes(keyword)
//       );

//       // Newsletter indicators
//       const newsletterKeywords = ['unsubscribe', 'newsletter', 'subscription', 'digest', 'weekly', 'monthly'];
//       const isNewsletter = newsletterKeywords.some(keyword => 
//         body.includes(keyword) || from.includes('newsletter') || from.includes('noreply')
//       );

//       // Important indicators
//       const importantKeywords = ['meeting', 'schedule', 'invitation', 'reminder', 'payment', 'invoice', 'confirm'];
//       const isImportant = importantKeywords.some(keyword => 
//         subject.includes(keyword) || body.includes(keyword)
//       );

//       if (isUrgent) {
//         categories.urgent.push(email);
//       } else if (isNewsletter) {
//         categories.newsletters.push(email);
//       } else if (isImportant) {
//         categories.important.push(email);
//       } else {
//         categories.other.push(email);
//       }
//     });

//     return categories;
//   }

//   private async generateAISummary(
//     emails: EmailData[],
//     categories: EmailDigest['categories']
//   ): Promise<string> {
//     try {
//       const agent = mastra.getAgent('emailDigestAgent');

//       if (!agent) {
//         throw new Error('Email digest agent not found');
//       }

//       // Prepare email data for AI
//       const emailSummaries = emails.slice(0, 20).map(email => ({
//         from: email.from,
//         subject: email.subject,
//         snippet: email.snippet,
//         date: email.date.toISOString(),
//       }));

//       const prompt = `You have ${emails.length} unread emails. Here's a summary of the most recent ones:

// ${JSON.stringify(emailSummaries, null, 2)}

// Categories:
// - Urgent: ${categories.urgent.length}
// - Important: ${categories.important.length}
// - Newsletters: ${categories.newsletters.length}
// - Other: ${categories.other.length}

// Please provide a concise 2-3 sentence summary of the key emails that require attention. Focus on urgent and important items. Be specific about who sent what and what action might be needed.`;

//       const response = await agent.stream([
//         {
//           role: 'user',
//           content: prompt,
//         },
//       ]);

//       let summary = '';
//       for await (const chunk of response.textStream) {
//         summary += chunk;
//       }

//       return summary.trim();
//     } catch (error) {
//       console.error('Error generating AI summary:', error);
//       return 'Unable to generate AI summary at this time.';
//     }
//   }

//   async processUserQuery(query: string): Promise<string> {
//     try {
//       const agent = mastra.getAgent('emailDigestAgent');

//       if (!agent) {
//         throw new Error('Email digest agent not found');
//       }

//       // Fetch recent emails for context
//       const emails = await this.gmailService.getUnreadEmails(10);
      
//       const context = emails.length > 0
//         ? `Recent emails:\n${emails.map(e => `- ${e.subject} from ${e.from}`).join('\n')}`
//         : 'No recent unread emails';

//       const response = await agent.stream([
//         {
//           role: 'user',
//           content: `${context}\n\nUser query: ${query}`,
//         },
//       ]);

//       let result = '';
//       for await (const chunk of response.textStream) {
//         result += chunk;
//       }

//       return result.trim();
//     } catch (error) {
//       console.error('Error processing user query:', error);
//       return 'I encountered an error processing your request. Please try again.';
//     }
//   }
// }


import { GmailService } from './gmail.service';
import { TelexService } from './telex.service';
import type { EmailData, EmailDigest } from '../types/gmail.types';

export class DigestService {
  private gmailService: GmailService;
  private telexService: TelexService;

  constructor() {
    this.gmailService = new GmailService();
    this.telexService = new TelexService();
  }

  async generateAndPostDigest(): Promise<EmailDigest> {
    console.log('Starting email digest generation...');

    // Fetch unread emails
    const emails = await this.gmailService.getUnreadEmails(50);

    if (emails.length === 0) {
      console.log('No unread emails found');
      const emptyDigest: EmailDigest = {
        totalUnread: 0,
        emails: [],
        summary: 'No unread emails at this time.',
        categories: {
          urgent: [],
          important: [],
          newsletters: [],
          other: [],
        },
        generatedAt: new Date(),
      };
      await this.telexService.postDigest(emptyDigest);
      return emptyDigest;
    }

    console.log(`Found ${emails.length} unread emails`);


    const categories = this.categorizeEmails(emails);

    // Generate AI summary using Mastra agent
    const summary = await this.generateAISummary(emails, categories);

    const digest: EmailDigest = {
      totalUnread: emails.length,
      emails,
      summary,
      categories,
      generatedAt: new Date(),
    };

    // Post to Telex
    await this.telexService.postDigest(digest);

    console.log('Digest posted successfully');
    return digest;
  }

  private categorizeEmails(emails: EmailData[]): EmailDigest['categories'] {
    const categories: EmailDigest['categories'] = {
      urgent: [],
      important: [],
      newsletters: [],
      other: [],
    };

    emails.forEach(email => {
      const subject = email.subject.toLowerCase();
      const from = email.from.toLowerCase();
      const body = email.body.toLowerCase();

      const urgentKeywords = ['urgent', 'asap', 'important', 'action required', 'deadline', 'critical', 'emergency'];
      const isUrgent = urgentKeywords.some(keyword => 
        subject.includes(keyword) || body.includes(keyword)
      );

      const newsletterKeywords = ['unsubscribe', 'newsletter', 'subscription', 'digest', 'weekly', 'monthly'];
      const isNewsletter = newsletterKeywords.some(keyword => 
        body.includes(keyword) || from.includes('newsletter') || from.includes('noreply')
      );

      const importantKeywords = ['meeting', 'schedule', 'invitation', 'reminder', 'payment', 'invoice', 'confirm'];
      const isImportant = importantKeywords.some(keyword => 
        subject.includes(keyword) || body.includes(keyword)
      );

      if (isUrgent) {
        categories.urgent.push(email);
      } else if (isNewsletter) {
        categories.newsletters.push(email);
      } else if (isImportant) {
        categories.important.push(email);
      } else {
        categories.other.push(email);
      }
    });

    return categories;
  }

  private async generateAISummary(
    emails: EmailData[],
    categories: EmailDigest['categories']
  ): Promise<string> {
    try {
      // IMPORTANT: Import mastra only when needed, not at module level
      const { mastra } = await import('../index');
      const agent = mastra.getAgent('emailDigestAgent');

      if (!agent) {
        throw new Error('Email digest agent not found');
      }

      const emailSummaries = emails.slice(0, 20).map(email => ({
        from: email.from,
        subject: email.subject,
        snippet: email.snippet,
        date: email.date.toISOString(),
      }));

      const prompt = `You have ${emails.length} unread emails. Here's a summary of the most recent ones:

${JSON.stringify(emailSummaries, null, 2)}

Categories:
- Urgent: ${categories.urgent.length}
- Important: ${categories.important.length}
- Newsletters: ${categories.newsletters.length}
- Other: ${categories.other.length}

Please provide a concise 2-3 sentence summary of the key emails that require attention. Focus on urgent and important items. Be specific about who sent what and what action might be needed.`;

      const response = await agent.generate([
        {
          role: 'user',
          content: prompt,
        },
      ]);

      return response.text?.trim() || 'Unable to generate summary';
    } catch (error) {
      console.error('Error generating AI summary:', error);
      return 'Unable to generate AI summary at this time.';
    }
  }

  async processUserQuery(query: string): Promise<string> {
    try {
      // IMPORTANT: Import mastra only when needed
      const { mastra } = await import('../index');
      const agent = mastra.getAgent('emailDigestAgent');

      if (!agent) {
        throw new Error('Email digest agent not found');
      }

      const emails = await this.gmailService.getUnreadEmails(10);
      
      const context = emails.length > 0
        ? `Recent emails:\n${emails.map(e => `- ${e.subject} from ${e.from}`).join('\n')}`
        : 'No recent unread emails';

      const response = await agent.generate([
        {
          role: 'user',
          content: `${context}\n\nUser query: ${query}`,
        },
      ]);

      return response.text?.trim() || 'Unable to process query';
    } catch (error) {
      console.error('Error processing user query:', error);
      return 'I encountered an error processing your request. Please try again.';
    }
  }
}