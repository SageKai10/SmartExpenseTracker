/**
 * SQS Service - Message queue for receipt processing
 */

import {
    SQSClient,
    SendMessageCommand,
    ReceiveMessageCommand,
    DeleteMessageCommand,
    Message
} from '@aws-sdk/client-sqs';
import { config, getSqsQueueUrl } from '../config.js';
import type { ProcessReceiptMessage } from '../types/expense.js';

// Create SQS client configured for LocalStack
const sqsClient = new SQSClient({
    endpoint: config.awsEndpoint,
    region: config.awsRegion,
    credentials: config.awsCredentials,
});

/**
 * Queue a receipt for OCR processing
 */
export async function queueReceiptForProcessing(
    expenseId: string,
    receiptKey: string
): Promise<string> {
    const message: ProcessReceiptMessage = {
        expenseId,
        receiptKey,
    };

    const command = new SendMessageCommand({
        QueueUrl: getSqsQueueUrl(),
        MessageBody: JSON.stringify(message),
    });

    const response = await sqsClient.send(command);

    return response.MessageId || '';
}

/**
 * Receive messages from the queue (for worker)
 */
export async function receiveMessages(maxMessages: number = 1): Promise<Message[]> {
    const command = new ReceiveMessageCommand({
        QueueUrl: getSqsQueueUrl(),
        MaxNumberOfMessages: maxMessages,
        WaitTimeSeconds: 10, // Long polling
        VisibilityTimeout: 30, // 30 seconds to process
    });

    const response = await sqsClient.send(command);

    return response.Messages || [];
}

/**
 * Delete a message from the queue after processing
 */
export async function deleteMessage(receiptHandle: string): Promise<void> {
    const command = new DeleteMessageCommand({
        QueueUrl: getSqsQueueUrl(),
        ReceiptHandle: receiptHandle,
    });

    await sqsClient.send(command);
}

/**
 * Parse message body to ProcessReceiptMessage
 */
export function parseMessageBody(body: string): ProcessReceiptMessage {
    return JSON.parse(body) as ProcessReceiptMessage;
}

export { sqsClient };
