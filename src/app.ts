// import express, { type Application, type Request, type Response, type NextFunction } from 'express';
// import agentRoutes from './mastra/routes/agent.routes';
// import webhookRoutes from './mastra/routes/webhook.route';

// const app: Application = express();

// // Middleware
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // CORS middleware
// app.use((_req: Request, res: Response, next: NextFunction) => {
//   res.header('Access-Control-Allow-Origin', '*');
//   res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
//   res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
//   next();
// });

// // Request logging middleware
// app.use((req: Request, _res: Response, next: NextFunction) => {
//   console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
//   next();
// });

// // Health check endpoint
// app.get('/health', (_req: Request, res: Response) => {
//   res.json({
//     status: 'healthy',
//     timestamp: new Date().toISOString(),
//     service: 'Email Digest Agent',
//   });
// });

// // Routes
// app.use('/', agentRoutes);
// app.use('/', webhookRoutes);

// // 404 handler
// app.use((_req: Request, res: Response) => {
//   res.status(404).json({
//     error: 'Not Found',
//     message: 'The requested endpoint does not exist',
//   });
// });

// // Error handling middleware
// app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
//   console.error('Error:', err);
//   res.status(500).json({
//     error: 'Internal Server Error',
//     message: err.message,
//   });
// });

// export default app;