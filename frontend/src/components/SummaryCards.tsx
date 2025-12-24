/**
 * Summary Cards Component - Display spending totals by category
 */

import type { ExpenseSummary, ExpenseCategory } from '../types/expense';
import { CATEGORY_INFO } from '../types/expense';

interface SummaryCardsProps {
    summary: ExpenseSummary | null;
    loading?: boolean;
}

export function SummaryCards({ summary, loading }: SummaryCardsProps) {
    if (loading) {
        return (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-slate-800 rounded-xl p-4 animate-pulse">
                        <div className="h-4 bg-slate-700 rounded w-20 mb-2" />
                        <div className="h-8 bg-slate-700 rounded w-24" />
                    </div>
                ))}
            </div>
        );
    }

    if (!summary) return null;

    const categories: ExpenseCategory[] = ['food', 'transport', 'shopping', 'utilities', 'other'];

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {/* Total Card */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-4 shadow-lg">
                <p className="text-sm text-indigo-200 font-medium">Total Spent</p>
                <p className="text-2xl font-bold text-white mt-1">
                    ₹{summary.total.toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-indigo-300 mt-1">
                    {summary.count} expense{summary.count !== 1 ? 's' : ''}
                </p>
            </div>

            {/* Category Cards */}
            {categories.map(category => {
                const info = CATEGORY_INFO[category];
                const amount = summary.byCategory[category] || 0;

                return (
                    <div
                        key={category}
                        className="bg-slate-800 rounded-xl p-4 hover:bg-slate-750 transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <span className="text-xl">{info.emoji}</span>
                            <p className="text-sm text-slate-400 font-medium">{info.label}</p>
                        </div>
                        <p className={`text-xl font-bold mt-1 ${info.color}`}>
                            ₹{amount.toLocaleString('en-IN')}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}
