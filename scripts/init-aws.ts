/**
 * Initialize AWS Resources in LocalStack
 * 
 * Creates:
 * - S3 bucket: receipts
 * - SQS queue: receipt-processing
 * - DynamoDB table: expenses
 * 
 * Run with: pnpm init-aws
 */

import { S3Client, CreateBucketCommand, HeadBucketCommand } from '@aws-sdk/client-s3';
import { SQSClient, CreateQueueCommand, GetQueueUrlCommand } from '@aws-sdk/client-sqs';
import { DynamoDBClient, CreateTableCommand, DescribeTableCommand } from '@aws-sdk/client-dynamodb';

// Using 127.0.0.1 instead of localhost to avoid IPv6 issues on Windows
const ENDPOINT = process.env.AWS_ENDPOINT || 'http://127.0.0.1:4566';
const REGION = process.env.AWS_REGION || 'us-east-1';
const CREDENTIALS = {
    accessKeyId: 'test',
    secretAccessKey: 'test',
};

// Clients
const s3 = new S3Client({
    endpoint: ENDPOINT,
    region: REGION,
    credentials: CREDENTIALS,
    forcePathStyle: true,
});

const sqs = new SQSClient({
    endpoint: ENDPOINT,
    region: REGION,
    credentials: CREDENTIALS,
});

const dynamodb = new DynamoDBClient({
    endpoint: ENDPOINT,
    region: REGION,
    credentials: CREDENTIALS,
});

async function createS3Bucket(bucketName: string): Promise<void> {
    console.log(`\n📦 S3 Bucket: ${bucketName}`);

    try {
        await s3.send(new HeadBucketCommand({ Bucket: bucketName }));
        console.log('   ✅ Already exists');
    } catch {
        await s3.send(new CreateBucketCommand({ Bucket: bucketName }));
        console.log('   ✅ Created');
    }
}

async function createSQSQueue(queueName: string): Promise<string> {
    console.log(`\n📨 SQS Queue: ${queueName}`);

    try {
        const result = await sqs.send(new GetQueueUrlCommand({ QueueName: queueName }));
        console.log('   ✅ Already exists');
        return result.QueueUrl || '';
    } catch {
        const result = await sqs.send(new CreateQueueCommand({
            QueueName: queueName,
            Attributes: {
                VisibilityTimeout: '30',
                ReceiveMessageWaitTimeSeconds: '10',
            },
        }));
        console.log('   ✅ Created');
        return result.QueueUrl || '';
    }
}

async function createDynamoDBTable(tableName: string): Promise<void> {
    console.log(`\n🗄️ DynamoDB Table: ${tableName}`);

    try {
        await dynamodb.send(new DescribeTableCommand({ TableName: tableName }));
        console.log('   ✅ Already exists');
    } catch {
        await dynamodb.send(new CreateTableCommand({
            TableName: tableName,
            KeySchema: [
                { AttributeName: 'expenseId', KeyType: 'HASH' },
            ],
            AttributeDefinitions: [
                { AttributeName: 'expenseId', AttributeType: 'S' },
            ],
            BillingMode: 'PAY_PER_REQUEST',
        }));
        console.log('   ✅ Created');
    }
}

async function main(): Promise<void> {
    console.log('╔════════════════════════════════════════════╗');
    console.log('║   Smart Expense Tracker - AWS Setup        ║');
    console.log('╚════════════════════════════════════════════╝');
    console.log(`\n☁️ Endpoint: ${ENDPOINT}`);
    console.log(`🌍 Region: ${REGION}`);

    try {
        // Create S3 bucket for receipts
        await createS3Bucket('receipts');

        // Create SQS queue for processing
        const queueUrl = await createSQSQueue('receipt-processing');
        console.log(`   📍 URL: ${queueUrl}`);

        // Create DynamoDB table for expenses
        await createDynamoDBTable('expenses');

        console.log('\n════════════════════════════════════════════');
        console.log('✅ All AWS resources initialized successfully!');
        console.log('════════════════════════════════════════════');
        console.log('\nNext steps:');
        console.log('  1. Start the backend:  pnpm --filter backend dev');
        console.log('  2. Start the worker:   pnpm --filter backend worker');
        console.log('  3. Start the frontend: pnpm --filter frontend dev');
        console.log('');

    } catch (error) {
        console.error('\n❌ Failed to initialize AWS resources:');
        console.error(error);
        console.error('\n💡 Make sure LocalStack is running:');
        console.error('   localstack start');
        console.error('   or');
        console.error('   docker-compose up -d');
        process.exit(1);
    }
}

main();
