// import { mastra } from './config/mastra.config';

// export const { server } = mastra;


import 'dotenv/config';
import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { emailDigestAgent } from './agents/email-digest-agent';
// import { emailDigestAgent } from '../agents/email-digest-agent';

export const mastra = new Mastra({
  agents: {
    emailDigestAgent,
  },
  storage: new LibSQLStore({
    url: 'file:./mastra.db',
  }),
  logger: new PinoLogger({
    name: 'EmailDigestAgent',
    level: 'info',
  }),
  telemetry: {
    enabled: false,
  },
  observability: {
    default: {
      enabled: true,
    },
  },
});