/**
 * Application configuration
 * All AWS services point to LocalStack endpoint
 */

export const config = {
    // Server
    port: process.env.PORT || 3001,

    // LocalStack endpoint (same for all AWS services)
    // Using 127.0.0.1 instead of localhost to avoid IPv6 issues on Windows
    awsEndpoint: process.env.AWS_ENDPOINT || 'http://127.0.0.1:4566',
    awsRegion: process.env.AWS_REGION || 'us-east-1',

    // Fake credentials for LocalStack (required but not validated)
    awsCredentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'test',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'test',
    },

    // S3
    s3Bucket: process.env.S3_BUCKET || 'receipts',

    // SQS
    sqsQueueName: process.env.SQS_QUEUE_NAME || 'receipt-processing',

    // DynamoDB
    dynamoTableName: process.env.DYNAMO_TABLE_NAME || 'expenses',

    // Worker
    workerPollInterval: parseInt(process.env.WORKER_POLL_INTERVAL || '5000', 10), // ms

    // Frontend URL for CORS
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
} as const;

// Computed values - using direct endpoint format for better compatibility
export const getSqsQueueUrl = () =>
    `http://127.0.0.1:4566/000000000000/${config.sqsQueueName}`;
