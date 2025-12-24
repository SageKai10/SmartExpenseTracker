/**
 * SQS Worker - Polls queue and processes receipts
 * Run with: pnpm worker
 */

import { config } from '../config.js';
import { receiveMessages, deleteMessage, parseMessageBody } from '../services/sqs.js';
import { downloadReceipt } from '../services/s3.js';
import { updateExpenseAfterProcessing, getExpense } from '../services/dynamodb.js';
import { processReceipt } from './ocr.js';

/**
 * Process a single message
 */
async function processMessage(messageBody: string, receiptHandle: string): Promise<void> {
    const { expenseId, receiptKey } = parseMessageBody(messageBody);

    console.log(`\n${'='.repeat(50)}`);
    console.log(`📨 Processing expense: ${expenseId}`);
    console.log(`📁 Receipt key: ${receiptKey}`);

    try {
        // Verify expense exists
        const expense = await getExpense(expenseId);
        if (!expense) {
            console.log(`⚠️ Expense ${expenseId} not found, skipping`);
            await deleteMessage(receiptHandle);
            return;
        }

        // Download receipt from S3
        console.log('⬇️ Downloading receipt from S3...');
        const imageBuffer = await downloadReceipt(receiptKey);
        console.log(`📦 Downloaded ${imageBuffer.length} bytes`);

        // Process with OCR
        const result = await processReceipt(imageBuffer);

        // Update expense in DynamoDB
        console.log('💾 Saving to DynamoDB...');
        await updateExpenseAfterProcessing(
            expenseId,
            result.amount,
            result.merchant,
            result.category,
            result.date,
            result.rawText,
            'completed'
        );

        console.log(`✅ Successfully processed expense ${expenseId}`);

        // Delete message from queue
        await deleteMessage(receiptHandle);
        console.log('🗑️ Message deleted from queue');

    } catch (error) {
        console.error(`❌ Error processing expense ${expenseId}:`, error);

        // Mark as failed
        try {
            await updateExpenseAfterProcessing(
                expenseId,
                0,
                'Processing Failed',
                'other',
                new Date().toISOString().split('T')[0],
                `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
                'failed'
            );
        } catch (updateError) {
            console.error('Failed to update expense status:', updateError);
        }

        // Delete message to prevent infinite retries (in production, use DLQ)
        await deleteMessage(receiptHandle);
    }
}

/**
 * Main worker loop
 */
async function runWorker(): Promise<void> {
    console.log('🚀 OCR Worker starting...');
    console.log(`📡 Endpoint: ${config.awsEndpoint}`);
    console.log(`⏱️ Poll interval: ${config.workerPollInterval}ms`);
    console.log('');
    console.log('Waiting for messages...');

    while (true) {
        try {
            const messages = await receiveMessages(1);

            if (messages.length > 0) {
                for (const message of messages) {
                    if (message.Body && message.ReceiptHandle) {
                        await processMessage(message.Body, message.ReceiptHandle);
                    }
                }
            }

            // Small delay between polls
            await new Promise(resolve => setTimeout(resolve, config.workerPollInterval));

        } catch (error) {
            console.error('❌ Worker error:', error);

            // Wait before retrying
            await new Promise(resolve => setTimeout(resolve, 5000));
        }
    }
}

// Start worker
runWorker().catch(console.error);
