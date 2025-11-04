// // import { mastra } from './config/mastra.config';

// // export const { server } = mastra;


// import 'dotenv/config';
// import { Mastra } from '@mastra/core/mastra';
// import { PinoLogger } from '@mastra/loggers';
// import { LibSQLStore } from '@mastra/libsql';
// import { emailDigestAgent } from './agents/email-digest-agent';
// // import { emailDigestAgent } from '../agents/email-digest-agent';

// export const mastra = new Mastra({
//   agents: {
//     emailDigestAgent,
//   },
//   storage: new LibSQLStore({
//     url: 'file:./mastra.db',
//   }),
//   logger: new PinoLogger({
//     name: 'EmailDigestAgent',
//     level: 'info',
//   }),
//   telemetry: {
//     enabled: false,
//   },
//   observability: {
//     default: {
//       enabled: true,
//     },
//   },
// });



// import 'dotenv/config';
// import { Mastra } from '@mastra/core/mastra';
// import { PinoLogger } from '@mastra/loggers';
// import { LibSQLStore } from '@mastra/libsql';
// import { emailDigestAgent } from './agents/email-digest-agent';
// import { registerApiRoute } from '@mastra/core/server';
// import { DigestService } from './services/digest.service';

// // Register custom API route for manual digest trigger
// const triggerDigestRoute = registerApiRoute('/trigger-digest', {
//   method: 'POST',
//   handler: async (c) => {
//     try {
//       const digestService = new DigestService();
//       const digest = await digestService.generateAndPostDigest();
      
//       return c.json({
//         success: true,
//         message: 'Digest generated and posted successfully',
//         digest: {
//           totalUnread: digest.totalUnread,
//           generatedAt: digest.generatedAt,
//         },
//       });
//     } catch (error) {
//       return c.json(
//         {
//           success: false,
//           message: 'Failed to generate digest',
//           error: error instanceof Error ? error.message : 'Unknown error',
//         },
//         500
//       );
//     }
//   },
// });

// export const mastra = new Mastra({
//   agents: {
//     emailDigestAgent,
//   },
//   storage: new LibSQLStore({
//     url: 'file:./mastra.db',
//   }),
//   logger: new PinoLogger({
//     name: 'EmailDigestAgent',
//     level: 'info',
//   }),
//   telemetry: {
//     enabled: false,
//   },
//   observability: {
//     default: {
//       enabled: true,
//     },
//   },
//   server: {
//     port: 4000,
//     build: {
//       openAPIDocs: true,
//       swaggerUI: true,
//     },
//     apiRoutes: [triggerDigestRoute],
//   },
// });
















import 'dotenv/config';
import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { emailDigestAgent } from './agents/email-digest-agent';
import { registerApiRoute } from '@mastra/core/server';
import { DigestService } from './services/digest.service';
import { a2aAgentRoute } from './routes/a2a-agent';


const healthCheckRoute = registerApiRoute('/health', {
  method: 'GET',
  handler: async (c) => {
    return c.json({ 
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'email-digest-agent'
    });
  },
});



// Register custom API route for manual digest trigger
const triggerDigestRoute = registerApiRoute('/trigger-digest', {
  method: 'POST',
  handler: async (c) => {
    try {
      const digestService = new DigestService();
      const digest = await digestService.generateAndPostDigest();
      
      return c.json({
        success: true,
        message: 'Digest generated and posted successfully',
        digest: {
          totalUnread: digest.totalUnread,
          generatedAt: digest.generatedAt,
        },
      });
    } catch (error) {
      return c.json(
        {
          success: false,
          message: 'Failed to generate digest',
          error: error instanceof Error ? error.message : 'Unknown error',
        },
        500
      );
    }
  },
});

// Register .well-known agent endpoint
const wellKnownAgentRoute = registerApiRoute('/.well-known/agents/emailDigestAgent/agent.json', {
  method: 'GET',
  handler: async (c) => {
    try {
      const tools = emailDigestAgent.tools;
      const toolsList = tools ? Object.entries(tools).map(([key, tool]) => ({
        name: key,
        description: (tool as any).description || 'No description available',
      })) : [];

      return c.json({
        id: 'emailDigestAgent',
        name: emailDigestAgent.name,
        instructions: emailDigestAgent.instructions,
        model: emailDigestAgent.model,
        tools: toolsList,
        capabilities: {
          memory: true, // We know from the agent config that it has memory
          toolUse: toolsList.length > 0,
        },
        endpoints: {
          chat: '/api/agents/emailDigestAgent/generate',
          stream: '/api/agents/emailDigestAgent/stream',
          info: '/api/agents/emailDigestAgent',
        },
      });
    } catch (error) {
      return c.json(
        {
          error: 'Failed to retrieve agent configuration',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
        500
      );
    }
  },
});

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
  server: {
    host: '0.0.0.0',
    port: process.env.PORT ? Number(process.env.PORT) : 4000,
    build: {
      openAPIDocs: true,
      swaggerUI: true,
    },
    apiRoutes: [a2aAgentRoute, healthCheckRoute, triggerDigestRoute, wellKnownAgentRoute],
  },
});


console.log(`✅ Health check available at http://0.0.0.0:${process.env.PORT || 4000}/api/health`);
