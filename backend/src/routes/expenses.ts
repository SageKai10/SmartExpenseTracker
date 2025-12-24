/**
 * Expense API Routes
 */

import express, { Router, Request, Response } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { uploadReceipt, deleteReceipt } from '../services/s3.js';
import { queueReceiptForProcessing } from '../services/sqs.js';
import {
    createExpense,
    getExpense,
    getAllExpenses,
    updateExpense,
    deleteExpense,
    getExpenseSummary
} from '../services/dynamodb.js';
import type { Expense, UpdateExpenseInput } from '../types/expense.js';

const router: express.Router = Router();

// Configure multer for memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB max
    },
    fileFilter: (_req, file, cb) => {
        // Accept only images
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    },
});

/**
 * POST /api/expenses/upload
 * Upload a receipt image for processing
 */
router.post('/upload', upload.single('receipt'), async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.file) {
            res.status(400).json({ error: 'No file uploaded' });
            return;
        }

        const expenseId = uuidv4();
        const receiptKey = `receipts/${expenseId}/${req.file.originalname}`;

        console.log(`📤 Uploading receipt: ${receiptKey}`);

        // Upload to S3
        await uploadReceipt(receiptKey, req.file.buffer, req.file.mimetype);
        console.log('✅ Uploaded to S3');

        // Create pending expense in DynamoDB
        const expense: Expense = {
            expenseId,
            amount: 0,
            merchant: 'Processing...',
            category: 'other',
            date: new Date().toISOString().split('T')[0],
            receiptKey,
            rawText: '',
            status: 'pending',
            createdAt: new Date().toISOString(),
        };

        await createExpense(expense);
        console.log('✅ Created expense record');

        // Queue for OCR processing
        await queueReceiptForProcessing(expenseId, receiptKey);
        console.log('✅ Queued for processing');

        res.status(201).json({
            expenseId,
            status: 'pending',
            message: 'Receipt uploaded and queued for processing',
        });

    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({
            error: 'Failed to upload receipt',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});

/**
 * GET /api/expenses
 * Get all expenses
 */
router.get('/', async (_req: Request, res: Response): Promise<void> => {
    try {
        const expenses = await getAllExpenses();
        res.json(expenses);
    } catch (error) {
        console.error('Get expenses error:', error);
        res.status(500).json({ error: 'Failed to fetch expenses' });
    }
});

/**
 * GET /api/expenses/stats/summary
 * Get expense summary
 */
router.get('/stats/summary', async (_req: Request, res: Response): Promise<void> => {
    try {
        const summary = await getExpenseSummary();
        res.json(summary);
    } catch (error) {
        console.error('Get summary error:', error);
        res.status(500).json({ error: 'Failed to fetch summary' });
    }
});

/**
 * GET /api/expenses/:id
 * Get single expense
 */
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const expense = await getExpense(req.params.id);

        if (!expense) {
            res.status(404).json({ error: 'Expense not found' });
            return;
        }

        res.json(expense);
    } catch (error) {
        console.error('Get expense error:', error);
        res.status(500).json({ error: 'Failed to fetch expense' });
    }
});

/**
 * PUT /api/expenses/:id
 * Update an expense (for manual corrections)
 */
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const updates: UpdateExpenseInput = {};

        if (req.body.amount !== undefined) {
            updates.amount = Number(req.body.amount);
        }
        if (req.body.merchant !== undefined) {
            updates.merchant = String(req.body.merchant);
        }
        if (req.body.category !== undefined) {
            updates.category = req.body.category;
        }
        if (req.body.date !== undefined) {
            updates.date = String(req.body.date);
        }

        const expense = await updateExpense(req.params.id, updates);

        if (!expense) {
            res.status(404).json({ error: 'Expense not found' });
            return;
        }

        res.json(expense);
    } catch (error) {
        console.error('Update expense error:', error);
        res.status(500).json({ error: 'Failed to update expense' });
    }
});

/**
 * DELETE /api/expenses/:id
 * Delete an expense
 */
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        // Get expense to find receipt key
        const expense = await getExpense(req.params.id);

        if (!expense) {
            res.status(404).json({ error: 'Expense not found' });
            return;
        }

        // Delete from S3
        try {
            await deleteReceipt(expense.receiptKey);
        } catch (s3Error) {
            console.warn('Failed to delete from S3:', s3Error);
        }

        // Delete from DynamoDB
        await deleteExpense(req.params.id);

        res.json({ success: true });
    } catch (error) {
        console.error('Delete expense error:', error);
        res.status(500).json({ error: 'Failed to delete expense' });
    }
});

export default router;
