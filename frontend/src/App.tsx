/**
 * Smart Expense Tracker - Main Application
 */

import { useExpenses } from './hooks/useExpenses';
import { UploadZone } from './components/UploadZone';
import { SummaryCards } from './components/SummaryCards';
import { ExpenseList } from './components/ExpenseList';

function App() {
  const {
    expenses,
    summary,
    loading,
    error,
    refresh,
    uploadReceipt,
    updateExpense,
    deleteExpense,
  } = useExpenses();

  const handleUpload = async (file: File) => {
    await uploadReceipt(file);
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800/80 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🧾</span>
            <div>
              <h1 className="text-xl font-bold text-white">Smart Expense Tracker</h1>
              <p className="text-xs text-slate-400">OCR-powered receipt processing</p>
            </div>
          </div>
          <button
            onClick={refresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 
                       text-slate-300 rounded-lg transition-colors disabled:opacity-50"
          >
            <span className={loading ? 'animate-spin' : ''}>🔄</span>
            Refresh
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Error Banner */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-medium text-red-400">Error</p>
              <p className="text-sm text-red-300">{error}</p>
            </div>
            <button
              onClick={refresh}
              className="ml-auto px-3 py-1 bg-red-500/20 hover:bg-red-500/30 
                         text-red-400 rounded-lg text-sm transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Upload Zone */}
        <section>
          <h2 className="text-lg font-semibold text-slate-300 mb-3">Upload Receipt</h2>
          <UploadZone onUpload={handleUpload} disabled={loading} />
        </section>

        {/* Summary Cards */}
        <section>
          <h2 className="text-lg font-semibold text-slate-300 mb-3">Spending Summary</h2>
          <SummaryCards summary={summary} loading={loading} />
        </section>

        {/* Expense List */}
        <section>
          <h2 className="text-lg font-semibold text-slate-300 mb-3">
            Recent Expenses
            {expenses.length > 0 && (
              <span className="text-sm font-normal text-slate-500 ml-2">
                ({expenses.length} total)
              </span>
            )}
          </h2>
          <ExpenseList
            expenses={expenses}
            loading={loading}
            onEdit={updateExpense}
            onDelete={deleteExpense}
          />
        </section>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 py-8 text-center text-slate-500 text-sm">
        <p>Built with React, TypeScript, Tailwind CSS, and LocalStack</p>
        <p className="mt-1">Event-driven OCR processing pipeline</p>
      </footer>
    </div>
  );
}

export default App;
