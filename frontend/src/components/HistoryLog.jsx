import { useState } from 'react';
import { AlertCircle, BookOpen, Calendar, Loader2, Trash2, Zap } from 'lucide-react';

function getBurnoutBadgeClass(burnout) {
  if (burnout === 'High') {
    return 'bg-red-50 text-red-600 border border-red-100';
  }
  if (burnout === 'Moderate') {
    return 'bg-amber-50 text-amber-600 border border-amber-100';
  }
  return 'bg-green-50 text-green-600 border border-green-100';
}

export default function HistoryLog({ logs, isLoading, error, onRetry, onDeleteLog }) {
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const handleDelete = async (id) => {
    setDeleteError('');
    setDeletingId(id);
    try {
      await onDeleteLog(id);
    } catch (err) {
      setDeleteError(err.message || 'Unable to delete study log.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="transition-all duration-300">
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-focus-100 shadow-sm glass-panel">
        <div className="flex items-center justify-between mb-6 border-b border-focus-100 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-focus-100 text-focus-600 rounded-2xl">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-focus-800">Your Reflection Journal</h2>
              <p className="text-xs text-focus-500">
                Track and review your study levels, sleep logs, and stress metrics over time.
              </p>
            </div>
          </div>
        </div>

        {deleteError && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{deleteError}</span>
          </div>
        )}

        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
          {isLoading ? (
            <div className="py-12 text-center text-sm font-medium text-focus-500 flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-focus-500" />
              <span>Loading reflection logs...</span>
            </div>
          ) : error ? (
            <div className="text-red-500 py-8 px-4 text-center text-sm font-medium border border-dashed border-red-200 rounded-2xl bg-red-50/40">
              <AlertCircle className="w-10 h-10 mx-auto mb-2 text-red-400" />
              <p>{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 px-4 py-1.5 rounded-xl bg-white border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition"
              >
                Retry
              </button>
            </div>
          ) : logs.length === 0 ? (
            <div className="text-focus-400 py-12 text-center text-sm font-medium border border-dashed border-focus-200 rounded-2xl bg-white/40">
              <BookOpen className="w-12 h-12 mx-auto mb-3 text-focus-300" />
              No reflection logs recorded yet. Start by logging your day on the dashboard!
            </div>
          ) : (
            logs.map((log, index) => {
              const entryNum = logs.length - index;
              const dateStr = log.createdAt
                ? new Date(log.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Reflection';

              return (
                <div
                  key={log._id || index}
                  className="bg-white p-5 rounded-2xl border border-focus-100/70 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-focus-800 text-sm tracking-tight">
                        Entry {entryNum}
                      </span>
                      <span className="text-[10px] text-focus-400 font-semibold uppercase tracking-wider">
                        {dateStr}
                      </span>
                    </div>
                    <div className="text-xs text-focus-600/80 leading-relaxed font-medium">
                      Study: {log.study}h | Sleep: {log.sleep}h | Breaks: {log.breaks} | Stress:{' '}
                      {log.stress}/10
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getBurnoutBadgeClass(log.burnout)}`}>
                      Burnout: {log.burnout}
                    </span>
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-fuel-50 text-fuel-600 border border-fuel-100">
                      <Zap className="w-3.5 h-3.5" />
                      Score: {log.productivity}%
                    </div>
                    {log._id && (
                      <button
                        type="button"
                        onClick={() => handleDelete(log._id)}
                        disabled={deletingId === log._id}
                        aria-label={`Delete Entry ${entryNum}`}
                        className="p-2 rounded-xl text-focus-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-50 transition"
                      >
                        {deletingId === log._id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
