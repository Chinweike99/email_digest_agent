import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { TelexService } from '../services/telex.service';
import type { EmailDigest } from '../types/gmail.types';

const telexService = new TelexService();

export const postToTelexTool = createTool({
  id: 'post-to-telex',
  description: 'Posts a message to Telex IM channel',
  inputSchema: z.object({
    message: z.string().describe('Message to post to Telex'),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    timestamp: z.string(),
  }),
  execute: async ({ context }) => {
    const mockDigest: EmailDigest = {
      totalUnread: 0,
      emails: [],
      summary: context.message,
      categories: {
        urgent: [],
        important: [],
        newsletters: [],
        other: [],
      },
      generatedAt: new Date(),
    };

    await telexService.postDigest(mockDigest);

    return {
      success: true,
      timestamp: new Date().toISOString(),
    };
  },
});