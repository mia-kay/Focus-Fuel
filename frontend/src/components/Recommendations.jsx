import { Lightbulb, MessageSquare } from 'lucide-react';

export default function Recommendations({ latestLog }) {
  const recommendationText =
    latestLog?.recommendation ||
    'Please submit your daily log on the dashboard to see recommendations.';

  return (
    <section className="transition-all duration-300">
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-focus-100 shadow-sm glass-panel max-w-4xl mx-auto">
        <div className="flex items-center gap-3.5 mb-6 border-b border-focus-100 pb-4">
          <div className="p-3 bg-focus-100 text-focus-600 rounded-2xl">
            <Lightbulb className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-focus-800">Daily Focus &amp; Recovery Guide</h2>
            <p className="text-xs text-focus-500">
              Intelligent wellbeing insights compiled from your daily stress and recovery inputs.
            </p>
          </div>
        </div>

        <div className="p-6 bg-focus-50/80 rounded-2xl border border-focus-100 flex items-start gap-4">
          <MessageSquare className="w-6 h-6 text-focus-500 mt-1 flex-shrink-0" />
          <p className="text-focus-700 text-lg leading-relaxed font-medium font-sans">
            {recommendationText}
          </p>
        </div>
      </div>
    </section>
  );
}
