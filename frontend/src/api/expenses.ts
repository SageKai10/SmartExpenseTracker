/**
 * API client for expense operations
 */

import type { Expense, ExpenseSummary, UploadResponse, ExpenseCategory } from '../types/expense';

const API_BASE = '/api/expenses';

/**
 * Upload a receipt image
 */
export async function uploadReceipt(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('receipt', file);

    const response = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
    }

    return response.json();
}

/**
 * Get all expenses
 */
export async function getExpenses(): Promise<Expense[]> {
    const response = await fetch(API_BASE);

    if (!response.ok) {
        throw new Error('Failed to fetch expenses');
    }

    return response.json();
}

/**
 * Get expense summary
 */
export async function getExpenseSummary(): Promise<ExpenseSummary> {
    const response = await fetch(`${API_BASE}/stats/summary`);

    if (!response.ok) {
        throw new Error('Failed to fetch summary');
    }

    return response.json();
}

/**
 * Update an expense
 */
export async function updateExpense(
    expenseId: string,
    updates: {
        amount?: number;
        merchant?: string;
        category?: ExpenseCategory;
        date?: string;
    }
): Promise<Expense> {
    const response = await fetch(`${API_BASE}/${expenseId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
    });

    if (!response.ok) {
        throw new Error('Failed to update expense');
    }

    return response.json();
}

/**
 * Delete an expense
 */
export async function deleteExpense(expenseId: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${expenseId}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error('Failed to delete expense');
    }
}
