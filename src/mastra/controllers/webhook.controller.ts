// import type { Request, Response } from 'express';
// import { GmailService } from '../services/gmail.service';

// const gmailService = new GmailService();

// export class WebhookController {
//   async handleGmailWebhook(req: Request, res: Response): Promise<void> {
//     try {
//       // Gmail sends notifications via Pub/Sub
//       const message = req.body.message;

//       if (!message) {
//         res.status(400).json({ error: 'No message found' });
//         return;
//       }

//       // Decode the message
//       const data = message.data
//         ? JSON.parse(Buffer.from(message.data, 'base64').toString())
//         : {};

//       console.log('Gmail webhook received:', data);

//       // Here you could trigger a digest if needed
//       // For now, just acknowledge receipt
//       res.status(200).json({ success: true });
//     } catch (error) {
//       console.error('Error handling Gmail webhook:', error);
//       res.status(500).json({ error: 'Internal server error' });
//     }
//   }

//   async getAuthUrl(_req: Request, res: Response): Promise<void> {
//     try {
//       const authUrl = await gmailService.getAuthUrl();
//       res.json({ authUrl });
//     } catch (error) {
//       console.error('Error getting auth URL:', error);
//       res.status(500).json({ error: 'Failed to generate auth URL' });
//     }
//   }

//   async handleAuthCallback(req: Request, res: Response): Promise<void> {
//     try {
//       const { code } = req.query;

//       if (!code || typeof code !== 'string') {
//         res.status(400).json({ error: 'Authorization code not found' });
//         return;
//       }

//       await gmailService.getTokenFromCode(code);
//       res.send('Authorization successful! Check your console for the refresh token.');
//     } catch (error) {
//       console.error('Error handling auth callback:', error);
//       res.status(500).json({ error: 'Failed to exchange code for token' });
//     }
//   }
// }