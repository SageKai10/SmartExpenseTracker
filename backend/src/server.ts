/**
 * Express Server Entry Point
 */

import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import expenseRoutes from './routes/expenses.js';

const app = express();

// Middleware
app.use(cors({
    origin: config.frontendUrl,
    credentials: true,
}));
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        services: {
            s3: config.s3Bucket,
            sqs: config.sqsQueueName,
            dynamodb: config.dynamoTableName,
        }
    });
});

// API routes
app.use('/api/expenses', expenseRoutes);

// Error handling
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: err.message
    });
});

// Start server
app.listen(config.port, () => {
    console.log('');
    console.log('🚀 Smart Expense Tracker API');
    console.log('============================');
    console.log(`📡 Server running on http://localhost:${config.port}`);
    console.log(`🏠 Frontend URL: ${config.frontendUrl}`);
    console.log(`☁️ AWS Endpoint: ${config.awsEndpoint}`);
    console.log('');
    console.log('Endpoints:');
    console.log('  POST   /api/expenses/upload     - Upload receipt');
    console.log('  GET    /api/expenses            - List all expenses');
    console.log('  GET    /api/expenses/:id        - Get single expense');
    console.log('  PUT    /api/expenses/:id        - Update expense');
    console.log('  DELETE /api/expenses/:id        - Delete expense');
    console.log('  GET    /api/expenses/stats/summary - Get summary');
    console.log('  GET    /health                  - Health check');
    console.log('');
});
