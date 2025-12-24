/**
 * Expense List Component - Display all expenses
 */

import type { Expense, ExpenseCategory } from '../types/expense';
import { ExpenseCard } from './ExpenseCard';

interface ExpenseListProps {
    expenses: Expense[];
    loading?: boolean;
    onEdit: (expenseId: string, updates: {
        amount?: number;
        merchant?: string;
        category?: ExpenseCategory;
        date?: string;
    }) => Promise<unknown>;
    onDelete: (expenseId: string) => Promise<void>;
}

export function ExpenseList({ expenses, loading, onEdit, onDelete }: ExpenseListProps) {
    if (loading) {
        return (
            <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="bg-slate-800 rounded-xl p-4 animate-pulse">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-slate-700 rounded-full" />
                            <div className="flex-1">
                                <div className="h-5 bg-slate-700 rounded w-32 mb-2" />
                                <div className="h-4 bg-slate-700 rounded w-48" />
                            </div>
                            <div className="h-6 bg-slate-700 rounded w-20" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (expenses.length === 0) {
        return (
            <div className="bg-slate-800/50 rounded-xl p-12 text-center">
                <div className="text-6xl mb-4">🧾</div>
                <h3 className="text-xl font-semibold text-slate-300 mb-2">No expenses yet</h3>
                <p className="text-slate-500">Upload a receipt to get started!</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {expenses.map(expense => (
                <ExpenseCard
                    key={expense.expenseId}
                    expense={expense}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
}
