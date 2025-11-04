// import type { Request, Response } from 'express';
// import { v4 as uuidv4 } from 'uuid';
// import { DigestService } from '../services/digest.service';
// import {
//   JSONRPCRequest,
//   JSONRPCResponse,
//   Message,
//   Task,
//   TaskState,
//   TextPart,
//   AgentCard,
// } from '../types/a2atypes';


// const digestService = new DigestService();

// export class AgentController {
//   async getAgentCard(_req: Request, res: Response): Promise<void> {
//     const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

//     const agentCard: AgentCard = {
//       name: 'Email Digest Agent',
//       description: 'Summarizes unread emails and posts digests to Telex IM every 10 hours',
//       url: `${baseUrl}/api`,
//       provider: {
//         organization: 'Email Digest Service',
//         url: baseUrl,
//       },
//       version: '1.0.0',
//       documentationUrl: `${baseUrl}/docs`,
//       capabilities: {
//         streaming: false,
//         pushNotifications: true,
//         stateTransitionHistory: false,
//       },
//       defaultInputModes: ['text/plain'],
//       defaultOutputModes: ['application/json', 'text/plain'],
//       skills: [
//         {
//           id: uuidv4(),
//           name: 'Email Digest Generation',
//           description: 'Fetches unread emails, categorizes them, and generates an AI-powered summary',
//           inputModes: ['text/plain'],
//           outputModes: ['text/plain'],
//           examples: [
//             {
//               input: {
//                 parts: [
//                   {
//                     kind: 'text',
//                     text: 'Show me my email digest',
//                   } as TextPart,
//                 ],
//               },
//               output: {
//                 parts: [
//                   {
//                     kind: 'text',
//                     text: 'Here is your email digest with 15 unread emails...',
//                   } as TextPart,
//                 ],
//               },
//             },
//           ],
//         },
//         {
//           id: uuidv4(),
//           name: 'Email Query',
//           description: 'Answers questions about recent emails',
//           inputModes: ['text/plain'],
//           outputModes: ['text/plain'],
//           examples: [
//             {
//               input: {
//                 parts: [
//                   {
//                     kind: 'text',
//                     text: 'Do I have any urgent emails?',
//                   } as TextPart,
//                 ],
//               },
//               output: {
//                 parts: [
//                   {
//                     kind: 'text',
//                     text: 'Yes, you have 2 urgent emails requiring attention...',
//                   } as TextPart,
//                 ],
//               },
//             },
//           ],
//         },
//       ],
//       supportsAuthenticatedExtendedCard: false,
//     };

//     res.json(agentCard);
//   }

//   async handleRPCRequest(req: Request, res: Response): Promise<void> {
//     const body = req.body as JSONRPCRequest;

//     const { method, id } = body;

//     try {
//       let result: Task | Message;

//       switch (method) {
//         case 'message/send':
//           result = await this.handleMessageSend(body);
//           break;

//         case 'task/get':
//           result = await this.handleTaskGet(body);
//           break;

//         default:
//           const errorResponse: JSONRPCResponse = {
//             jsonrpc: '2.0',
//             id: id || null,
//             error: {
//               code: -32601,
//               message: 'Method not found',
//             },
//           };
//           res.json(errorResponse);
//           return;
//       }

//       const response: JSONRPCResponse = {
//         jsonrpc: '2.0',
//         id,
//         result,
//       };

//       res.json(response);
//     } catch (error) {
//       console.error('Error handling RPC request:', error);

//       const errorResponse: JSONRPCResponse = {
//         jsonrpc: '2.0',
//         id: id || null,
//         error: {
//           code: -32603,
//           message: 'Internal error',
//           data: error instanceof Error ? error.message : 'Unknown error',
//         },
//       };

//       res.status(500).json(errorResponse);
//     }
//   }

//   private async handleMessageSend(request: JSONRPCRequest): Promise<Message> {
//     const incomingMessage = request.params?.message;

//     if (!incomingMessage) {
//       throw new Error('Message parameter is required');
//     }

//     // Extract text from incoming message
//     const textPart = incomingMessage.parts.find(
//       (part): part is TextPart => part.kind === 'text'
//     );

//     if (!textPart) {
//       throw new Error('No text content found in message');
//     }

//     const userText = textPart.text.toLowerCase();

//     let responseText: string;

//     // Handle different user intents
//     if (
//       userText.includes('digest') ||
//       userText.includes('summary') ||
//       userText.includes('unread')
//     ) {
//       // Generate and post digest
//       const digest = await digestService.generateAndPostDigest();
//       responseText = `Generated email digest with ${digest.totalUnread} unread emails. Digest posted to Telex.`;
//     } else {
//       // Process as a general query
//       responseText = await digestService.processUserQuery(textPart.text);
//     }

//     // Create response message
//     const responseMessage: Message = {
//       role: 'agent',
//       parts: [
//         {
//           kind: 'text',
//           text: responseText,
//         },
//       ],
//       messageId: uuidv4(),
//       contextId: incomingMessage.contextId,
//       kind: 'message',
//     };

//     return responseMessage;
//   }

//   private async handleTaskGet(request: JSONRPCRequest): Promise<Task> {
//     const taskId = request.params?.taskId || uuidv4();

//     const task: Task = {
//       id: taskId,
//       contextId: request.params?.contextId || uuidv4(),
//       status: {
//         state: TaskState.Completed,
//         timestamp: new Date().toISOString(),
//       },
//       kind: 'task',
//     };

//     return task;
//   }

//   async triggerDigest(_req: Request, res: Response): Promise<void> {
//     try {
//       const digest = await digestService.generateAndPostDigest();
//       res.json({
//         success: true,
//         message: 'Digest generated and posted successfully',
//         digest: {
//           totalUnread: digest.totalUnread,
//           generatedAt: digest.generatedAt,
//         },
//       });
//     } catch (error) {
//       console.error('Error triggering digest:', error);
//       res.status(500).json({
//         success: false,
//         message: 'Failed to generate digest',
//         error: error instanceof Error ? error.message : 'Unknown error',
//       });
//     }
//   }
// }