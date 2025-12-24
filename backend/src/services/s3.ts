/**
 * S3 Service - Receipt image storage
 */

import {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand
} from '@aws-sdk/client-s3';
import { config } from '../config.js';

// Create S3 client configured for LocalStack
const s3Client = new S3Client({
    endpoint: config.awsEndpoint,
    region: config.awsRegion,
    credentials: config.awsCredentials,
    forcePathStyle: true, // Required for LocalStack
});

/**
 * Upload a receipt image to S3
 */
export async function uploadReceipt(
    key: string,
    body: Buffer,
    contentType: string
): Promise<string> {
    const command = new PutObjectCommand({
        Bucket: config.s3Bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
    });

    await s3Client.send(command);

    return key;
}

/**
 * Download a receipt image from S3
 */
export async function downloadReceipt(key: string): Promise<Buffer> {
    const command = new GetObjectCommand({
        Bucket: config.s3Bucket,
        Key: key,
    });

    const response = await s3Client.send(command);

    if (!response.Body) {
        throw new Error(`No body in S3 response for key: ${key}`);
    }

    // Convert stream to buffer
    const chunks: Uint8Array[] = [];
    for await (const chunk of response.Body as AsyncIterable<Uint8Array>) {
        chunks.push(chunk);
    }

    return Buffer.concat(chunks);
}

/**
 * Delete a receipt image from S3
 */
export async function deleteReceipt(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
        Bucket: config.s3Bucket,
        Key: key,
    });

    await s3Client.send(command);
}

export { s3Client };
