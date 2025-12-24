/**
 * Expense types shared across the backend
 */

export type ExpenseCategory = 'food' | 'transport' | 'shopping' | 'utilities' | 'other';

export type ExpenseStatus = 'pending' | 'completed' | 'failed';

export interface Expense {
    expenseId: string;
    amount: number;
    merchant: string;
    category: ExpenseCategory;
    date: string;           // ISO date YYYY-MM-DD
    receiptKey: string;     // S3 object key
    rawText: string;        // Full OCR text
    status: ExpenseStatus;
    createdAt: string;      // ISO timestamp
}

export interface CreateExpenseInput {
    receiptKey: string;
}

export interface UpdateExpenseInput {
    amount?: number;
    merchant?: string;
    category?: ExpenseCategory;
    date?: string;
}

export interface ExpenseSummary {
    total: number;
    count: number;
    byCategory: Record<ExpenseCategory, number>;
}

// SQS Message payload
export interface ProcessReceiptMessage {
    expenseId: string;
    receiptKey: string;
}
