import { useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Coffee,
  Gauge,
  GraduationCap,
  Loader2,
  Moon,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';

function getBurnoutVisual(burnout) {
  if (burnout === 'High') {
    return {
      Icon: AlertTriangle,
      boxClass: 'bg-red-50 text-red-500',
      dotClass: 'w-3.5 h-3.5 rounded-full transition-all duration-300 animate-pulse indicator-pulse-high',
    };
  }
  if (burnout === 'Moderate') {
    return {
      Icon: Zap,
      boxClass: 'bg-amber-50 text-amber-500',
      dotClass: 'w-3.5 h-3.5 rounded-full transition-all duration-300 animate-pulse indicator-pulse-moderate',
    };
  }
  if (burnout === 'Low') {
    return {
      Icon: ShieldCheck,
      boxClass: 'bg-green-50 text-green-500',
      dotClass: 'w-3.5 h-3.5 rounded-full transition-all duration-300 animate-pulse indicator-pulse-low',
    };
  }
  return {
    Icon: ShieldCheck,
    boxClass: 'bg-focus-50 text-focus-600',
    dotClass: 'w-3.5 h-3.5 rounded-full bg-gray-300',
  };
}

export default function Dashboard({ latestLog, activeGoal, onSubmitLog, onOpenGoals }) {
  const [form, setForm] = useState({
    study: '',
    sleep: '',
    breaks: '',
    stress: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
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

    const rawValues = [form.study.trim(), form.sleep.trim(), form.breaks.trim(), form.stress.trim()];
    if (rawValues.some((val) => val === '')) {
      setFormError('Please fill in all fields before analyzing your day.');
      return;
    }

    const study = Number(form.study);
    const sleep = Number(form.sleep);
    const breaks = Number(form.breaks);
    const stress = Number(form.stress);

    if ([study, sleep, breaks, stress].some((num) => !Number.isFinite(num) || num < 0)) {
      setFormError('All values must be non-negative numbers.');
      return;
    }
    if (study > 24 || sleep > 24) {
      setFormError('Study and sleep hours cannot exceed 24 hours per day.');
      return;
    }
    if (breaks > 50) {
      setFormError('Breaks taken cannot exceed 50.');
      return;
    }
    if (stress > 10) {
      setFormError('Stress level must be between 0 and 10.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitLog({ study, sleep, breaks, stress });
      setForm({ study: '', sleep: '', breaks: '', stress: '' });
      setSuccessMessage('Daily log analyzed and saved to your journal.');
    } catch (err) {
      setFormError(err.message || 'Unable to save your study log.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const burnoutVisual = getBurnoutVisual(latestLog?.burnout);
  const BurnoutIcon = burnoutVisual.Icon;
  const productivityValue = latestLog ? latestLog.productivity : null;

  return (
    <section className="transition-all duration-300 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white p-6 md:p-8 rounded-3xl border border-focus-100 shadow-sm glass-panel flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-fuel-100 text-fuel-600 rounded-2xl">
                <Gauge className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-focus-800">Log Today&apos;s Fuel</h2>
                <p className="text-xs text-focus-500">
                  Reflect on your day to generate a personalized focus report.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
              <div className="focus-input-group p-4 bg-focus-50/50 hover:bg-focus-50 rounded-2xl border border-focus-100/80 transition-all duration-200">
                <label
                  htmlFor="studyHours"
                  className="text-xs font-semibold text-focus-600 uppercase tracking-wider mb-2 flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-focus-600" />
                  Study Hours
                </label>
                <input
                  id="studyHours"
                  type="number"
                  min="0"
                  max="24"
                  step="0.5"
                  placeholder="e.g. 5"
                  value={form.study}
                  onChange={handleChange('study')}
                  className="w-full text-lg font-bold text-focus-800 bg-transparent placeholder-focus-300 focus:outline-none"
                />
                <span className="text-[10px] text-focus-400 block mt-1">
                  Recommended target: 4-6h daily (0-24h)
                </span>
              </div>

              <div className="focus-input-group p-4 bg-focus-50/50 hover:bg-focus-50 rounded-2xl border border-focus-100/80 transition-all duration-200">
                <label
                  htmlFor="sleepHours"
                  className="text-xs font-semibold text-focus-600 uppercase tracking-wider mb-2 flex items-center gap-2"
                >
                  <Moon className="w-4 h-4 text-focus-600" />
                  Sleep Hours
                </label>
                <input
                  id="sleepHours"
                  type="number"
                  min="0"
                  max="24"
                  step="0.5"
                  placeholder="e.g. 8"
                  value={form.sleep}
                  onChange={handleChange('sleep')}
                  className="w-full text-lg font-bold text-focus-800 bg-transparent placeholder-focus-300 focus:outline-none"
                />
                <span className="text-[10px] text-focus-400 block mt-1">
                  Recovery target: 7-9h daily (0-24h)
                </span>
              </div>

              <div className="focus-input-group p-4 bg-focus-50/50 hover:bg-focus-50 rounded-2xl border border-focus-100/80 transition-all duration-200">
                <label
                  htmlFor="breaksTaken"
                  className="text-xs font-semibold text-focus-600 uppercase tracking-wider mb-2 flex items-center gap-2"
                >
                  <Coffee className="w-4 h-4 text-focus-600" />
                  Breaks Taken
                </label>
                <input
                  id="breaksTaken"
                  type="number"
                  min="0"
                  max="50"
                  step="1"
                  placeholder="e.g. 4"
                  value={form.breaks}
                  onChange={handleChange('breaks')}
                  className="w-full text-lg font-bold text-focus-800 bg-transparent placeholder-focus-300 focus:outline-none"
                />
                <span className="text-[10px] text-focus-400 block mt-1">
                  Rest and stretch every 90 mins (0-50)
                </span>
              </div>

              <div className="focus-input-group p-4 bg-focus-50/50 hover:bg-focus-50 rounded-2xl border border-focus-100/80 transition-all duration-200">
                <label
                  htmlFor="stressLevel"
                  className="text-xs font-semibold text-focus-600 uppercase tracking-wider mb-2 flex items-center gap-2"
                >
                  <Activity className="w-4 h-4 text-focus-600" />
                  Stress Level
                </label>
                <input
                  id="stressLevel"
                  type="number"
                  min="0"
                  max="10"
                  step="1"
                  placeholder="Scale: 0 to 10"
                  value={form.stress}
                  onChange={handleChange('stress')}
                  className="w-full text-lg font-bold text-focus-800 bg-transparent placeholder-focus-300 focus:outline-none"
                />
                <span className="text-[10px] text-focus-400 block mt-1">
                  Stress intensity: 0 (calm) - 10 (burnout)
                </span>
              </div>
            </div>
          </div>

          {formError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-focus-600 to-focus-700 text-white font-bold p-4 rounded-2xl hover:from-focus-700 hover:to-focus-800 disabled:opacity-60 disabled:cursor-not-allowed transition duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2 transform active:scale-[0.98]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing My Day...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Analyze My Day
              </>
            )}
          </button>
        </form>

        <div className="lg:col-span-5 flex flex-col gap-6 justify-between">
          <div className="bg-white p-6 rounded-3xl border border-focus-100 shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-2xl transition-all duration-300 ${burnoutVisual.boxClass}`}>
                <BurnoutIcon className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-focus-500 uppercase tracking-wider">Burnout Risk</h3>
                <p className="text-2xl font-black text-focus-800 mt-0.5">
                  {latestLog ? latestLog.burnout : '-'}
                </p>
              </div>
            </div>
            <div className={burnoutVisual.dotClass} />
          </div>

          <div className="bg-white p-6 rounded-3xl border border-focus-100 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-fuel-50 text-fuel-500 rounded-xl">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="text-xs font-bold text-focus-500 uppercase tracking-wider">
                  Productivity Score
                </h3>
              </div>
              <p className="text-2xl font-black text-fuel-600">
                {productivityValue !== null ? `${productivityValue}%` : '-'}
              </p>
            </div>
            <div className="w-full bg-focus-100 h-4 rounded-full overflow-hidden p-0.5 border border-focus-100/50">
              <div
                className="bg-gradient-to-r from-fuel-400 to-fuel-500 h-full rounded-full transition-all duration-500 fuel-glow"
                style={{ width: `${productivityValue ?? 0}%` }}
              />
            </div>
            <p className="text-[10px] text-focus-400 mt-1 flex justify-between">
              <span>0% Empty</span>
              <span>100% Fully Fueled</span>
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-focus-100 shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-focus-100 text-focus-600 rounded-2xl">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-focus-500 uppercase tracking-wider">
                  Study Hours Logged
                </h3>
                <p className="text-2xl font-black text-focus-800 mt-0.5">
                  {latestLog ? `${latestLog.study} hrs` : '-'}
                </p>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-focus-300" />
          </div>
        </div>
      </div>

      {/* Active Study Goal integration card */}
      <div className="bg-white p-5 rounded-3xl border border-focus-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-focus-100 text-focus-600 rounded-2xl">
            <Target className="w-5 h-5" />
          </div>
          {activeGoal ? (
            <div>
              <p className="text-xs font-bold text-focus-500 uppercase tracking-wider">
                Active Goal: {activeGoal.title}
              </p>
              <p className="text-sm text-focus-700 font-medium mt-0.5">
                Target Study: {activeGoal.targetStudyHours}h
                {latestLog ? ` (Today: ${latestLog.study}h)` : ''} · Target Sleep:{' '}
                {activeGoal.targetSleepHours}h
                {latestLog ? ` (Today: ${latestLog.sleep}h)` : ''} · Stress Cap:{' '}
                {activeGoal.maxStressLevel}/10
                {latestLog ? ` (Today: ${latestLog.stress}/10)` : ''}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-bold text-focus-500 uppercase tracking-wider">
                No Active Study Goal
              </p>
              <p className="text-sm text-focus-600 mt-0.5">
                Set a study and recovery target in Study Goals to compare your daily logs.
              </p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onOpenGoals}
          className="px-4 py-2 rounded-xl bg-focus-50 hover:bg-focus-100 text-focus-700 text-xs font-semibold border border-focus-200 transition self-start md:self-center"
        >
          {activeGoal ? 'Manage Goals' : 'Set a Goal'}
        </button>
      </div>
    </section>
  );
}
