import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  Target,
  Trash2,
} from 'lucide-react';

export default function StudyGoals({
  goals,
  isLoading,
  error,
  onRetry,
  onCreateGoal,
  onToggleGoal,
  onDeleteGoal,
}) {
  const [form, setForm] = useState({
    title: '',
    targetStudyHours: '5',
    targetSleepHours: '8',
    maxStressLevel: '5',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (formError) setFormError('');
    if (successMessage) setSuccessMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setSuccessMessage('');

    const title = form.title.trim();
    const targetStudyHours = Number(form.targetStudyHours);
    const targetSleepHours = Number(form.targetSleepHours);
    const maxStressLevel = Number(form.maxStressLevel);

    if (title.length < 2 || title.length > 100) {
      setFormError('Goal title must be between 2 and 100 characters.');
      return;
    }
    if (!Number.isFinite(targetStudyHours) || targetStudyHours < 0.5 || targetStudyHours > 24) {
      setFormError('Target study hours must be between 0.5 and 24.');
      return;
    }
    if (!Number.isFinite(targetSleepHours) || targetSleepHours < 1 || targetSleepHours > 24) {
      setFormError('Target sleep hours must be between 1 and 24.');
      return;
    }
    if (!Number.isFinite(maxStressLevel) || maxStressLevel < 0 || maxStressLevel > 10) {
      setFormError('Maximum stress level must be between 0 and 10.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreateGoal({
        title,
        targetStudyHours,
        targetSleepHours,
        maxStressLevel,
        notes: form.notes.trim(),
      });
      setForm({
        title: '',
        targetStudyHours: '5',
        targetSleepHours: '8',
        maxStressLevel: '5',
        notes: '',
      });
      setSuccessMessage('Study goal created!');
    } catch (err) {
      setFormError(err.message || 'Unable to create study goal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (goal) => {
    setFormError('');
    setBusyId(goal._id);
    try {
      await onToggleGoal(goal._id, !goal.isActive);
    } catch (err) {
      setFormError(err.message || 'Unable to update study goal.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    setFormError('');
    setBusyId(id);
    try {
      await onDeleteGoal(id);
    } catch (err) {
      setFormError(err.message || 'Unable to delete study goal.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white p-6 md:p-8 rounded-3xl border border-focus-100 shadow-sm glass-panel space-y-4 self-start"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 bg-focus-100 text-focus-600 rounded-2xl">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-focus-800">Create a Study Goal</h2>
            <p className="text-xs text-focus-500">Define healthy daily study and recovery targets.</p>
          </div>
        </div>

        <div className="p-3.5 bg-focus-50/50 rounded-2xl border border-focus-100">
          <label htmlFor="goalTitle" className="block text-xs font-semibold text-focus-600 uppercase mb-1">
            Goal Title
          </label>
          <input
            id="goalTitle"
            type="text"
            placeholder="e.g. Finals Week Balance"
            value={form.title}
            onChange={handleChange('title')}
            className="w-full text-sm font-semibold text-focus-800 bg-transparent placeholder-focus-300 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-focus-50/50 rounded-2xl border border-focus-100">
            <label htmlFor="goalStudy" className="block text-[10px] font-semibold text-focus-600 uppercase mb-1">
              Study (h)
            </label>
            <input
              id="goalStudy"
              type="number"
              min="0.5"
              max="24"
              step="0.5"
              value={form.targetStudyHours}
              onChange={handleChange('targetStudyHours')}
              className="w-full text-base font-bold text-focus-800 bg-transparent focus:outline-none"
            />
          </div>

          <div className="p-3 bg-focus-50/50 rounded-2xl border border-focus-100">
            <label htmlFor="goalSleep" className="block text-[10px] font-semibold text-focus-600 uppercase mb-1">
              Sleep (h)
            </label>
            <input
              id="goalSleep"
              type="number"
              min="1"
              max="24"
              step="0.5"
              value={form.targetSleepHours}
              onChange={handleChange('targetSleepHours')}
              className="w-full text-base font-bold text-focus-800 bg-transparent focus:outline-none"
            />
          </div>

          <div className="p-3 bg-focus-50/50 rounded-2xl border border-focus-100">
            <label htmlFor="goalStress" className="block text-[10px] font-semibold text-focus-600 uppercase mb-1">
              Max Stress
            </label>
            <input
              id="goalStress"
              type="number"
              min="0"
              max="10"
              step="1"
              value={form.maxStressLevel}
              onChange={handleChange('maxStressLevel')}
              className="w-full text-base font-bold text-focus-800 bg-transparent focus:outline-none"
            />
          </div>
        </div>

        <div className="p-3.5 bg-focus-50/50 rounded-2xl border border-focus-100">
          <label htmlFor="goalNotes" className="block text-xs font-semibold text-focus-600 uppercase mb-1">
            Focus Intention (Optional)
          </label>
          <textarea
            id="goalNotes"
            rows="2"
            maxLength={300}
            placeholder="e.g. Stop studying by 9pm to protect sleep"
            value={form.notes}
            onChange={handleChange('notes')}
            className="w-full text-sm text-focus-800 bg-transparent placeholder-focus-300 focus:outline-none resize-none"
          />
        </div>

        {formError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-focus-600 to-focus-700 text-white font-bold p-3.5 rounded-2xl hover:from-focus-700 hover:to-focus-800 disabled:opacity-60 transition shadow-md flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving Goal...
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              Save Study Goal
            </>
          )}
        </button>
      </form>

      <div className="lg:col-span-7 bg-white p-6 md:p-8 rounded-3xl border border-focus-100 shadow-sm glass-panel">
        <div className="mb-6 border-b border-focus-100 pb-4">
          <h2 className="text-2xl font-bold text-focus-800">Your Study Goals</h2>
          <p className="text-xs text-focus-500">
            Active goals are automatically compared against your latest reflection on the Dashboard.
          </p>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-sm text-focus-500 flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-focus-500" />
            <span>Loading study goals...</span>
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
        ) : goals.length === 0 ? (
          <div className="text-focus-400 py-12 text-center text-sm font-medium border border-dashed border-focus-200 rounded-2xl bg-white/40">
            <Target className="w-12 h-12 mx-auto mb-3 text-focus-300" />
            No study goals yet. Create your first target on the left!
          </div>
        ) : (
          <div className="space-y-4">
            {goals.map((goal) => (
              <div
                key={goal._id}
                className="bg-white p-5 rounded-2xl border border-focus-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="font-bold text-focus-800">{goal.title}</h3>
                    <span
                      className={
                        goal.isActive
                          ? 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-green-50 text-green-600 border border-green-100'
                          : 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-500 border border-gray-200'
                      }
                    >
                      {goal.isActive ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-xs text-focus-600 font-medium">
                    Study: {goal.targetStudyHours}h | Sleep: {goal.targetSleepHours}h | Max Stress:{' '}
                    {goal.maxStressLevel}/10
                  </p>
                  {goal.notes && <p className="text-xs text-focus-400">{goal.notes}</p>}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === goal._id}
                    onClick={() => handleToggle(goal)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-focus-50 hover:bg-focus-100 text-focus-700 border border-focus-200 disabled:opacity-50 transition"
                  >
                    {goal.isActive ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === goal._id}
                    onClick={() => handleDelete(goal._id)}
                    aria-label={`Delete goal ${goal.title}`}
                    className="p-2 rounded-xl text-focus-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-50 transition"
                  >
                    {busyId === goal._id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
