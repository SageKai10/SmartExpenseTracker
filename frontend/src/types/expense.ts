/**
 * Expense types - shared with backend
 */

export type ExpenseCategory = 'food' | 'transport' | 'shopping' | 'utilities' | 'other';

export type ExpenseStatus = 'pending' | 'completed' | 'failed';

export interface Expense {
    expenseId: string;
    amount: number;
    merchant: string;
    category: ExpenseCategory;
    date: string;
    receiptKey: string;
    rawText: string;
    status: ExpenseStatus;
    createdAt: string;
}

export interface ExpenseSummary {
    total: number;
    count: number;
    byCategory: Record<ExpenseCategory, number>;
}

export interface UploadResponse {
    expenseId: string;
    status: string;
    message: string;
}

// Category display info
export const CATEGORY_INFO: Record<ExpenseCategory, { label: string; emoji: string; color: string }> = {
    food: { label: 'Food & Dining', emoji: '🍔', color: 'text-orange-400' },
    transport: { label: 'Transport', emoji: '🚗', color: 'text-blue-400' },
    shopping: { label: 'Shopping', emoji: '🛍️', color: 'text-purple-400' },
    utilities: { label: 'Utilities', emoji: '💡', color: 'text-teal-400' },
    other: { label: 'Other', emoji: '📦', color: 'text-gray-400' },
};
