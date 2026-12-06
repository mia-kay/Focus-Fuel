import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Recommendations from './components/Recommendations';
import HistoryLog from './components/HistoryLog';
import StudyGoals from './components/StudyGoals';
import {
  createGoal,
  createLog,
  deleteGoal,
  deleteLog,
  fetchGoals,
  fetchLogs,
  updateGoal,
} from './services/api';

export default function App() {
  const [activeSection, setActiveSection] = useState('dashboard');

  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(true);
  const [logsError, setLogsError] = useState('');

  const [goals, setGoals] = useState([]);
  const [goalsLoading, setGoalsLoading] = useState(true);
  const [goalsError, setGoalsError] = useState('');

  const loadLogs = useCallback(async () => {
    setLogsLoading(true);
    setLogsError('');
    try {
      const data = await fetchLogs();
      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      setLogsError(err.message || 'Unable to load study history.');
    } finally {
      setLogsLoading(false);
    }
  }, []);

  const loadGoals = useCallback(async () => {
    setGoalsLoading(true);
    setGoalsError('');
    try {
      const data = await fetchGoals();
      setGoals(Array.isArray(data) ? data : []);
    } catch (err) {
      setGoalsError(err.message || 'Unable to load study goals.');
    } finally {
      setGoalsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
    loadGoals();
  }, [loadLogs, loadGoals]);

  const handleSubmitLog = async (payload) => {
    const savedLog = await createLog(payload);
    // Prepend the newly saved log directly to avoid a duplicate GET /api/logs request
    setLogs((prev) => [savedLog, ...prev]);
    setLogsError('');
    return savedLog;
  };

  const handleDeleteLog = async (id) => {
    await deleteLog(id);
    setLogs((prev) => prev.filter((log) => log._id !== id));
  };

  const handleCreateGoal = async (payload) => {
    const savedGoal = await createGoal(payload);
    setGoals((prev) => [savedGoal, ...prev]);
    setGoalsError('');
    return savedGoal;
  };

  const handleToggleGoal = async (id, isActive) => {
    const updatedGoal = await updateGoal(id, { isActive });
    setGoals((prev) => prev.map((goal) => (goal._id === id ? updatedGoal : goal)));
  };

  const handleDeleteGoal = async (id) => {
    await deleteGoal(id);
    setGoals((prev) => prev.filter((goal) => goal._id !== id));
  };

  const latestLog = logs[0] || null;
  const activeGoal = goals.find((goal) => goal.isActive) || null;
  const backendError = logsError || goalsError;

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <Sidebar activeSection={activeSection} onSelectSection={setActiveSection} />

      <main className="flex-1 p-6 md:p-10 max-w-7xl">
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-focus-100 pb-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-focus-700 via-focus-600 to-fuel-600 bg-clip-text text-transparent">
              Student Focus &amp; Recovery Cabin
            </h1>
            <p className="text-focus-500 mt-1 text-sm md:text-base font-medium">
              Check in on your daily energy levels, study habits, and rest allocation.
            </p>
          </div>
          <div className="bg-fuel-50 border border-fuel-100 rounded-full px-4 py-2 flex items-center gap-2 self-start md:self-center">
            <span className="w-2.5 h-2.5 rounded-full bg-fuel-500 animate-ping" />
            <span className="text-xs text-fuel-700 font-semibold uppercase tracking-wider">
              Mindful Mode Active
            </span>
          </div>
        </header>

        {backendError && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <span>{backendError}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                loadLogs();
                loadGoals();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-800 text-xs font-semibold hover:bg-amber-100 transition inline-flex items-center gap-1.5 self-start sm:self-center"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reconnect
            </button>
          </div>
        )}

        {activeSection === 'dashboard' && (
          <Dashboard
            latestLog={latestLog}
            activeGoal={activeGoal}
            onSubmitLog={handleSubmitLog}
            onOpenGoals={() => setActiveSection('goals')}
          />
        )}

        {activeSection === 'recommendations' && <Recommendations latestLog={latestLog} />}

        {activeSection === 'history' && (
          <HistoryLog
            logs={logs}
            isLoading={logsLoading}
            error={logsError}
            onRetry={loadLogs}
            onDeleteLog={handleDeleteLog}
          />
        )}

        {activeSection === 'goals' && (
          <StudyGoals
            goals={goals}
            isLoading={goalsLoading}
            error={goalsError}
            onRetry={loadGoals}
            onCreateGoal={handleCreateGoal}
            onToggleGoal={handleToggleGoal}
            onDeleteGoal={handleDeleteGoal}
          />
        )}
      </main>
    </div>
  );
}
