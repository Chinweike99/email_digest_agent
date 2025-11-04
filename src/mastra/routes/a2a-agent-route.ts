import { registerApiRoute } from '@mastra/core/server';
import { randomUUID } from 'crypto';

export const a2aAgentRoute = registerApiRoute('/a2a/:agentId', {
  method: 'POST',
  handler: async (c) => {
    try {
      const mastra = c.get('mastra');
      const agentId = c.req.param('agentId');
      const body = await c.req.json();
      const { jsonrpc, id: requestId, method, params } = body;

      // Validate request
      if (jsonrpc !== '2.0' || !requestId) {
        return c.json({
          jsonrpc: '2.0',
          id: requestId || null,
          error: { code: -32600, message: 'Invalid Request' }
        }, 400);
      }

      // Get agent
      const agent = mastra.getAgent(agentId);
      if (!agent) {
        return c.json({
          jsonrpc: '2.0',
          id: requestId,
          error: { code: -32602, message: `Agent '${agentId}' not found` }
        }, 404);
      }

      // Extract message
      const { message, messages, contextId, taskId } = params || {};
      let messagesList = message ? [message] : (messages || []);

      // Convert to Mastra format
      const mastraMessages = messagesList.map((msg: any) => ({
        role: msg.role,
        content: msg.parts?.map((part: any) => {
          if (part.kind === 'text') return part.text || '';
          if (part.kind === 'data') return JSON.stringify(part.data);
          return '';
        }).join('\n') || ''
      }));

      // Execute agent
      const response = await agent.generate(mastraMessages);
      const agentText = response.text || '';

      // Build A2A response
      return c.json({
        jsonrpc: '2.0',
        id: requestId,
        result: {
          id: taskId || randomUUID(),
          contextId: contextId || randomUUID(),
          status: {
            state: 'completed',
            timestamp: new Date().toISOString(),
            message: {
              messageId: randomUUID(),
              role: 'agent',
              parts: [{ kind: 'text', text: agentText }],
              kind: 'message'
            }
          },
          artifacts: [{
            artifactId: randomUUID(),
            name: `${agentId}Response`,
            parts: [{ kind: 'text', text: agentText }]
          }],
          history: [...messagesList, {
            kind: 'message',
            role: 'agent',
            parts: [{ kind: 'text', text: agentText }],
            messageId: randomUUID()
          }],
          kind: 'task'
        }
      });
    } catch (error: any) {
      return c.json({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32603, message: 'Internal error', data: { details: error.message } }
      }, 500);
    }
  }
});