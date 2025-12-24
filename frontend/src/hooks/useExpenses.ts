/**
 * Custom hook for managing expenses state
 */

import { useState, useEffect, useCallback } from 'react';
import type { Expense, ExpenseSummary } from '../types/expense';
import * as api from '../api/expenses';

export function useExpenses() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [summary, setSummary] = useState<ExpenseSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch all expenses
    const fetchExpenses = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const [expensesData, summaryData] = await Promise.all([
                api.getExpenses(),
                api.getExpenseSummary(),
            ]);
            setExpenses(expensesData);
            setSummary(summaryData);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch data');
        } finally {
            setLoading(false);
        }
    }, []);

    // Initial fetch
    useEffect(() => {
        fetchExpenses();
    }, [fetchExpenses]);

    // Upload receipt
    const uploadReceipt = useCallback(async (file: File) => {
        try {
            setError(null);
            const result = await api.uploadReceipt(file);
            // Refresh the list after upload
            await fetchExpenses();
            return result;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Upload failed';
            setError(message);
            throw err;
        }
    }, [fetchExpenses]);

    // Update expense
    const updateExpense = useCallback(async (
        expenseId: string,
        updates: Parameters<typeof api.updateExpense>[1]
    ) => {
        try {
            setError(null);
            const updated = await api.updateExpense(expenseId, updates);
            setExpenses(prev => prev.map(e => e.expenseId === expenseId ? updated : e));
            // Refresh summary
            const newSummary = await api.getExpenseSummary();
            setSummary(newSummary);
            return updated;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Update failed';
            setError(message);
            throw err;
        }
    }, []);

    // Delete expense
    const deleteExpense = useCallback(async (expenseId: string) => {
        try {
            setError(null);
            await api.deleteExpense(expenseId);
            setExpenses(prev => prev.filter(e => e.expenseId !== expenseId));
            // Refresh summary
            const newSummary = await api.getExpenseSummary();
            setSummary(newSummary);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Delete failed';
            setError(message);
            throw err;
        }
    }, []);

    return {
        expenses,
        summary,
        loading,
        error,
        refresh: fetchExpenses,
        uploadReceipt,
        updateExpense,
        deleteExpense,
    };
}
