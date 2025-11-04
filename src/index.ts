// import 'dotenv/config';
// // import app from './app';
// import cron from 'node-cron';
// import { DigestService } from './mastra/services/digest.service';
// import app from './app';
// // import { DigestService } from './services/digest.service';

// const PORT = process.env.PORT || 4000;
// const digestService = new DigestService();

// // Start server
// const server = app.listen(PORT, () => {
//   console.log(`🚀 Email Digest Agent running on port ${PORT}`);
//   console.log(`📧 Agent Card: http://localhost:${PORT}/.well-known/agent.json`);
//   console.log(`🔗 API Endpoint: http://localhost:${PORT}/api`);
//   console.log(`💚 Health Check: http://localhost:${PORT}/health`);
//   console.log("CLIENT ID", process.env.GMAIL_CLIENT_ID)
// });

// // Schedule digest generation every 10 hours
// const schedule = process.env.DIGEST_SCHEDULE || '0 */10 * * *';

// console.log(`⏰ Scheduled digest generation: ${schedule}`);

// cron.schedule(schedule, async () => {
//   console.log('⏰ Cron triggered - Generating email digest...');
//   try {
//     await digestService.generateAndPostDigest();
//     console.log('✅ Scheduled digest completed successfully');
//   } catch (error) {
//     console.error('❌ Scheduled digest failed:', error);
//   }
// });

// // Graceful shutdown
// process.on('SIGTERM', () => {
//   console.log('SIGTERM received, shutting down gracefully...');
//   server.close(() => {
//     console.log('Server closed');
//     process.exit(0);
//   });
// });

// process.on('SIGINT', () => {
//   console.log('SIGINT received, shutting down gracefully...');
//   server.close(() => {
//     console.log('Server closed');
//     process.exit(0);
//   });
// });

// // Handle uncaught errors
// process.on('uncaughtException', (error) => {
//   console.error('Uncaught Exception:', error);
//   process.exit(1);
// });

// process.on('unhandledRejection', (reason, promise) => {
//   console.error('Unhandled Rejection at:', promise, 'reason:', reason);
//   process.exit(1);
// });