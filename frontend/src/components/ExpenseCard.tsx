/**
 * Expense Card Component - Individual expense display
 */

import { useState } from 'react';
import type { Expense, ExpenseCategory } from '../types/expense';
import { CATEGORY_INFO } from '../types/expense';

interface ExpenseCardProps {
    expense: Expense;
    onEdit: (expenseId: string, updates: {
        amount?: number;
        merchant?: string;
        category?: ExpenseCategory;
        date?: string;
    }) => Promise<unknown>;
    onDelete: (expenseId: string) => Promise<void>;
}

export function ExpenseCard({ expense, onEdit, onDelete }: ExpenseCardProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [editForm, setEditForm] = useState({
        amount: expense.amount,
        merchant: expense.merchant,
        category: expense.category,
        date: expense.date,
    });

    const categoryInfo = CATEGORY_INFO[expense.category];
    const isPending = expense.status === 'pending';
    const isFailed = expense.status === 'failed';

    const handleSave = async () => {
        try {
            await onEdit(expense.expenseId, editForm);
            setIsEditing(false);
        } catch {
            // Error handled by parent
        }
    };

    const handleDelete = async () => {
        if (!confirm('Delete this expense?')) return;
        try {
            setIsDeleting(true);
            await onDelete(expense.expenseId);
        } catch {
            setIsDeleting(false);
        }
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    if (isEditing) {
        return (
            <div className="bg-slate-800 rounded-xl p-4 border border-indigo-500">
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs text-slate-400">Amount (₹)</label>
                        <input
                            type="number"
                            value={editForm.amount}
                            onChange={e => setEditForm(f => ({ ...f, amount: Number(e.target.value) }))}
                            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white mt-1"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-slate-400">Merchant</label>
                        <input
                            type="text"
                            value={editForm.merchant}
                            onChange={e => setEditForm(f => ({ ...f, merchant: e.target.value }))}
                            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white mt-1"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-slate-400">Category</label>
                        <select
                            value={editForm.category}
                            onChange={e => setEditForm(f => ({ ...f, category: e.target.value as ExpenseCategory }))}
                            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white mt-1"
                        >
                            {Object.entries(CATEGORY_INFO).map(([key, info]) => (
                                <option key={key} value={key}>{info.emoji} {info.label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs text-slate-400">Date</label>
                        <input
                            type="date"
                            value={editForm.date}
                            onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))}
                            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white mt-1"
                        />
                    </div>
                </div>
                <div className="flex gap-2 mt-4">
                    <button
                        onClick={handleSave}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2 transition-colors"
                    >
                        Save
                    </button>
                    <button
                        onClick={() => setIsEditing(false)}
                        className="flex-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg py-2 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={`
      bg-slate-800 rounded-xl p-4 flex items-center gap-4
      hover:bg-slate-750 transition-all duration-200
      ${isPending ? 'opacity-60 animate-pulse' : ''}
      ${isFailed ? 'border border-red-500/50' : ''}
      ${isDeleting ? 'opacity-40 scale-95' : ''}
    `}>
            {/* Category Icon */}
            <div className="text-3xl">{categoryInfo.emoji}</div>

            {/* Main Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-white truncate">
                        {isPending ? 'Processing...' : expense.merchant}
                    </h3>
                    {isFailed && (
                        <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded">
                            Failed
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-400 mt-1">
                    <span className={categoryInfo.color}>{categoryInfo.label}</span>
                    <span>•</span>
                    <span>{formatDate(expense.date)}</span>
                </div>
            </div>

            {/* Amount */}
            <div className="text-right">
                <p className="text-xl font-bold text-white">
                    {isPending ? '...' : `₹${expense.amount.toLocaleString('en-IN')}`}
                </p>
            </div>

            {/* Actions */}
            {!isPending && (
                <div className="flex gap-1">
                    <button
                        onClick={() => setIsEditing(true)}
                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                        title="Edit"
                    >
                        ✏️
                    </button>
                    <button
                        onClick={handleDelete}
                        className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Delete"
                    >
                        🗑️
                    </button>
                </div>
            )}
        </div>
    );
}
