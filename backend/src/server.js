import app from './app.js';
import { env } from './config/env.js';

const server = app.listen(env.port, () => {
  console.log(`HRMS Backend server running on http://localhost:${env.port} (${env.nodeEnv})`);
});

// Graceful shutdown handling
process.on('SIGINT', () => {
  server.close(() => {
    console.log('HRMS Backend server stopped.');
    process.exit(0);
  });
});
